import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Info,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from '@/services/permissionsService';
import { fetchRoles, updateRole } from '@/services/rolesService';
import hotToast from 'react-hot-toast';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import { MAIN_ROLES, MAIN_USERS } from '@/lib/dashboardPaths';

const KEY_PATTERN = /^[a-z][a-z0-9._-]{1,62}$/;
const NAME_MAX = 80;
const DESC_MAX = 240;
const KEY_MAX = 64;
const AUTO_REFRESH_MS = 30_000;

function moduleFromKey(key) {
  const k = String(key || '');
  const i = k.indexOf('.');
  return i === -1 ? 'other' : k.slice(0, i);
}

function actionHintFromKey(key) {
  const k = String(key || '');
  const i = k.indexOf('.');
  return i === -1 ? k || '' : k.slice(i + 1) || '';
}

function permShortLabel(key) {
  if (!key) return '';
  const parts = String(key).split('.');
  return parts[parts.length - 1] || key;
}

function rolesUsingPermission(roles, permId) {
  return roles.filter((r) => (r.permission_ids || []).includes(permId)).length;
}

/** Permissions visible in matrix after search + module filter. */
function filterMatrixPermissions(permissions, matrixQuery, matrixModuleFilter) {
  const q = matrixQuery.trim().toLowerCase();
  return permissions.filter((p) => {
    if (matrixModuleFilter && moduleFromKey(p.key) !== matrixModuleFilter) return false;
    if (!q) return true;
    return (
      (p.key || '').toLowerCase().includes(q) ||
      (p.name || '').toLowerCase().includes(q) ||
      String(p.id).includes(q)
    );
  });
}

