import { useEffect, useMemo, useState } from 'react';
import { Loader2, Save, Users } from 'lucide-react';
import {
  fetchUsers,
  fetchUserAdminAccess,
  updateUserAdminAccess,
} from '@/services/usersService';
import {
  ADMIN_SIDEBAR_ITEMS,
  ALL_ACCESS_KEYS,
  MODULE_ACCESS_ITEMS,
  isMasterAdminEmail,
} from '@/lib/adminSidebarAccess';

export default function UserWorkspaceAccessPanel({ onToast }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingAccess, setLoadingAccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const selectedUser = useMemo(
    () => users.find((user) => user.user_id === selectedUserId) || null,
    [users, selectedUserId]
  );
  const locked = isMasterAdminEmail(selectedUser?.email);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingUsers(true);
      setError(null);
      try {
        const list = await fetchUsers();
        if (cancelled) return;
        const next = Array.isArray(list) ? list : [];
        setUsers(next);
        if (next[0]?.user_id) setSelectedUserId(next[0].user_id);
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.error || err?.message || 'Failed to load users');
          setUsers([]);
        }
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setSelectedKeys([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingAccess(true);
      setError(null);
      try {
        const access = await fetchUserAdminAccess(selectedUserId);
        if (cancelled) return;
        if (access?.is_master || isMasterAdminEmail(access?.email)) {
          setSelectedKeys(ALL_ACCESS_KEYS);
        } else {
          setSelectedKeys(
            Array.isArray(access?.access_keys)
              ? access.access_keys
              : [
                  ...(Array.isArray(access?.module_access) ? access.module_access : []),
                  ...(Array.isArray(access?.admin_access) ? access.admin_access : []),
                ]
          );
        }
      } catch (err) {
        if (!cancelled) {
          setSelectedKeys([]);
          setError(err?.response?.data?.error || err?.message || 'Failed to load user access');
        }
      } finally {
        if (!cancelled) setLoadingAccess(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedUserId]);

  const toggle = (key) => {
    if (locked || saving) return;
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const setGroup = (keys, enabled) => {
    if (locked || saving) return;
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      for (const key of keys) {
        if (enabled) next.add(key);
        else next.delete(key);
      }
      return ALL_ACCESS_KEYS.filter((key) => next.has(key));
    });
  };

  const handleSave = async () => {
    if (!selectedUserId || locked) return;
    setSaving(true);
    setError(null);
    try {
      await updateUserAdminAccess(selectedUserId, { access_keys: selectedKeys });
      onToast?.(`Access saved for ${selectedUser?.username || selectedUser?.email || 'user'}.`);
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to save access';
      setError(msg);
      onToast?.(msg, true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
      <div className="border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0B4D99] dark:text-blue-300">
              <Users className="h-4 w-4" aria-hidden />
              User sidebar & module access
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Select a user, choose Product hub modules and Administration links, then save.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={!selectedUserId || locked || saving || loadingAccess}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B4D99] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#093d7a] disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save access
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </p>
        ) : null}

        <div>
          <label htmlFor="user-access-select" className="block text-xs font-medium uppercase tracking-wide text-gray-500">
            User
          </label>
          {loadingUsers ? (
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading users…
            </p>
          ) : (
            <select
              id="user-access-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="mt-1 w-full max-w-xl rounded-lg border border-[#DCEBFF] px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              {users.map((user) => (
                <option key={user.user_id} value={user.user_id}>
                  {user.username} — {user.email}
                  {user.role ? ` (${user.role})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        {locked ? (
          <p className="rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-800 dark:bg-violet-900/30 dark:text-violet-200">
            masteradmin@petrolenz.com always has every module and Administration link.
          </p>
        ) : null}

        {loadingAccess ? (
          <p className="inline-flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading access…
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Product hub modules</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Controls sidebar Modules and Product hub cards</p>
                </div>
                {!locked ? (
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      className="font-medium text-[#0B4D99] hover:underline dark:text-blue-300"
                      onClick={() => setGroup(MODULE_ACCESS_ITEMS.map((item) => item.key), true)}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      className="font-medium text-slate-500 hover:underline dark:text-slate-400"
                      onClick={() => setGroup(MODULE_ACCESS_ITEMS.map((item) => item.key), false)}
                    >
                      None
                    </button>
                  </div>
                ) : null}
              </div>
              <ul className="space-y-1.5">
                {MODULE_ACCESS_ITEMS.map((item) => (
                  <li key={item.key}>
                    <label className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-[#0B4D99] focus:ring-[#0B4D99]"
                        checked={locked || selectedKeys.includes(item.key)}
                        disabled={locked || saving}
                        onChange={() => toggle(item.key)}
                      />
                      <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Administration sidebar</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Controls Administration links in the hub sidebar</p>
                </div>
                {!locked ? (
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      className="font-medium text-[#0B4D99] hover:underline dark:text-blue-300"
                      onClick={() => setGroup(ADMIN_SIDEBAR_ITEMS.map((item) => item.key), true)}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      className="font-medium text-slate-500 hover:underline dark:text-slate-400"
                      onClick={() => setGroup(ADMIN_SIDEBAR_ITEMS.map((item) => item.key), false)}
                    >
                      None
                    </button>
                  </div>
                ) : null}
              </div>
              <ul className="space-y-1.5">
                {ADMIN_SIDEBAR_ITEMS.map((item) => (
                  <li key={item.key}>
                    <label className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-[#0B4D99] focus:ring-[#0B4D99]"
                        checked={locked || selectedKeys.includes(item.key)}
                        disabled={locked || saving}
                        onChange={() => toggle(item.key)}
                      />
                      <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
