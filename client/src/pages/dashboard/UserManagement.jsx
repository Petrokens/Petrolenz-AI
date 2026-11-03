import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Contact,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import AdminSidebarAccessPicker from '@/feature/admin/components/AdminSidebarAccessPicker';
import {
  fetchRoles,
  fetchUsers,
  updateUser,
  deleteUser,
  fetchUserAdminAccess,
} from '@/services/usersService';
import { MAIN_CREATE_USER } from '@/lib/dashboardPaths';
import {
  ADMIN_SIDEBAR_ITEMS,
  MODULE_ACCESS_ITEMS,
  MASTER_ROLE_ID,
  isMasterAdminEmail,
  rolesForUserAssignment,
} from '@/lib/adminSidebarAccess';

/** Matches server `authController` / `userController` password rule. */
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

function roleBadgeClass(name) {
  if (!name) return 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600';
  const n = name.toLowerCase();
  if (n.includes('admin'))
    return 'bg-violet-100 text-violet-900 ring-violet-200 dark:bg-violet-900/40 dark:text-violet-100 dark:ring-violet-800/50';
  return 'bg-[#E8F1FF] text-[#0B4D99] ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/40';
}

function initials(username) {
  if (!username) return '?';
  const parts = String(username).trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [form, setForm] = useState({
    username: '',
    email: '',
    role_id: '',
    newPassword: '',
    confirmPassword: '',
    admin_access: [],
  });
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingUser, setPendingUser] = useState(null);
  const [formError, setFormError] = useState(null);
  const [accessLoading, setAccessLoading] = useState(false);
  const [viewAccessKeys, setViewAccessKeys] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userList, roleList] = await Promise.all([fetchUsers(), fetchRoles()]);
      setUsers(Array.isArray(userList) ? userList : []);
      setRoles(Array.isArray(roleList) ? roleList : []);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        e?.message ||
        'Could not load users.';
      setError(msg);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const roleIdFromName = useCallback(
    (roleName) => {
      const r = roles.find((x) => x.name === roleName);
      return r?.id ?? '';
    },
    [roles]
  );

  const openEdit = async (u) => {
    const role_id = roleIdFromName(u.role) || u.role_id || (roles[0]?.id ?? '');
    setEditUser(u);
    setForm({
      username: u.username || '',
      email: u.email || '',
      role_id,
      newPassword: '',
      confirmPassword: '',
      admin_access: [],
    });
    setShowNewPw(false);
    setShowConfirmPw(false);
    setFormError(null);
    setEditOpen(true);
    setAccessLoading(true);
    try {
      const access = await fetchUserAdminAccess(u.user_id);
      const keys = Array.isArray(access?.access_keys)
        ? access.access_keys
        : [
            ...(Array.isArray(access?.module_access) ? access.module_access : []),
            ...(Array.isArray(access?.admin_access) ? access.admin_access : []),
          ];
      setForm((prev) => ({
        ...prev,
        admin_access: keys,
      }));
    } catch {
      setForm((prev) => ({ ...prev, admin_access: [] }));
    } finally {
      setAccessLoading(false);
    }
  };

  const openView = async (u) => {
    setViewUser(u);
    setViewAccessKeys([]);
    try {
      const access = await fetchUserAdminAccess(u.user_id);
      const keys = Array.isArray(access?.access_keys)
        ? access.access_keys
        : [
            ...(Array.isArray(access?.module_access) ? access.module_access : []),
            ...(Array.isArray(access?.admin_access) ? access.admin_access : []),
          ];
      setViewAccessKeys(keys);
    } catch {
      setViewAccessKeys([]);
    }
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditUser(null);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setFormError(null);
  };

  const closeView = () => {
    setViewUser(null);
    setViewAccessKeys([]);
  };

  const editIsMasterAdmin = isMasterAdminEmail(form.email);
  const assignableRoles = rolesForUserAssignment(roles, form.email);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editUser?.user_id) return;
    const role_id = Number(form.role_id);
    if (!form.username?.trim() || !form.email?.trim() || !Number.isFinite(role_id)) {
      setFormError('Username, email, and role are required.');
      return;
    }
    const np = form.newPassword.trim();
    const cp = form.confirmPassword.trim();
    if (np || cp) {
      if (np !== cp) {
        setFormError('New password and confirmation must match.');
        return;
      }
      if (!PASSWORD_REGEX.test(np)) {
        setFormError(
          'Password must be at least 8 characters and include upper and lower case letters, a number, and a symbol.'
        );
        return;
      }
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim(),
        role_id,
        access_keys: isMasterAdminEmail(form.email) ? undefined : form.admin_access,
      };
      if (np) payload.password = np;
      await updateUser(editUser.user_id, payload);
      closeEdit();
      await load();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Update failed.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (u) => {
    if (isMasterAdminEmail(u?.email)) {
      toast.error('masteradmin@petrolenz.com cannot be deleted.');
      return;
    }
    setPendingUser(u);
  };

  const confirmDelete = async () => {
    if (!pendingUser) return;
    setDeletingId(pendingUser.user_id);
    setError(null);
    try {
      await deleteUser(pendingUser.user_id);
      toast.success(`User "${pendingUser.username}" deleted.`);
      setPendingUser(null);
      await load();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Delete failed.';
      setError(msg);
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.username || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.user_id || '').toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div className="relative mx-auto w-full max-w-6xl px-2 pb-10 pt-3 sm:px-4">
      <div className="pointer-events-none absolute -right-16 top-6 h-40 w-40 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-800/25" />

      <header className="relative mb-6 rounded-2xl border border-[#DCEBFF] bg-gradient-to-r from-white via-[#FAFBFF] to-[#F2F6FF] px-5 py-5 shadow-sm dark:border-[#2a2b4f] dark:from-[#15162a] dark:via-[#15162a] dark:to-[#1a1c30] sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F1FF] px-3 py-1 text-xs font-semibold text-[#0B4D99] ring-1 ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/50">
              <Users className="h-3.5 w-3.5" aria-hidden />
              Administration
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0B4D99] dark:text-blue-200 sm:text-[28px]">
              User management
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
              View accounts, adjust roles and contact details, or remove access. New accounts can be added from Create
              user.
            </p>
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
            <Link
              to={MAIN_CREATE_USER}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#093d7a] dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              Create user
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total users</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{users.length}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Roles defined</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{roles.length}</p>
          </div>
          <div className="rounded-xl border border-[#DCEBFF] bg-white/80 px-4 py-3 dark:border-gray-600 dark:bg-[#1a1c2e]/80">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Shown in table</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{filtered.length}</p>
          </div>
        </div>
      </header>

      {error ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
        <div className="flex flex-col gap-3 border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="text-base font-semibold text-[#0B4D99] dark:text-blue-300">Directory</h2>
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, role, or ID…"
              className="w-full rounded-lg border border-[#DCEBFF] bg-white py-2 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0B4D99] focus:outline-none focus:ring-2 focus:ring-[#0B4D99]/20 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/25"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500 dark:text-gray-400">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              Loading users…
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
              {users.length === 0 ? 'No users returned from the API.' : 'No users match your search.'}
            </div>
          ) : (
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCEBFF] bg-[#FAFBFF] text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-[#2a2b4f] dark:bg-[#16172a] dark:text-gray-400">
                  <th className="w-12 whitespace-nowrap px-2 py-3 text-center sm:w-14 sm:px-3">S.No.</th>
                  <th className="px-4 py-3 sm:px-5">User</th>
                  <th className="hidden px-4 py-3 md:table-cell sm:px-5">Email</th>
                  <th className="px-4 py-3 sm:px-5">Role</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2ff] dark:divide-[#2a2b4f]">
                {filtered.map((u, idx) => (
                  <tr key={u.user_id || u.id} className="hover:bg-[#FAFBFF]/80 dark:hover:bg-[#1a1c2e]/80">
                    <td className="w-12 px-2 py-3 text-center tabular-nums text-gray-600 dark:text-gray-400 sm:w-14 sm:px-3">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F1FF] text-xs font-bold text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
                          {initials(u.username)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-gray-900 dark:text-gray-100">{u.username}</p>
                          <p className="truncate text-xs text-gray-500 dark:text-gray-400 md:hidden">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-gray-700 dark:text-gray-300 md:table-cell sm:px-5">
                      <span className="break-all">{u.email}</span>
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${roleBadgeClass(u.role)}`}
                      >
                        {u.role || 'No role'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openView(u)}
                          className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-gray-600 transition hover:bg-[#E8F1FF] hover:text-[#0B4D99] dark:text-gray-400 dark:hover:bg-[#2a3f6f]/50 dark:hover:text-blue-300"
                          title="View details"
                        >
                          <Contact className="h-4 w-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-[#0B4D99] transition hover:bg-[#E8F1FF] dark:text-blue-300 dark:hover:bg-[#2a3f6f]/50"
                          title="Edit user"
                        >
                          <Pencil className="h-4 w-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          disabled={deletingId === u.user_id || isMasterAdminEmail(u.email)}
                          className="inline-flex items-center justify-center rounded-lg border border-transparent p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-950/40"
                          title={
                            isMasterAdminEmail(u.email)
                              ? 'masteradmin@petrolenz.com cannot be deleted'
                              : 'Delete user'
                          }
                        >
                          {deletingId === u.user_id ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                          ) : (
                            <Trash2 className="h-4 w-4" aria-hidden />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {viewUser ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-user-title"
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="view-user-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                User details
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
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Username</p>
                <p className="mt-1 font-medium text-gray-900 dark:text-gray-100">{viewUser.username}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Email</p>
                <p className="mt-1 break-all text-gray-900 dark:text-gray-100">{viewUser.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Role</p>
                <p className="mt-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${roleBadgeClass(viewUser.role)}`}
                  >
                    {viewUser.role || 'No role'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">User ID</p>
                <p className="mt-1 break-all font-mono text-xs text-gray-700 dark:text-gray-300">{viewUser.user_id}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Password</p>
                <p className="mt-1 text-gray-600 dark:text-gray-400">
                  Stored as a secure hash. Use Edit to set a new password.
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Modules & Administration
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {viewAccessKeys.length === 0 ? (
                    <span className="text-xs text-gray-500 dark:text-gray-400">No workspace access</span>
                  ) : (
                    [...MODULE_ACCESS_ITEMS, ...ADMIN_SIDEBAR_ITEMS]
                      .filter((item) => viewAccessKeys.includes(item.key))
                      .map((item) => (
                        <span
                          key={item.key}
                          className="inline-flex rounded-full bg-[#E8F1FF] px-2.5 py-0.5 text-xs font-medium text-[#0B4D99] ring-1 ring-[#DCEBFF] dark:bg-[#2a3f6f] dark:text-blue-200 dark:ring-blue-800/40"
                        >
                          {item.label}
                        </span>
                      ))
                  )}
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeView}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const u = viewUser;
                    closeView();
                    openEdit(u);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Pencil className="h-4 w-4" aria-hidden />
                  Edit user
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {editOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#DCEBFF] bg-white shadow-xl dark:border-[#2a2b4f] dark:bg-[#15162a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-user-title"
          >
            <div className="flex items-center justify-between border-b border-[#DCEBFF] px-5 py-4 dark:border-[#2a2b4f]">
              <h2 id="edit-user-title" className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">
                Edit user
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
            <form onSubmit={handleSave} className="space-y-4 px-5 py-5">
              {formError ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                  {formError}
                </p>
              ) : null}
              <div>
                <label htmlFor="um-username" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Username
                </label>
                <input
                  id="um-username"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="um-email" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Email
                </label>
                <input
                  id="um-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    const email = e.target.value;
                    setForm((f) => {
                      const next = { ...f, email };
                      if (isMasterAdminEmail(email)) {
                        next.role_id = String(MASTER_ROLE_ID);
                      } else if (Number(f.role_id) === MASTER_ROLE_ID) {
                        const fallback = rolesForUserAssignment(roles, email)[0];
                        next.role_id = fallback ? String(fallback.id) : '';
                      }
                      return next;
                    });
                  }}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="um-role" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Role
                </label>
                <select
                  id="um-role"
                  value={form.role_id}
                  onChange={(e) => setForm((f) => ({ ...f, role_id: e.target.value }))}
                  disabled={editIsMasterAdmin}
                  className="mt-1 w-full rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 disabled:opacity-70"
                >
                  {(editIsMasterAdmin ? roles : assignableRoles).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                {editIsMasterAdmin ? (
                  <p className="mt-1.5 text-xs text-violet-700 dark:text-violet-300">
                    Master role is reserved for masteradmin@petrolenz.com only.
                  </p>
                ) : null}
              </div>
              <AdminSidebarAccessPicker
                selectedKeys={form.admin_access}
                locked={editIsMasterAdmin}
                disabled={saving || accessLoading}
                onChange={(admin_access) => setForm((f) => ({ ...f, admin_access }))}
              />
              {accessLoading ? (
                <p className="text-xs text-gray-500 dark:text-gray-400">Loading sidebar access…</p>
              ) : null}
              <div>
                <label htmlFor="um-newpw" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  New password <span className="font-normal normal-case text-gray-400">(optional)</span>
                </label>
                <div className="relative mt-1">
                  <input
                    id="um-newpw"
                    type={showNewPw ? 'text' : 'password'}
                    value={form.newPassword}
                    onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
                    autoComplete="new-password"
                    placeholder="Leave blank to keep current"
                    className="w-full rounded-lg border border-[#DCEBFF] py-2 pl-3 pr-10 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label={showNewPw ? 'Hide password' : 'Show password'}
                  >
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="um-confpw" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                  Confirm new password
                </label>
                <div className="relative mt-1">
                  <input
                    id="um-confpw"
                    type={showConfirmPw ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-[#DCEBFF] py-2 pl-3 pr-10 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label={showConfirmPw ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093d7a] disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingUser)}
        title="Delete user?"
        message={
          pendingUser
            ? `Remove user "${pendingUser.username}" (${pendingUser.email})? They will no longer be able to sign in.`
            : ''
        }
        confirmLabel={deletingId ? 'Deleting…' : 'Delete'}
        loading={Boolean(deletingId)}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deletingId) setPendingUser(null);
        }}
      />
    </div>
  );
}
