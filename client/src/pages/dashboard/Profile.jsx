import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import {
  Loader2,
  UserCircle,
  Mail,
  Shield,
  Copy,
  Check,
  Settings,
  KeyRound,
} from 'lucide-react';
import { getUserProfile } from '@/services/authService';

function initialsFromUsername(username) {
  if (!username || typeof username !== 'string') return '?';
  const parts = username.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return username.slice(0, 2).toUpperCase();
}

function ProfileField({ label, value, mono, children }) {
  return (
    <div className="py-3 border-b border-[#DCEBFF] dark:border-gray-600 last:border-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </dt>
      <dd
        className={`text-sm text-gray-900 dark:text-gray-100 break-all ${
          mono ? 'font-mono text-xs sm:text-sm' : ''
        }`}
      >
        {children ?? value ?? '—'}
      </dd>
    </div>
  );
}

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noSession, setNoSession] = useState(false);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      setNoSession(false);

      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          if (!cancelled) {
            setNoSession(true);
            setProfile(null);
          }
          return;
        }

        const decoded = jwtDecode(token);
        const userId = decoded.user_id;
        if (!userId) {
          if (!cancelled) setError('Your session does not include a user identifier.');
          return;
        }

        const data = await getUserProfile(userId);
        if (!cancelled) setProfile(data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e?.response?.data?.error ||
              e?.message ||
              'Could not load your profile. Try signing in again.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const avatar = useMemo(() => initialsFromUsername(profile?.username), [profile?.username]);

  const copyText = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="p-4 max-w-2xl">
      <h1 className="text-2xl font-bold text-[#0B4D99] dark:text-blue-400 mb-1">Profile</h1>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Account details from your PetroLenz user record.
      </p>

      {loading ? (
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <Loader2 className="w-5 h-5 animate-spin text-[#4E8CFB]" aria-hidden />
          <span>Loading profile…</span>
        </div>
      ) : null}

      {!loading && noSession ? (
        <div className="rounded-xl border border-[#DCEBFF] dark:border-gray-600 bg-white dark:bg-gray-800 p-6 shadow-sm">
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            You are not signed in, or your session has expired. Sign in to view your profile.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-[#4E8CFB] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition"
          >
            Go to sign in
          </Link>
        </div>
      ) : null}

      {!loading && error ? (
        <div
          className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-200"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      {!loading && profile ? (
        <div className="rounded-xl border border-[#DCEBFF] dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
          <div className="bg-[#F2F6FF] dark:bg-[#1e1f3b] px-6 py-5 border-b border-[#DCEBFF] dark:border-gray-600 flex flex-col sm:flex-row sm:items-center gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#4E8CFB] text-lg font-bold text-white shadow"
              aria-hidden
            >
              {avatar}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                <UserCircle className="w-5 h-5 shrink-0 text-[#0B4D99] dark:text-blue-400" />
                <span className="text-lg font-semibold truncate">{profile.username}</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5 flex items-center gap-1.5 truncate">
                <Mail className="w-4 h-4 shrink-0" aria-hidden />
                <span className="truncate">{profile.email}</span>
              </p>
            </div>
          </div>

          <dl className="px-6 py-2">
            <ProfileField label="Role">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#0B4D99] dark:text-blue-400 shrink-0" aria-hidden />
                {profile.role ?? '—'}
              </span>
            </ProfileField>
            <ProfileField label="User ID" mono>
              <div className="flex flex-wrap items-center gap-2">
                <span>{profile.user_id}</span>
                <button
                  type="button"
                  onClick={() => copyText(profile.user_id, 'uid')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#DCEBFF] dark:border-gray-600 bg-[#F2F6FF] dark:bg-gray-700 px-2 py-1 text-xs font-medium text-[#0B4D99] dark:text-blue-300 hover:bg-[#E6EFFF] dark:hover:bg-gray-600 transition"
                >
                  {copied === 'uid' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </ProfileField>
            {profile.id != null ? (
              <ProfileField label="Internal ID" mono value={String(profile.id)} />
            ) : null}
          </dl>

          <div className="px-6 py-4 bg-[#FAFBFF] dark:bg-[#16172a] border-t border-[#DCEBFF] dark:border-gray-600 flex flex-wrap gap-3">
            <Link
              to="/dashboard/settings"
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBFF] dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-[#0B4D99] dark:text-blue-300 hover:bg-[#F2F6FF] dark:hover:bg-gray-700 transition"
            >
              <Settings className="w-4 h-4" aria-hidden />
              Settings
            </Link>
            <Link
              to="/dashboard/forgot-password"
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBFF] dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-[#0B4D99] dark:text-blue-300 hover:bg-[#F2F6FF] dark:hover:bg-gray-700 transition"
            >
              <KeyRound className="w-4 h-4" aria-hidden />
              Password help
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
