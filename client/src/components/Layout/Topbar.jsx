import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { Moon, Sun, UserCircle2 } from 'lucide-react';
import { getUserProfile } from '@/services/authService';
import { useSessionAuth } from '@/context/SessionAuthContext';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import { accountBasePath, isMainDashboardShell, isTbeTqWorkspace } from '@/lib/dashboardPaths';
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
    ? 'border-b border-[#d9dde2] bg-white shadow-sm'
    : 'border-b border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] shadow-sm dark:border-[#2a2b4f] dark:from-[#1c1e33] dark:via-[#1b1d31] dark:to-[#1a1a2e]';
  const accentLine = hubLightChrome
    ? 'from-transparent via-[#0c2340]/15 to-transparent'
    : 'from-transparent via-[#72a6ff] to-transparent opacity-70 dark:via-blue-400/70';
  const brandCard = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#f8fafc] px-3.5 py-2 shadow-sm'
    : 'border border-[#d4e4ff] bg-white/75 px-3.5 py-2 shadow-[0_4px_14px_rgba(78,140,251,0.14)] backdrop-blur dark:border-[#32406d] dark:bg-[#23243a]/85';
  const brandEyebrow = hubLightChrome
    ? 'text-[#5a6b7d]'
    : 'text-[#4f6fa3] dark:text-blue-200/80';
  const brandLine = hubLightChrome
    ? 'text-[#0c2340]'
    : 'text-[#163b73] dark:text-blue-100';
  const tzPill = hubLightChrome
    ? 'hidden border border-[#d9dde2] bg-white px-3 py-1 text-xs font-medium text-[#4a5563] shadow-sm md:block md:text-sm'
    : 'hidden rounded-full border border-[#cfe2ff] bg-white/80 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:border-[#314071] dark:bg-[#23243a] dark:text-gray-200 md:block md:text-sm';
  const themeToggle = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#eef1f5]'
    : 'border border-[#cfe2ff] bg-[#e8f0ff] transition dark:border-[#2a2b4f] dark:bg-gray-700';
  const themeKnob = hubLightChrome
    ? 'bg-white text-[#0c2340] shadow-md'
    : 'bg-white text-[#0B4D99] shadow-md transition-all duration-200 dark:bg-[#1a1a2e] dark:text-blue-300';
  const avatarBtn = hubLightChrome
    ? 'rounded-full bg-[#0c2340] text-white shadow-md ring-2 ring-[#d9dde2] transition hover:bg-[#14324d]'
    : 'rounded-full bg-gradient-to-br from-[#4E8CFB] to-[#306fe0] text-white shadow-md transition hover:opacity-95';
  const menuPanel = hubLightChrome
    ? 'border border-[#d9dde2] bg-white shadow-xl'
    : 'border border-[#DCEBFF] bg-[#F2F6FF] shadow-xl dark:border-[#2a2b4f] dark:bg-[#1e1f3b]';
  const menuItem = hubLightChrome
    ? 'text-[#0c2340] hover:bg-[#f1f4f8]'
    : 'text-[#1a1a1a] transition hover:bg-[#E6EFFF] dark:text-gray-100 dark:hover:bg-[#2a2b4f]';

  return (
    <header className={`relative flex items-center justify-between px-6 py-3.5 ${headerChrome}`}>
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accentLine}`} />
      <div className={`min-w-0 rounded-xl ${brandCard}`}>
        <p className={`text-[11px] font-bold uppercase tracking-[0.14em] ${brandEyebrow}`}>{BRAND_EYEBROW}</p>
        <p className={`truncate text-[11px] font-semibold tracking-[0.02em] ${brandLine}`}>
          {tbeTq ? `${BRAND_TAGLINE} · TBE & TQ` : BRAND_TAGLINE}
        </p>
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