/** Human-readable section title from module slug (e.g. users → Users). */
function formatModuleTitle(mod) {
  if (!mod || mod === 'other') return 'Other';
  return mod
    .split(/[-_]/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .filter(Boolean)
    .join(' ');
}

export default function AccessControl() {
  const [tab, setTab] = useState('catalog');
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState('');
  const [matrixQuery, setMatrixQuery] = useState('');
  const [matrixModuleFilter, setMatrixModuleFilter] = useState(null);
  const [lastLoadedAt, setLastLoadedAt] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [catalogSort, setCatalogSort] = useState({ field: 'key', dir: 'asc' });
  const [catalogModuleFilter, setCatalogModuleFilter] = useState(null);

  const [matrixDraft, setMatrixDraft] = useState({});

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewPerm, setViewPerm] = useState(null);
  const [editPerm, setEditPerm] = useState(null);
  const [form, setForm] = useState({ key: '', name: '', description: '' });
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingPerm, setPendingPerm] = useState(null);
  const [savingRoleId, setSavingRoleId] = useState(null);
  const createKeyRef = useRef(null);
  const matrixWrapRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!createOpen) return;
    const id = requestAnimationFrame(() => createKeyRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [createOpen]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [permList, roleList] = await Promise.all([fetchPermissions(), fetchRoles()]);
      setPermissions(Array.isArray(permList) ? permList : []);
      setRoles(Array.isArray(roleList) ? roleList : []);
      setLastLoadedAt(new Date());
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        'Could not load access control data.';
      setError(msg);
      setPermissions([]);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const d = {};
    for (const r of roles) {
      d[r.id] = [...(r.permission_ids || [])];
    }
    setMatrixDraft(d);
  }, [roles]);

  const filteredPerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return permissions;
    return permissions.filter(
      (p) =>
        (p.key || '').toLowerCase().includes(q) ||
        (p.name || '').toLowerCase().includes(q) ||
        String(p.id).includes(q)
    );
  }, [permissions, query]);

  const sortedPermsCatalog = useMemo(() => {
    let list = [...filteredPerms];
    if (catalogModuleFilter) {
      list = list.filter((p) => moduleFromKey(p.key) === catalogModuleFilter);
    }
    const { field, dir } = catalogSort;
    const mul = dir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (field === 'id') return mul * (Number(a.id) - Number(b.id));
      if (field === 'roles') {
        const ca = rolesUsingPermission(roles, a.id);
        const cb = rolesUsingPermission(roles, b.id);
        if (ca !== cb) return mul * (ca - cb);
      }
      const av =
        field === 'key' ? (a.key || '').toLowerCase() : field === 'name' ? (a.name || '').toLowerCase() : '';
      const bv =
        field === 'key' ? (b.key || '').toLowerCase() : field === 'name' ? (b.name || '').toLowerCase() : '';
      return mul * av.localeCompare(bv, undefined, { sensitivity: 'base' });
    });
    return list;
  }, [filteredPerms, catalogModuleFilter, catalogSort, roles]);

  const sidebarNavModules = useMemo(() => {
    const byMod = new Map();
    for (const p of filteredPerms) {
      const m = moduleFromKey(p.key);
      byMod.set(m, (byMod.get(m) || 0) + 1);
    }
    return [...byMod.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredPerms]);

  const matrixPermCols = useMemo(() => {
    const filtered = filterMatrixPermissions(permissions, matrixQuery, matrixModuleFilter);
    return [...filtered].sort((a, b) => (a.key || '').localeCompare(b.key || ''));
  }, [permissions, matrixQuery, matrixModuleFilter]);

  const matrixPermsByModule = useMemo(() => {
    const byMod = new Map();
    for (const p of matrixPermCols) {
      const m = moduleFromKey(p.key);
      if (!byMod.has(m)) byMod.set(m, []);
      byMod.get(m).push(p);
    }
    return [...byMod.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [matrixPermCols]);

  const modulePills = useMemo(() => {
    const s = new Set(permissions.map((p) => moduleFromKey(p.key)));
    return [...s].sort((a, b) => a.localeCompare(b));
  }, [permissions]);

  const sortedRoles = useMemo(() => [...roles].sort((a, b) => Number(a.id) - Number(b.id)), [roles]);

  const rowDirty = useCallback(
    (roleId) => {
      const r = roles.find((x) => x.id === roleId);
      const a = [...(matrixDraft[roleId] || [])].sort((x, y) => x - y).join(',');
      const b = [...(r?.permission_ids || [])].sort((x, y) => x - y).join(',');
      return a !== b;
    },
    [roles, matrixDraft]
  );

  const dirtyRowCount = useMemo(() => sortedRoles.reduce((n, r) => n + (rowDirty(r.id) ? 1 : 0), 0), [sortedRoles, rowDirty]);

  const hasDirtyMatrix = dirtyRowCount > 0;

  const totalAssignmentSlots = useMemo(
    () => sortedRoles.reduce((sum, r) => sum + (matrixDraft[r.id]?.length || 0), 0),
    [sortedRoles, matrixDraft]
  );

  const matrixCapacity = sortedRoles.length * Math.max(matrixPermCols.length, 1);
  const coveragePct =
    matrixCapacity > 0 ? Math.round((totalAssignmentSlots / matrixCapacity) * 100) : 0;

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!hasDirtyMatrix) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasDirtyMatrix]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible' && !hasDirtyMatrix) load();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [load, hasDirtyMatrix]);

  useEffect(() => {
    if (!autoRefresh || hasDirtyMatrix) return;
    const t = setInterval(() => load(), AUTO_REFRESH_MS);
    return () => clearInterval(t);
  }, [autoRefresh, hasDirtyMatrix, load]);

  const toggleCatalogSort = (field) => {
    setCatalogSort((prev) =>
      prev.field === field ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'asc' }
    );
  };

  const openCreate = () => {
    setForm({ key: '', name: '', description: '' });
    setFormError(null);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setFormError(null);
  };

  const openEdit = (p) => {
    setEditPerm(p);
    setForm({ key: p.key || '', name: p.name || '', description: p.description || '' });
    setFormError(null);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditPerm(null);
    setFormError(null);
  };

  const validateCreate = () => {
    const key = form.key.trim().toLowerCase();
    const name = form.name.trim();
    if (!key || !name) return 'Key and name are required.';
    if (key.length > KEY_MAX) return `Key must be at most ${KEY_MAX} characters.`;
    if (!KEY_PATTERN.test(key)) return 'Key must start with a letter; use letters, digits, dot, underscore, hyphen.';
    if (name.length > NAME_MAX) return `Name must be at most ${NAME_MAX} characters.`;
    if (form.description.length > DESC_MAX) return `Description must be at most ${DESC_MAX} characters.`;
    return null;
  };

  const validateEdit = () => {
    const key = form.key.trim().toLowerCase();
    const name = form.name.trim();
    if (!key || !name) return 'Key and name are required.';
    if (!KEY_PATTERN.test(key)) return 'Invalid key format.';
    if (name.length > NAME_MAX) return `Name must be at most ${NAME_MAX} characters.`;
    if (form.description.length > DESC_MAX) return `Description must be at most ${DESC_MAX} characters.`;
    return null;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const err = validateCreate();
    if (err) {
      setFormError(err);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await createPermission({
        key: form.key.trim().toLowerCase(),
        name: form.name.trim(),
        description: form.description.trim(),
      });
      closeCreate();
      setToast('Permission created.');
      await load();
    } catch (err) {
      setFormError(
        err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Create failed.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editPerm) return;
    const err = validateEdit();
    if (err) {
      setFormError(err);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await updatePermission(editPerm.id, {
        key: form.key.trim().toLowerCase(),
        name: form.name.trim(),
        description: form.description.trim(),
      });
      closeEdit();
      setToast('Permission updated.');
      await load();
    } catch (err) {
      setFormError(
        err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Update failed.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePerm = (p) => {
    setPendingPerm(p);
  };

  const confirmDeletePerm = async () => {
    if (!pendingPerm) return;
    setDeletingId(pendingPerm.id);
    setError(null);
    try {
      await deletePermission(pendingPerm.id);
      hotToast.success('Permission deleted.');
      setPendingPerm(null);
      await load();
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleMatrix = (roleId, permId) => {
    setMatrixDraft((prev) => {
      const cur = [...(prev[roleId] || [])];
      const i = cur.indexOf(permId);
      if (i >= 0) cur.splice(i, 1);
      else cur.push(permId);
      return { ...prev, [roleId]: cur };
    });
  };

  const visiblePermIds = useMemo(() => new Set(matrixPermCols.map((p) => p.id)), [matrixPermCols]);

  const selectAllVisibleForRole = (roleId) => {
    setMatrixDraft((prev) => {
      const cur = new Set(prev[roleId] || []);
      for (const id of visiblePermIds) cur.add(id);
      return { ...prev, [roleId]: [...cur] };
    });
  };

  const clearVisibleForRole = (roleId) => {
    setMatrixDraft((prev) => {
      const cur = new Set(prev[roleId] || []);
      for (const id of visiblePermIds) cur.delete(id);
      return { ...prev, [roleId]: [...cur] };
    });
  };

  const saveRoleRow = async (r) => {
    if (!rowDirty(r.id)) return;
    setSavingRoleId(r.id);
    setError(null);
    try {
      await updateRole(r.id, { name: r.name, permission_ids: matrixDraft[r.id] || [] });
      setToast(`Assignments saved for “${r.name}”.`);
      await load();
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Save failed.');
    } finally {
      setSavingRoleId(null);
    }
  };

  const switchTab = (next) => {
    if (next === tab) return;
    if (tab === 'matrix' && hasDirtyMatrix) {
      const ok = window.confirm('You have unsaved assignment changes. Leave without saving?');
      if (!ok) return;
      const d = {};
      for (const r of roles) d[r.id] = [...(r.permission_ids || [])];
      setMatrixDraft(d);
    }
    setTab(next);
  };

  useEffect(() => {
    if (!createOpen && !editOpen && !viewPerm) return;
    const h = (e) => {
      if (e.key !== 'Escape') return;
      if (viewPerm) setViewPerm(null);
      else if (editOpen) closeEdit();
      else if (createOpen) closeCreate();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [createOpen, editOpen, viewPerm]);

  const loadedLabel = lastLoadedAt
    ? lastLoadedAt.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
    : null;

  return (
    <div className="relative mx-auto w-full max-w-7xl px-2 pb-10 pt-3 sm:px-4">
      <div className="pointer-events-none absolute -right-16 top-6 h-40 w-40 rounded-full bg-indigo-200/35 blur-3xl dark:bg-indigo-900/20" />

      <header className="relative mb-6 rounded-2xl border border-[#DCEBFF] bg-gradient-to-r from-white via-[#FAFBFF] to-[#F2F6FF] px-5 py-5 shadow-sm dark:border-[#2a2b4f] dark:from-[#15162a] dark:via-[#15162a] dark:to-[#1a1c30] sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F1FF] px-3 py-1 text-xs font-semibold text-[#0B4D99] ring-1 ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/50">
              <Lock className="h-3.5 w-3.5" aria-hidden />
              Administration
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0B4D99] dark:text-blue-200 sm:text-[28px]">
              Access control
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
              Define what people are allowed to do, then connect those rules to roles. Groups below are built from each
              permission code (the word before the first dot). Open{' '}
              <Link to={MAIN_ROLES} className="font-medium text-[#0B4D99] underline-offset-2 hover:underline dark:text-blue-300">
                Role management
              </Link>{' '}
              for role names, and{' '}
              <Link to={MAIN_USERS} className="font-medium text-[#0B4D99] underline-offset-2 hover:underline dark:text-blue-300">
                User management
              </Link>{' '}
              to assign roles to people.
            </p>
            {loadedLabel ? (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Last loaded: {loadedLabel}</p>
            ) : null}
          </div>
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                checked={autoRefresh}
                disabled={hasDirtyMatrix}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-gray-300 text-[#0B4D99] focus:ring-[#0B4D99] dark:border-gray-600"
              />
              Auto-refresh every {AUTO_REFRESH_MS / 1000}s
              {hasDirtyMatrix ? <span className="text-amber-700 dark:text-amber-400"> (paused while assignments are dirty)</span> : null}
            </label>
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
                Add permission
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'catalog', label: 'Permission list' },
            { id: 'matrix', label: 'Role assignments', badge: dirtyRowCount },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-[#0B4D99] text-white shadow dark:bg-blue-600'
                  : 'border border-[#DCEBFF] bg-white text-[#0B4D99] hover:bg-[#F2F6FF] dark:border-gray-600 dark:bg-gray-800 dark:text-blue-300 dark:hover:bg-gray-700/60'
              }`}
            >
              {t.label}
              {t.badge > 0 ? (
                <span
                  className={`min-w-[1.25rem] rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold ${
                    tab === t.id ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-100'
                  }`}
                >
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Permissions</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{permissions.length}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Area groups</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{modulePills.length}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Visible permissions</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{matrixPermCols.length}</p>
            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">After search & module filter</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Assignment density</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{coveragePct}%</p>
            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
              {totalAssignmentSlots} grants / {matrixCapacity} visible cells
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

      {hasDirtyMatrix ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
          {dirtyRowCount} role(s) have unsaved assignment changes. Save each card, or switch tabs after confirming discard.
        </div>
      ) : null}

      {tab === 'catalog' ? (
        <section className="overflow-hidden rounded-2xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <div className="flex flex-col gap-4 border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:px-5">
            <div>
              <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">Permission list</h2>
              <p className="mt-0.5 max-w-2xl text-xs text-gray-600 dark:text-gray-400">
                Pick an area on the left to focus the grid, or keep “All areas” to browse everything. Cards stay sorted
                by the controls below.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or code…"
                  className="w-full rounded-lg border border-[#DCEBFF] bg-white py-2.5 pl-10 pr-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0B4D99] focus:outline-none focus:ring-2 focus:ring-[#0B4D99]/20 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/25"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Sort</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { field: 'name', label: 'What it does' },
                    { field: 'key', label: 'Code' },
                    { field: 'id', label: 'Ref #' },
                    { field: 'roles', label: 'Linked roles' },
                  ].map(({ field, label }) => {
                    const active = catalogSort.field === field;
                    return (
                      <button
                        key={field}
                        type="button"
                        onClick={() => toggleCatalogSort(field)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#0B4D99] text-white shadow dark:bg-blue-600'
                            : 'border border-[#DCEBFF] bg-white text-gray-700 hover:bg-[#F2F6FF] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700/60'
                        }`}
                      >
                        {label}
                        {active ? <span className="text-[10px] opacity-90">{catalogSort.dir === 'asc' ? '↑' : '↓'}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:min-h-[22rem]">
            <nav
              className="shrink-0 border-b border-[#eef2ff] bg-[#FAFBFF]/80 dark:border-[#2a2b4f] dark:bg-[#16172a]/80 lg:w-52 lg:border-b-0 lg:border-r"
              aria-label="Filter by module"
            >
              <div className="flex gap-2 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
                <button
                  type="button"
                  onClick={() => setCatalogModuleFilter(null)}
                  className={`shrink-0 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition lg:w-full ${
                    catalogModuleFilter === null
                      ? 'bg-[#0B4D99] text-white shadow dark:bg-blue-600'
                      : 'border border-[#DCEBFF] bg-white text-gray-800 hover:bg-[#F2F6FF] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700/60'
                  }`}
                >
                  <span className="block">All areas</span>
                  <span className={`mt-0.5 block text-xs font-normal ${catalogModuleFilter === null ? 'text-white/85' : 'text-gray-500 dark:text-gray-400'}`}>
                    {filteredPerms.length} permission{filteredPerms.length === 1 ? '' : 's'}
                  </span>
                </button>
                {sidebarNavModules.map(([mod, count]) => {
                  const title = formatModuleTitle(mod);
                  const sel = catalogModuleFilter === mod;
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => setCatalogModuleFilter((cur) => (cur === mod ? null : mod))}
                      className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-left transition lg:w-full ${
                        sel
                          ? 'bg-[#E8F1FF] ring-2 ring-[#0B4D99]/35 dark:bg-[#2a3f6f]/60 dark:ring-blue-500/40'
                          : 'border border-transparent hover:bg-white/90 dark:hover:bg-[#1a1c2e]'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1FF] text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
                        <Layers className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</span>
                        <span className="mt-0.5 block font-mono text-[10px] text-gray-500 dark:text-gray-400">{mod}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-gray-700 ring-1 ring-[#DCEBFF] dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-600">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="min-w-0 flex-1 bg-white p-4 dark:bg-[#15162a] sm:p-5">
              {loading ? (
                <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="h-36 animate-pulse rounded-xl bg-gradient-to-br from-[#E8F1FF]/80 to-[#F2F6FF]/30 dark:from-[#2a2b4f]/50 dark:to-[#1a1c2e]/40"
                    />
                  ))}
                </div>
              ) : sortedPermsCatalog.length === 0 ? (
                <div className="flex min-h-[12rem] items-center justify-center px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                  {permissions.length === 0 ? 'No permissions in the catalog yet.' : 'No permissions match your filters.'}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {sortedPermsCatalog.map((p) => {
                    const rc = rolesUsingPermission(roles, p.id);
                    const mod = moduleFromKey(p.key);
                    return (
                      <article
                        key={p.id}
                        className="flex flex-col rounded-xl border border-[#DCEBFF] bg-gradient-to-b from-white to-[#FAFBFF] p-4 shadow-sm transition hover:border-[#0B4D99]/25 hover:shadow-md dark:border-[#2a2b4f] dark:from-[#1a1c2e] dark:to-[#15162a] dark:hover:border-blue-500/30"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-snug text-gray-900 dark:text-gray-100">{p.name}</p>
                            <p className="mt-1 font-mono text-[11px] text-[#0B4D99] dark:text-blue-300" title={p.key}>
                              {p.key}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                            #{p.id}
                          </span>
                        </div>
                        <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{formatModuleTitle(mod)}</span>
                          <span className="mx-1">·</span>
                          <span className="font-mono">{actionHintFromKey(p.key)}</span>
                        </p>
                        {p.description ? (
                          <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300" title={p.description}>
                            {p.description}
                          </p>
                        ) : (
                          <p className="mt-2 flex-1 text-xs italic text-gray-400 dark:text-gray-500">No summary yet.</p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#eef2ff] pt-3 dark:border-[#2a2b4f]">
                          {rc === 0 ? (
                            <span className="text-[11px] text-gray-400 dark:text-gray-500">Not linked to roles</span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[#E8F1FF] px-2.5 py-1 text-[11px] font-semibold text-[#0B4D99] ring-1 ring-[#DCEBFF] dark:bg-[#2a3f6f]/50 dark:text-blue-200 dark:ring-blue-800/40">
                              {rc} {rc === 1 ? 'role' : 'roles'}
                            </span>
                          )}
                          <div className="ml-auto flex flex-wrap justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setViewPerm(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-[11px] font-medium text-gray-700 hover:bg-[#E8F1FF] hover:text-[#0B4D99] dark:text-gray-300 dark:hover:bg-[#2a3f6f]/50 dark:hover:text-blue-200"
                            >
                              <Info className="h-3 w-3 shrink-0" aria-hidden />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-[11px] font-medium text-[#0B4D99] hover:bg-[#E8F1FF] dark:text-blue-300 dark:hover:bg-[#2a3f6f]/50"
                            >
                              <Pencil className="h-3 w-3 shrink-0" aria-hidden />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePerm(p)}
                              disabled={deletingId === p.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              {deletingId === p.id ? (
                                <Loader2 className="h-3 w-3 shrink-0 animate-spin" aria-hidden />
                              ) : (
                                <Trash2 className="h-3 w-3 shrink-0" aria-hidden />
                              )}
                              Remove
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <div className="space-y-3 border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:px-5">
            <div>
              <h2 className="text-base font-semibold text-[#0B4D99] dark:text-blue-300">Role assignments</h2>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                Each role is its own card. Tap a permission chip to draft a change; filters only hide chips nothing
                is removed from the server until you save that role.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMatrixModuleFilter(null)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  matrixModuleFilter === null
                    ? 'bg-[#0B4D99] text-white dark:bg-blue-600'
                    : 'border border-[#DCEBFF] bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                }`}
              >
                All modules
              </button>
              {modulePills.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMatrixModuleFilter((cur) => (cur === m ? null : m))}
                  className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition ${
                    matrixModuleFilter === m
                      ? 'bg-[#0B4D99] text-white dark:bg-blue-600'
                      : 'border border-[#DCEBFF] bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={matrixQuery}
                onChange={(e) => setMatrixQuery(e.target.value)}
                placeholder="Filter permissions in this view…"
                className="w-full rounded-lg border border-[#DCEBFF] bg-white py-2 pl-10 pr-9 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
              />
              {matrixQuery ? (
                <button
                  type="button"
                  onClick={() => setMatrixQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label="Clear assignment search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl bg-gradient-to-r from-[#E8F1FF]/80 to-[#F2F6FF]/40 dark:from-[#2a2b4f]/50 dark:to-[#1a1c2e]/40"
                />
              ))}
            </div>
          ) : sortedRoles.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              Add roles before assigning permissions.
            </p>
          ) : matrixPermCols.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              No permissions match the current filters.
            </p>
          ) : (
            <div ref={matrixWrapRef} className="max-h-[min(72vh,640px)] space-y-4 overflow-auto p-4 sm:p-5">
              {sortedRoles.map((r) => {
                const assigned = matrixDraft[r.id]?.length ?? 0;
                const total = permissions.length;
                return (
                  <article
                    key={r.id}
                    className="rounded-2xl border border-[#DCEBFF] bg-gradient-to-b from-white to-[#FAFBFF] shadow-sm dark:border-[#2a2b4f] dark:from-[#1a1c2e] dark:to-[#15162a]"
                  >
                    <header className="flex flex-col gap-3 border-b border-[#eef2ff] px-4 py-4 dark:border-[#2a2b4f] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="flex min-w-0 items-start gap-3">
                        <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[#0B4D99] dark:text-blue-400" aria-hidden />
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-gray-900 dark:text-gray-100">{r.name}</p>
                          <p className="font-mono text-[11px] text-gray-500 dark:text-gray-400">Role id {r.id}</p>
                          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">{assigned}</span> of {total}{' '}
                            permissions in draft
                            {rowDirty(r.id) ? (
                              <span className="ml-1 font-medium text-amber-700 dark:text-amber-400">· unsaved</span>
                            ) : null}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <button
                          type="button"
                          onClick={() => selectAllVisibleForRole(r.id)}
                          className="rounded-lg border border-[#DCEBFF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B4D99] shadow-sm hover:bg-[#E8F1FF] dark:border-gray-600 dark:bg-gray-800 dark:text-blue-300 dark:hover:bg-gray-700/60"
                          title="Grant every permission visible in this view"
                        >
                          All visible
                        </button>
                        <button
                          type="button"
                          onClick={() => clearVisibleForRole(r.id)}
                          className="rounded-lg border border-[#DCEBFF] bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700/60"
                          title="Remove visible permissions from this draft only"
                        >
                          Clear visible
                        </button>
                        <button
                          type="button"
                          onClick={() => saveRoleRow(r)}
                          disabled={!rowDirty(r.id) || savingRoleId === r.id}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#093d7a] disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                        >
                          {savingRoleId === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
                          Save role
                        </button>
                      </div>
                    </header>
                    <div className="space-y-5 px-4 py-4 sm:px-5 sm:py-5">
                      {matrixPermsByModule.map(([mod, cols]) => (
                        <div key={`${r.id}-${mod}`}>
                          <div className="flex items-baseline gap-2">
                            <h3 className="text-[11px] font-bold uppercase tracking-wide text-[#0B4D99] dark:text-blue-300">
                              {formatModuleTitle(mod)}
                            </h3>
                            <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500">{mod}</span>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">({cols.length})</span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {cols.map((p) => {
                              const on = (matrixDraft[r.id] || []).includes(p.id);
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => toggleMatrix(r.id, p.id)}
                                  title={`${p.name} ${p.key}`}
                                  className={`max-w-[11rem] truncate rounded-full border px-3 py-1.5 text-left text-xs font-semibold transition ${
                                    on
                                      ? 'border-[#0B4D99] bg-[#0B4D99] text-white shadow-sm dark:border-blue-500 dark:bg-blue-600'
                                      : 'border-[#DCEBFF] bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-gray-500'
                                  }`}
                                >
                                  <span className="font-mono text-[11px]">{permShortLabel(p.key)}</span>
                                  <span className="mt-0.5 block truncate text-[10px] font-normal opacity-90">{p.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {viewPerm ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={() => setViewPerm(null)}
          role="presentation"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vp-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="vp-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Permission
              </h2>
              <button
                type="button"
                onClick={() => setViewPerm(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 px-5 py-5 text-sm">
              <div>
                <p className="text-xs uppercase text-gray-500">Module</p>
                <p className="mt-1 font-mono text-sm text-gray-900 dark:text-gray-100">{moduleFromKey(viewPerm.key)}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Key</p>
                <p className="mt-1 font-mono text-sm text-gray-900 dark:text-gray-100">{viewPerm.key}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Name</p>
                <p className="mt-1 text-gray-900 dark:text-gray-100">{viewPerm.name}</p>
              </div>
              {viewPerm.description ? (
                <div>
                  <p className="text-xs uppercase text-gray-500">Description</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-300">{viewPerm.description}</p>
                </div>
              ) : null}
              <p className="text-xs text-gray-500">
                Used by {rolesUsingPermission(roles, viewPerm.id)} role(s). Mutations require a signed-in session.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setViewPerm(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600 dark:text-gray-200"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const x = viewPerm;
                    setViewPerm(null);
                    openEdit(x);
                  }}
                  className="rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white dark:bg-blue-600"
                >
                  Edit
                </button>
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
            aria-labelledby="cp-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="cp-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Add permission
              </h2>
              <button type="button" onClick={closeCreate} className="rounded-lg p-2 text-gray-500 dark:hover:bg-gray-800">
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
                <label htmlFor="ac-key" className="text-xs font-medium uppercase text-gray-500">
                  Key
                </label>
                <input
                  ref={createKeyRef}
                  id="ac-key"
                  value={form.key}
                  onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
                  placeholder="e.g. reports.export"
                  maxLength={KEY_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 font-mono text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
                {form.key.trim() ? (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Module <span className="font-mono font-medium text-[#0B4D99] dark:text-blue-300">{moduleFromKey(form.key)}</span>
                    {' · '}
                    action <span className="font-mono text-gray-700 dark:text-gray-300">{actionHintFromKey(form.key)}</span>
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="ac-name" className="text-xs font-medium uppercase text-gray-500">
                  Display name
                </label>
                <input
                  id="ac-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  maxLength={NAME_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="ac-desc" className="text-xs font-medium uppercase text-gray-500">
                  Description <span className="font-normal normal-case text-gray-400">(optional)</span>
                </label>
                <textarea
                  id="ac-desc"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  maxLength={DESC_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeCreate} className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-blue-600"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Create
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
            aria-labelledby="ep-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="ep-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Edit permission
              </h2>
              <button type="button" onClick={closeEdit} className="rounded-lg p-2 text-gray-500 dark:hover:bg-gray-800">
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
                <label htmlFor="ac-ek" className="text-xs font-medium uppercase text-gray-500">
                  Key
                </label>
                <input
                  id="ac-ek"
                  value={form.key}
                  onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
                  maxLength={KEY_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 font-mono text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
                {form.key.trim() ? (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Module <span className="font-mono font-medium text-[#0B4D99] dark:text-blue-300">{moduleFromKey(form.key)}</span>
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="ac-en" className="text-xs font-medium uppercase text-gray-500">
                  Display name
                </label>
                <input
                  id="ac-en"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  maxLength={NAME_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="ac-ed" className="text-xs font-medium uppercase text-gray-500">
                  Description
                </label>
                <textarea
                  id="ac-ed"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  maxLength={DESC_MAX}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeEdit} className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-blue-600"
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
        open={Boolean(pendingPerm)}
        title="Delete permission?"
        message={
          pendingPerm
            ? rolesUsingPermission(roles, pendingPerm.id) > 0
              ? `Delete permission "${pendingPerm.key}"? It will be removed from ${rolesUsingPermission(roles, pendingPerm.id)} role(s) that still reference it.`
              : `Delete permission "${pendingPerm.key}"?`
            : ''
        }
        confirmLabel={deletingId ? 'Deleting…' : 'Delete'}
        loading={Boolean(deletingId)}
        onConfirm={confirmDeletePerm}
        onClose={() => {
          if (!deletingId) setPendingPerm(null);
        }}
      />
    </div>
  );
}
