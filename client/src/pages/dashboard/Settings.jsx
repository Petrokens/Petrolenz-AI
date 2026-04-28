import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Monitor,
  User,
  KeyRound,
  Bell,
  Cookie,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { logoutUser } from '@/services/authService';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';

const modes = [
  { id: 'light', label: 'Light', icon: Sun, description: 'Always use light theme' },
  { id: 'dark', label: 'Dark', icon: Moon, description: 'Always use dark theme' },
  {
    id: 'system',
    label: 'System',
    icon: Monitor,
    description: 'Match your device appearance',
  },
];

function SettingsSection({ title, description, children }) {
  return (
    <section className="rounded-xl border border-[#DCEBFF] dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm overflow-hidden mb-6">
      <div className="px-5 py-4 border-b border-[#DCEBFF] dark:border-gray-600 bg-[#FAFBFF] dark:bg-[#16172a]">
        <h2 className="text-base font-semibold text-[#0B4D99] dark:text-blue-400">{title}</h2>
        {description ? (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{description}</p>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const [themeMode, setThemeModeState] = useState(() => getThemeMode());
  const [previewDark, setPreviewDark] = useState(() => resolveIsDark());

  const refreshTheme = useCallback(() => {
    setThemeModeState(getThemeMode());
    setPreviewDark(resolveIsDark());
  }, []);

  useEffect(() => {
    const onChange = () => refreshTheme();
    window.addEventListener('petrolenz-theme-change', onChange);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => {
      if (getThemeMode() === 'system') refreshTheme();
    };
    mq.addEventListener('change', onSystem);
    return () => {
      window.removeEventListener('petrolenz-theme-change', onChange);
      mq.removeEventListener('change', onSystem);
    };
  }, [refreshTheme]);

  const selectMode = (mode) => {
    setThemeMode(mode);
    setThemeModeState(mode);
    setPreviewDark(resolveIsDark(mode));
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <div className="p-4 max-w-2xl">
      <h1 className="text-2xl font-bold text-[#0B4D99] dark:text-blue-400 mb-1">Settings</h1>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
        Appearance, account shortcuts, and session options for PetroLenz.
      </p>

      <SettingsSection
        title="Appearance"
        description="Choose how PetroLenz looks. This applies across the dashboard."
      >
        <div className="grid gap-2 sm:grid-cols-3">
          {modes.map(({ id, label, icon: Icon, description }) => {
            const active = themeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectMode(id)}
                className={`flex flex-col items-start rounded-lg border p-4 text-left transition ${
                  active
                    ? 'border-[#4E8CFB] bg-[#EEF4FF] dark:bg-[#1e2a4a] ring-1 ring-[#4E8CFB]'
                    : 'border-[#DCEBFF] dark:border-gray-600 hover:bg-[#F8FAFF] dark:hover:bg-gray-700/30'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-2 ${active ? 'text-[#0B4D99] dark:text-blue-400' : 'text-gray-500'}`}
                  aria-hidden
                />
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{label}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          Active look:{' '}
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {previewDark ? 'Dark' : 'Light'}
          </span>
          {themeMode === 'system' ? ' (follows system)' : ''}. You can also use the quick toggle in
          the top bar.
        </p>
      </SettingsSection>

      <SettingsSection
        title="Account"
        description="Manage your profile and sign-in."
      >
        <nav className="space-y-1" aria-label="Account links">
          <Link
            to="/dashboard/profile"
            className="flex items-center justify-between rounded-lg border border-transparent px-3 py-3 text-sm text-gray-900 dark:text-gray-100 hover:bg-[#F2F6FF] dark:hover:bg-gray-700/50 transition"
          >
            <span className="flex items-center gap-3">
              <User className="w-5 h-5 text-[#0B4D99] dark:text-blue-400 shrink-0" aria-hidden />
              Profile
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" aria-hidden />
          </Link>
          <Link
            to="/dashboard/forgot-password"
            className="flex items-center justify-between rounded-lg border border-transparent px-3 py-3 text-sm text-gray-900 dark:text-gray-100 hover:bg-[#F2F6FF] dark:hover:bg-gray-700/50 transition"
          >
            <span className="flex items-center gap-3">
              <KeyRound className="w-5 h-5 text-[#0B4D99] dark:text-blue-400 shrink-0" aria-hidden />
              Password help
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" aria-hidden />
          </Link>
        </nav>
      </SettingsSection>

      <SettingsSection
        title="Notifications"
        description="Email and in-app alerts (coming soon)."
      >
        <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
          <Bell className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" aria-hidden />
          <p>
            Notification preferences are not configurable in this version. They may be added in a
            future release.
          </p>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Session & data"
        description="How PetroLenz keeps you signed in."
      >
        <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
          <Cookie className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" aria-hidden />
          <p>
            The app uses a secure session cookie with your browser so you can stay signed in and
            refresh your access token. Signing out clears your session on this device.
          </p>
        </div>
      </SettingsSection>

      <div className="rounded-xl border border-red-200 dark:border-red-900/40 bg-red-50/80 dark:bg-red-950/20 p-5">
        <h2 className="text-sm font-semibold text-red-900 dark:text-red-300 mb-2">Sign out</h2>
        <p className="text-sm text-red-800/90 dark:text-red-200/90 mb-4">
          You will need to sign in again to use the dashboard on this device.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition"
        >
          <LogOut className="w-4 h-4" aria-hidden />
          Log out
        </button>
      </div>
    </div>
  );
}
