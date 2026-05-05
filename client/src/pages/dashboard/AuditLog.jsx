import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Users, Clock3, AlertCircle } from 'lucide-react';
import { getActiveSessions } from '@/services/auditService';

function formatDate(dateValue) {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString();
}

export default function AuditLog() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState({ total_active: 0, users: [] });

  const loadData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    setError('');
    try {
      const response = await getActiveSessions();
      setData({
        total_active: response?.total_active || 0,
        users: Array.isArray(response?.users) ? response.users : [],
      });
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load active login users.');
    } finally {
      if (isManualRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeUsers = useMemo(() => data.users || [], [data.users]);

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0B4D99] dark:text-blue-400">Audit Log</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Active sessions currently logged into the system.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadData(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBFF] bg-white px-3 py-2 text-sm font-medium text-[#0B4D99] shadow-sm transition hover:bg-[#F2F6FF] disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-600 dark:bg-gray-800 dark:text-blue-300 dark:hover:bg-gray-700"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-gray-600 dark:bg-gray-800">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Active users</p>
          <div className="mt-2 flex items-center gap-2">
            <Users className="h-5 w-5 text-[#0B4D99] dark:text-blue-400" />
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{data.total_active}</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-gray-600 dark:bg-gray-800 sm:col-span-2">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Page purpose</p>
          <div className="mt-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Clock3 className="h-4 w-4 text-[#0B4D99] dark:text-blue-400" />
            Shows users with valid active session tokens.
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-6 text-sm text-gray-600 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
          Loading active sessions...
        </div>
      ) : null}

      {!loading && error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        </div>
      ) : null}

      {!loading && !error ? (
        <div className="overflow-hidden rounded-xl border border-[#DCEBFF] bg-white shadow-sm dark:border-gray-600 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E8F0FF] dark:divide-gray-700">
              <thead className="bg-[#F7FAFF] dark:bg-gray-900/40">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">User</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Last Login</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Session Expires</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8F0FF] dark:divide-gray-700">
                {activeUsers.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-sm text-gray-500 dark:text-gray-400" colSpan={6}>
                      No active users found.
                    </td>
                  </tr>
                ) : (
                  activeUsers.map((user) => (
                    <tr key={user.user_id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{user.username || 'Unknown'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{user.email || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{user.role || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{formatDate(user.last_login_at)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{formatDate(user.session_expires_at)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

