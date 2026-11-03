import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { fetchRoles, createRole, updateRole, deleteRole } from '@/services/rolesService';
import { fetchUsers } from '@/services/usersService';
import hotToast from 'react-hot-toast';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import { MAIN_PERMISSIONS, MAIN_USERS } from '@/lib/dashboardPaths';

const SYSTEM_ROLE_ID = 1;
const NAME_MAX_LEN = 64;

function roleBadgeClass(name, id) {
  if (id === SYSTEM_ROLE_ID)
    return 'bg-violet-100 text-violet-900 ring-violet-200 dark:bg-violet-900/40 dark:text-violet-100 dark:ring-violet-800/50';
  if (!name) return 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600';
  const n = name.toLowerCase();
  if (n.includes('admin'))
    return 'bg-amber-100 text-amber-950 ring-amber-200 dark:bg-amber-900/35 dark:text-amber-100 dark:ring-amber-800/40';
  return 'bg-[#E8F1FF] text-[#0B4D99] ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/40';
}

function formatRoleDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return null;
  }
}

function countUsersByRoleId(users) {
  const map = new Map();
  for (const u of users) {
    const rid = u?.role_id;
    if (rid == null || !Number.isFinite(Number(rid))) continue;
    const n = Number(rid);
    map.set(n, (map.get(n) || 0) + 1);
  }
  return map;
}

function isDuplicateName(name, roles, exceptId) {
  const t = name.trim().toLowerCase();
  return roles.some((r) => r.id !== exceptId && (r.name || '').trim().toLowerCase() === t);
}

