import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { Bell, Moon, Search, Sun, UserCircle2 } from 'lucide-react';
import SidebarMenuButton from '@/components/Layout/SidebarMenuButton';
import { getUserProfile } from '@/services/authService';
import { useSessionAuth } from '@/context/SessionAuthContext';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import {
  accountBasePath,
  isMainDashboardShell,
  isTbeTqWorkspace,
  TBE_TQ_DASHBOARD,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW, BRAND_TAGLINE } from '@/lib/brandCopy';

function formatTimezoneDisplay(date = new Date()) {
  const time = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const tz =
    Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
      .formatToParts(date)
      .find((part) => part.type === 'timeZoneName')?.value ?? '';

  return tz ? `${tz} · ${time}` : time;
}

export default function Topbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const base = accountBasePath(pathname);
  const tbeTq = isTbeTqWorkspace(pathname);
  const hubLightChrome = isMainDashboardShell(pathname);
  const { logout } = useSessionAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => resolveIsDark());
  const [user, setUser] = useState(null);
  const [timeDisplay, setTimeDisplay] = useState(() => formatTimezoneDisplay());
  const menuRef = useRef(null);
  const workspaceSearchRef = useRef(null);

  const syncDarkLabel = useCallback(() => {
    setDarkMode(resolveIsDark());
  }, []);

  useEffect(() => {
    syncDarkLabel();
    const onTheme = () => syncDarkLabel();
    window.addEventListener('petrolenz-theme-change', onTheme);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => {
      if (getThemeMode() === 'system') syncDarkLabel();
    };
    mq.addEventListener('change', onSystem);

    return () => {
      window.removeEventListener('petrolenz-theme-change', onTheme);
      mq.removeEventListener('change', onSystem);
    };
  }, [syncDarkLabel]);



  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        const decoded = jwtDecode(token);
        const userId = decoded.user_id;
        if (!userId) return;

        const userData = await getUserProfile(userId);
        setUser(userData);
      } catch (err) {
        console.error('Failed to decode token or fetch user profile:', err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const tick = () => setTimeDisplay(formatTimezoneDisplay());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!tbeTq) return undefined;
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        workspaceSearchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tbeTq]);

  const toggleTheme = () => {
    const next = darkMode ? 'light' : 'dark';
    setThemeMode(next);
    setDarkMode(resolveIsDark(next));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const headerChrome = hubLightChrome
    ? 'border-b border-[#d9dde2] bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-[0_1px_0_0_rgba(255,255,255,0.04)]'
    : 'border-b border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] shadow-sm dark:border-[#2a2b4f] dark:from-[#1c1e33] dark:via-[#1b1d31] dark:to-[#1a1a2e]';
  const accentLine = hubLightChrome
    ? 'from-transparent via-[#0c2340]/15 to-transparent dark:via-zinc-500/20'
    : 'from-transparent via-[#72a6ff] to-transparent opacity-70 dark:via-blue-400/70';
  const brandCard = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#f8fafc] px-3.5 py-2 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90'
    : 'border border-[#d4e4ff] bg-white/75 px-3.5 py-2 shadow-[0_4px_14px_rgba(78,140,251,0.14)] backdrop-blur dark:border-[#32406d] dark:bg-[#23243a]/85';
  const brandEyebrow = hubLightChrome
    ? 'text-[#5a6b7d] dark:text-zinc-400'
    : 'text-[#4f6fa3] dark:text-blue-200/80';
  const brandLine = hubLightChrome
    ? 'text-[#0c2340] dark:text-zinc-100'
    : 'text-[#163b73] dark:text-blue-100';
  const tzPill = hubLightChrome
    ? 'hidden border border-[#d9dde2] bg-white px-3 py-1 text-xs font-medium text-[#4a5563] shadow-sm md:block md:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
    : 'hidden rounded-full border border-[#cfe2ff] bg-white/80 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:border-[#314071] dark:bg-[#23243a] dark:text-gray-200 md:block md:text-sm';
  const themeToggle = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#eef1f5] dark:border-zinc-700 dark:bg-zinc-800'
    : 'border border-[#cfe2ff] bg-[#e8f0ff] transition dark:border-[#2a2b4f] dark:bg-gray-700';
  const themeKnob = hubLightChrome
    ? 'bg-white text-[#0c2340] shadow-md dark:bg-zinc-950 dark:text-amber-200'
    : 'bg-white text-[#0B4D99] shadow-md transition-all duration-200 dark:bg-[#1a1a2e] dark:text-blue-300';
  const avatarBtn = hubLightChrome
    ? 'rounded-full bg-[#0c2340] text-white shadow-md ring-2 ring-[#d9dde2] transition hover:bg-[#14324d] dark:ring-zinc-700'
    : 'rounded-full bg-gradient-to-br from-[#4E8CFB] to-[#306fe0] text-white shadow-md transition hover:opacity-95';
  const menuPanel = hubLightChrome
    ? 'border border-[#d9dde2] bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950'
    : 'border border-[#DCEBFF] bg-[#F2F6FF] shadow-xl dark:border-[#2a2b4f] dark:bg-[#1e1f3b]';
  const menuItem = hubLightChrome
    ? 'text-[#0c2340] hover:bg-[#f1f4f8] dark:text-zinc-100 dark:hover:bg-zinc-800'
    : 'text-[#1a1a1a] transition hover:bg-[#E6EFFF] dark:text-gray-100 dark:hover:bg-[#2a2b4f]';

  const tbeTqMenuPanel =
    'border border-neutral-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900';
  const tbeTqMenuItem =
    'text-neutral-800 transition hover:bg-neutral-100 dark:text-zinc-100 dark:hover:bg-zinc-800';

  const searchKbdHint =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl+K';

  if (tbeTq) {
    const profileCrumb = /\/profile(\/|$)/.test(pathname);
    return (
      <header className="relative z-20 flex shrink-0 items-center gap-3 border-b border-neutral-200/90 bg-white/95 px-4 py-3 backdrop-blur-sm sm:gap-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-950/95">
        <SidebarMenuButton variant="tbeTq" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
          <nav className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[13px] text-neutral-500 dark:text-zinc-500">
            <Link
              to={TBE_TQ_DASHBOARD}
              className="font-medium text-neutral-800 transition hover:text-neutral-950 dark:text-zinc-200 dark:hover:text-white"
            >
              TBE &amp; TQ
            </Link>
            <span aria-hidden className="text-neutral-300 dark:text-zinc-600">
              /
            </span>
            <span className="truncate font-medium text-neutral-600 dark:text-zinc-400">
              {profileCrumb ? 'Account' : 'TBE / TQ desk'}
            </span>
          </nav>
          <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
            {timeDisplay}
          </span>
        </div>

        <div className="mx-auto hidden min-w-0 max-w-md flex-1 md:block">
          <label className="relative block">
            <span className="sr-only">Search workspace</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 dark:text-zinc-500"
              aria-hidden
            />
            <input
              ref={workspaceSearchRef}
              type="search"
              placeholder="Search workspace…"
              className="w-full rounded-full border border-neutral-200 bg-neutral-100/80 py-2 pl-9 pr-16 text-sm text-neutral-900 outline-none ring-violet-500/0 transition placeholder:text-neutral-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-500/20 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-violet-500 dark:focus:bg-zinc-900"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-500 shadow-sm sm:inline dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {searchKbdHint}
            </kbd>
          </label>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none md:flex-1">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open user menu"
              title={user ? user.username : 'User menu'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm ring-2 ring-white transition hover:bg-neutral-800 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-950 dark:hover:bg-zinc-200"
            >
              <UserCircle2 size={18} />
            </button>

            {menuOpen && (
              <div className={`absolute right-0 z-50 mt-2 w-48 rounded-xl ${tbeTqMenuPanel}`}>
                <button
                  type="button"
                  onClick={() => {
                    navigate(`${base}/profile`);
                    setMenuOpen(false);
                  }}
                  className={`w-full rounded-t-xl px-4 py-2 text-left text-sm ${tbeTqMenuItem}`}
                >
                  Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate(`${base}/settings`);
                    setMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 text-left text-sm ${tbeTqMenuItem}`}
                >
                  Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-b-xl px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`relative flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 ${headerChrome}`}>
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accentLine}`} />
      <SidebarMenuButton variant={hubLightChrome ? 'hub' : 'default'} />
      <div className={`min-w-0 flex-1 rounded-xl ${brandCard}`}>
        <p className={`text-[11px] font-bold uppercase tracking-[0.14em] ${brandEyebrow}`}>{BRAND_EYEBROW}</p>
        <p className={`truncate text-[11px] font-semibold tracking-[0.02em] ${brandLine}`}>{BRAND_TAGLINE}</p>
      </div>

      <div className="flex items-center space-x-4">
        <div className={tzPill}>Timezone: {timeDisplay}</div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`relative inline-flex h-8 w-16 items-center rounded-full transition ${themeToggle}`}
        >
          <span
            className={`absolute top-0.5 flex h-6 w-6 items-center justify-center rounded-full ${themeKnob} ${
              darkMode ? 'left-8' : 'left-1'
            }`}
          >
            {darkMode ? <Moon size={13} /> : <Sun size={13} />}
          </span>
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open user menu"
            title={user ? user.username : 'User menu'}
            className={`flex h-9 w-9 items-center justify-center ${avatarBtn}`}
          >
            <UserCircle2 size={18} />
          </button>

          {menuOpen && (
            <div className={`absolute right-0 z-50 mt-2 w-48 rounded-xl ${menuPanel}`}>
              <button
                type="button"
                onClick={() => {
                  navigate(`${base}/profile`);
                  setMenuOpen(false);
                }}
                className={`w-full px-4 py-2 text-left transition ${menuItem}`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate(`${base}/settings`);
                  setMenuOpen(false);
                }}
                className={`w-full px-4 py-2 text-left transition ${menuItem}`}
              >
                Settings
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