export default function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewRole, setViewRole] = useState(null);
  const [editRole, setEditRole] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingRole, setPendingRole] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastLoadedAt, setLastLoadedAt] = useState(null);
  const createInputRef = useRef(null);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!createOpen) return;
    const id = requestAnimationFrame(() => createInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [createOpen]);

  useEffect(() => {
    if (!editOpen) return;
    const id = requestAnimationFrame(() => editInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [editOpen]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [roleList, userList] = await Promise.all([fetchRoles(), fetchUsers()]);
      setRoles(Array.isArray(roleList) ? roleList : []);
      setUsers(Array.isArray(userList) ? userList : []);
      setLastLoadedAt(new Date());
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        'Could not load roles.';
      setError(msg);
      setRoles([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const roleIds = useMemo(() => new Set(roles.map((r) => Number(r.id))), [roles]);

  const userCountByRole = useMemo(() => countUsersByRoleId(users), [users]);

  const orphanUserCount = useMemo(() => {
    let n = 0;
    for (const u of users) {
      const rid = u?.role_id;
      if (rid == null || !Number.isFinite(Number(rid))) continue;
      if (!roleIds.has(Number(rid))) n += 1;
    }
    return n;
  }, [users, roleIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) => String(r.id ?? '').includes(q) || (r.name || '').toLowerCase().includes(q)
    );
  }, [roles, query]);

  const sortedRows = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      if (sortField === 'users') {
        const ca = userCountByRole.get(a.id) ?? 0;
        const cb = userCountByRole.get(b.id) ?? 0;
        const cmp = ca - cb;
        if (cmp !== 0) return sortDir === 'asc' ? cmp : -cmp;
        return Number(a.id) - Number(b.id);
      }
      if (sortField === 'id') {
        const cmp = Number(a.id) - Number(b.id);
        return sortDir === 'asc' ? cmp : -cmp;
      }
      const an = (a.name || '').toLowerCase();
      const bn = (b.name || '').toLowerCase();
      const cmp = an.localeCompare(bn, undefined, { sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [filtered, sortField, sortDir, userCountByRole]);

  const customRoleCount = useMemo(() => roles.filter((r) => r.id !== SYSTEM_ROLE_ID).length, [roles]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'asc');
    }
  };

  const SortHead = ({ field, children }) => {
    const active = sortField === field;
    return (
      <th className="px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => toggleSort(field)}
          className="inline-flex items-center gap-1.5 font-semibold text-gray-500 transition hover:text-[#0B4D99] dark:text-gray-400 dark:hover:text-blue-300"
        >
          {children}
          {active ? (
            sortDir === 'asc' ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden />
            )
          ) : (
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 opacity-40" aria-hidden />
          )}
        </button>
      </th>
    );
  };

  const openCreate = () => {
    setNameInput('');
    setFormError(null);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setFormError(null);
  };

  const openEdit = (r) => {
    setEditRole(r);
    setNameInput(r.name || '');
    setFormError(null);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditRole(null);
    setFormError(null);
  };

  const closeView = () => setViewRole(null);

  const validateName = (raw, exceptId) => {
    const name = raw.trim();
    if (!name) return 'Role name is required.';
    if (name.length > NAME_MAX_LEN) return `Role name must be at most ${NAME_MAX_LEN} characters.`;
    if (isDuplicateName(name, roles, exceptId)) return 'Another role already uses this name.';
    return null;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const err = validateName(nameInput, null);
    if (err) {
      setFormError(err);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await createRole({ name: nameInput.trim() });
      closeCreate();
      setToast('Role created.');
      await load();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Could not create role.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editRole) return;
    const err = validateName(nameInput, editRole.id);
    if (err) {
      setFormError(err);
      return;
    }
    if (nameInput.trim() === (editRole.name || '').trim()) {
      setFormError('No changes to save.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await updateRole(editRole.id, { name: nameInput.trim() });
      closeEdit();
      setToast('Role updated.');
      await load();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Could not update role.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (r) => {
    if (r.id === SYSTEM_ROLE_ID) return;
    const nUsers = userCountByRole.get(r.id) || 0;
    if (nUsers > 0) {
      setError(`Cannot delete "${r.name}" while ${nUsers} user(s) still have this role. Reassign them in User management first.`);
      return;
    }
    setPendingRole(r);
  };

  const confirmDelete = async () => {
    if (!pendingRole) return;
    setDeletingId(pendingRole.id);
    setError(null);
    try {
      await deleteRole(pendingRole.id);
      hotToast.success('Role deleted.');
      setPendingRole(null);
      await load();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Delete failed.';
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    if (!createOpen && !editOpen && !viewRole) return;
    const handler = (e) => {
      if (e.key !== 'Escape') return;
      if (viewRole) closeView();
      else if (editOpen) closeEdit();
      else if (createOpen) closeCreate();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [createOpen, editOpen, viewRole]);

  const loadedLabel = lastLoadedAt
    ? lastLoadedAt.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
    : null;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-2 pb-10 pt-3 sm:px-4">
      <div className="pointer-events-none absolute -right-16 top-6 h-40 w-40 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-800/25" />

      <header className="relative mb-6 rounded-2xl border border-[#DCEBFF] bg-gradient-to-r from-white via-[#FAFBFF] to-[#F2F6FF] px-5 py-5 shadow-sm dark:border-[#2a2b4f] dark:from-[#15162a] dark:via-[#15162a] dark:to-[#1a1c30] sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F1FF] px-3 py-1 text-xs font-semibold text-[#0B4D99] ring-1 ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/50">
              <Shield className="h-3.5 w-3.5" aria-hidden />
              Administration
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0B4D99] dark:text-blue-200 sm:text-[28px]">
              Role management
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
              Create and maintain roles used when assigning users. The Master role (ID {SYSTEM_ROLE_ID}) is reserved for
              masteradmin@petrolenz.com and cannot
              be removed or renamed here. Assign roles in{' '}
              <Link
                to={MAIN_USERS}
                className="font-medium text-[#0B4D99] underline-offset-2 hover:underline dark:text-blue-300"
              >
                User management
              </Link>
              ; fine-grained policies can live under{' '}
              <Link
                to={MAIN_PERMISSIONS}
                className="font-medium text-[#0B4D99] underline-offset-2 hover:underline dark:text-blue-300"
              >
                Access control
              </Link>
              .
            </p>
            {loadedLabel ? (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Last loaded: {loadedLabel}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => load()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBFF] bg-white px-3.5 py-2 text-sm font-medium text-[#0B4D99] shadow-sm transition hover:bg-[#F2F6FF] disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-blue-300 dark:hover:bg-gray-700/60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#093d7a] dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add role
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total roles</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{roles.length}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Custom roles</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{customRoleCount}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Shown in table</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{sortedRows.length}</p>
          </div>
          <div
            className={`rounded-xl border px-4 py-3 dark:bg-[#1a1c2e]/80 ${
              orphanUserCount > 0
                ? 'border-amber-300 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/25'
                : 'border-[#DCEBFF] bg-white/80 dark:border-gray-600'
            }`}
          >
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {orphanUserCount > 0 ? <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" /> : null}
              Unknown role ID
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{orphanUserCount}</p>
            <p className="mt-1 text-[11px] leading-snug text-gray-500 dark:text-gray-400">
              Users whose <span className="font-mono">role_id</span> does not match any row here.
            </p>
          </div>
        </div>
      </header>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/35 dark:text-emerald-100"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded p-1 text-emerald-800 hover:bg-emerald-100/80 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="shrink-0 rounded p-1 text-red-700 hover:bg-red-100 dark:text-red-200 dark:hover:bg-red-900/50"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
        <div className="flex flex-col gap-3 border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="text-base font-semibold text-[#0B4D99] dark:text-blue-300">Roles</h2>
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or ID…"
              className="w-full rounded-lg border border-[#DCEBFF] bg-white py-2 pl-10 pr-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0B4D99] focus:outline-none focus:ring-2 focus:ring-[#0B4D99]/20 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/25"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading roles">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-lg bg-gradient-to-r from-[#E8F1FF]/80 to-[#F2F6FF]/40 dark:from-[#2a2b4f]/50 dark:to-[#1a1c2e]/40"
                />
              ))}
            </div>
          ) : sortedRows.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {roles.length === 0
                  ? 'No roles returned from the API yet.'
                  : 'No roles match your search or filters.'}
              </p>
              {roles.length === 0 ? (
                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Add your first role
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DCEBFF] bg-[#FAFBFF] text-xs uppercase tracking-wide text-gray-500 dark:border-[#2a2b4f] dark:bg-[#16172a] dark:text-gray-400">
                      <th className="w-12 whitespace-nowrap px-2 py-3 text-center text-xs font-semibold sm:w-14 sm:px-3">
                        S.No.
                      </th>
                      <SortHead field="id">Role ID</SortHead>
                      <SortHead field="name">Name</SortHead>
                      <SortHead field="users">Users</SortHead>
                      <th className="px-4 py-3 text-right text-xs font-semibold sm:px-5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2ff] dark:divide-[#2a2b4f]">
                    {sortedRows.map((r, idx) => {
                      const uCount = userCountByRole.get(r.id) ?? 0;
                      const canDelete = r.id !== SYSTEM_ROLE_ID && uCount === 0;
                      return (
                        <tr
                          key={r.id}
                          className="cursor-pointer hover:bg-[#FAFBFF]/80 dark:hover:bg-[#1a1c2e]/80"
                          onClick={() => setViewRole(r)}
                        >
                          <td className="w-12 px-2 py-3 text-center tabular-nums text-gray-600 dark:text-gray-400 sm:w-14 sm:px-3">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300 sm:px-5">{r.id}</td>
                          <td className="px-4 py-3 sm:px-5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${roleBadgeClass(r.name, r.id)}`}
                            >
                              {r.name || ''}
                            </span>
                            {r.id === SYSTEM_ROLE_ID ? (
                              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">(system)</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300 sm:px-5">
                            <span className={uCount > 0 ? 'font-medium text-gray-900 dark:text-gray-100' : ''}>
                              {uCount}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right sm:px-5" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => setViewRole(r)}
                                className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-gray-600 transition hover:bg-[#E8F1FF] hover:text-[#0B4D99] dark:text-gray-400 dark:hover:bg-[#2a3f6f]/50 dark:hover:text-blue-300"
                                title="View details"
                              >
                                <Info className="h-4 w-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(r)}
                                disabled={r.id === SYSTEM_ROLE_ID}
                                title={r.id === SYSTEM_ROLE_ID ? 'System role name is fixed' : 'Edit role'}
                                className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-[#0B4D99] transition hover:bg-[#E8F1FF] disabled:cursor-not-allowed disabled:opacity-40 dark:text-blue-300 dark:hover:bg-[#2a3f6f]/50"
                              >
                                <Pencil className="h-4 w-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(r)}
                                disabled={!canDelete || deletingId === r.id}
                                title={
                                  r.id === SYSTEM_ROLE_ID
                                    ? 'Cannot delete the system role'
                                    : uCount > 0
                                      ? `Reassign ${uCount} user(s) before delete`
                                      : 'Delete role'
                                }
                                className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-950/40"
                              >
                                {deletingId === r.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                                ) : (
                                  <Trash2 className="h-4 w-4" aria-hidden />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#eef2ff] dark:divide-[#2a2b4f] md:hidden">
                {sortedRows.map((r) => {
                  const uCount = userCountByRole.get(r.id) ?? 0;
                  const canDelete = r.id !== SYSTEM_ROLE_ID && uCount === 0;
                  return (
                    <div
                      key={r.id}
                      className="cursor-pointer p-4 transition hover:bg-[#FAFBFF]/80 dark:hover:bg-[#1a1c2e]/80"
                      onClick={() => setViewRole(r)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setViewRole(r);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-gray-500 dark:text-gray-400">ID {r.id}</p>
                          <p className="mt-1">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${roleBadgeClass(r.name, r.id)}`}
                            >
                              {r.name || ''}
                            </span>
                          </p>
                          <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                            <span className="font-medium text-gray-900 dark:text-gray-100">{uCount}</span> users
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => openEdit(r)}
                            disabled={r.id === SYSTEM_ROLE_ID}
                            className="rounded-lg p-2 text-[#0B4D99] hover:bg-[#E8F1FF] disabled:opacity-40 dark:text-blue-300 dark:hover:bg-[#2a3f6f]/50"
                            aria-label="Edit role"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(r)}
                            disabled={!canDelete || deletingId === r.id}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40 dark:hover:bg-red-950/40"
                            aria-label="Delete role"
                          >
                            {deletingId === r.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {viewRole ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={closeView}
          role="presentation"
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-role-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="view-role-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Role details
              </h2>
              <button
                type="button"
                onClick={closeView}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 px-5 py-5 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Role ID</p>
                <p className="mt-1 font-mono text-sm text-gray-900 dark:text-gray-100">{viewRole.id}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Name</p>
                <p className="mt-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${roleBadgeClass(viewRole.name, viewRole.id)}`}
                  >
                    {viewRole.name || ''}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Users with this role
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                  {userCountByRole.get(viewRole.id) ?? 0}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Counts are from the user directory (same source as User management).
                </p>
              </div>
              {formatRoleDate(viewRole.updatedAt) ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Last updated (server)
                  </p>
                  <p className="mt-1 text-gray-800 dark:text-gray-200">{formatRoleDate(viewRole.updatedAt)}</p>
                </div>
              ) : null}
              {viewRole.id === SYSTEM_ROLE_ID ? (
                <p className="rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
                  This is the protected system role. It cannot be edited or deleted from this screen.
                </p>
              ) : null}
              {((userCountByRole.get(viewRole.id) ?? 0) > 0) && viewRole.id !== SYSTEM_ROLE_ID ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
                  This role is in use. Reassign those users before you can delete it from the directory.
                </p>
              ) : null}
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeView}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Close
                </button>
                {viewRole.id !== SYSTEM_ROLE_ID ? (
                  <button
                    type="button"
                    onClick={() => {
                      const r = viewRole;
                      closeView();
                      openEdit(r);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                    Edit role
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {createOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={closeCreate}
          role="presentation"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-role-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="create-role-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Add role
              </h2>
              <button
                type="button"
                onClick={closeCreate}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4 px-5 py-5">
              {formError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                  {formError}
                </p>
              ) : null}
              <div>
                <label htmlFor="rm-create-name" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Role name
                </label>
                <input
                  ref={createInputRef}
                  id="rm-create-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Project lead"
                  maxLength={NAME_MAX_LEN}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  autoComplete="off"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {nameInput.length}/{NAME_MAX_LEN}
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                A new numeric ID is assigned by the server. Mutations require a signed-in session with a valid token.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeCreate}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Create role
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={closeEdit}
          role="presentation"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-role-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="edit-role-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Edit role
              </h2>
              <button
                type="button"
                onClick={closeEdit}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4 px-5 py-5">
              {formError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                  {formError}
                </p>
              ) : null}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Role ID</p>
                <p className="mt-1 font-mono text-sm text-gray-900 dark:text-gray-100">{editRole?.id}</p>
              </div>
              <div>
                <label htmlFor="rm-edit-name" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Role name
                </label>
                <input
                  ref={editInputRef}
                  id="rm-edit-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={NAME_MAX_LEN}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  autoComplete="off"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {nameInput.length}/{NAME_MAX_LEN}
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEdit}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || nameInput.trim() === (editRole?.name || '').trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingRole)}
        title="Delete role?"
        message={
          pendingRole
            ? `Delete role "${pendingRole.name}" (ID ${pendingRole.id})? This cannot be undone.`
            : ''
        }
        confirmLabel={deletingId ? 'Deleting…' : 'Delete'}
        loading={Boolean(deletingId)}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deletingId) setPendingRole(null);
        }}
      />
    </div>
  );
}
