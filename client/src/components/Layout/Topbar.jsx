import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { Bell, CheckCircle2, HelpCircle, Moon, Search, Sun, UserCircle2 } from 'lucide-react';
import SidebarMenuButton from '@/components/Layout/SidebarMenuButton';
import { getUserProfile } from '@/services/authService';
import { fetchCrossDocDashboard } from '@/services/processReportService';
import { useSessionAuth } from '@/context/SessionAuthContext';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import {
  accountBasePath,
  DASHBOARD_HUB,
  getMainShellPageTitle,
  isConstructabilityWorkspace,
  isDashboardHub,
  isEciWorkspace,
  isPciWorkspace,
  isPriWorkspace,
  isRevisionImpactWorkspace,
  isCrossDocWorkspace,
  isMainDashboardShell,
  isQaQcWorkspace,
  isTbeTqWorkspace,
  CONSTRUCTABILITY_DASHBOARD,
  ECI_DASHBOARD,
  ECI_WORKSPACE,
  PCI_DASHBOARD,
  PCI_WORKSPACE,
  PRI_DASHBOARD,
  PRI_WORKSPACE,
  REVISION_IMPACT_DASHBOARD,
  CROSS_DOC_DASHBOARD,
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
  const crossDoc = isCrossDocWorkspace(pathname);
  const constructability = isConstructabilityWorkspace(pathname);
  const revisionImpact = isRevisionImpactWorkspace(pathname);
  const eci = isEciWorkspace(pathname);
  const pci = isPciWorkspace(pathname);
  const pri = isPriWorkspace(pathname);
  const crossDocDashboard = crossDoc && (pathname === CROSS_DOC_DASHBOARD || pathname === `${CROSS_DOC_DASHBOARD}/`);
  const constructabilityDashboard =
    constructability &&
    (pathname === CONSTRUCTABILITY_DASHBOARD || pathname === `${CONSTRUCTABILITY_DASHBOARD}/`);
  const revisionImpactDashboard =
    revisionImpact &&
    (pathname === REVISION_IMPACT_DASHBOARD || pathname === `${REVISION_IMPACT_DASHBOARD}/`);
  const eciDashboard = eci && (pathname === ECI_DASHBOARD || pathname === `${ECI_DASHBOARD}/`);
  const eciWorkspace =
    eci && (pathname === ECI_WORKSPACE || pathname === `${ECI_WORKSPACE}/` || pathname.startsWith(`${ECI_WORKSPACE}/`));
  const pciDashboard = pci && (pathname === PCI_DASHBOARD || pathname === `${PCI_DASHBOARD}/`);
  const pciWorkspace =
    pci && (pathname === PCI_WORKSPACE || pathname === `${PCI_WORKSPACE}/` || pathname.startsWith(`${PCI_WORKSPACE}/`));
  const priDashboard = pri && (pathname === PRI_DASHBOARD || pathname === `${PRI_DASHBOARD}/`);
  const priWorkspace =
    pri && (pathname === PRI_WORKSPACE || pathname === `${PRI_WORKSPACE}/` || pathname.startsWith(`${PRI_WORKSPACE}/`));
  const productWorkspace = tbeTq || crossDoc || constructability || revisionImpact || eci || pci || pri;
  const qaQcShell = isQaQcWorkspace(pathname);
  const hubLightChrome = isMainDashboardShell(pathname);
  const { logout } = useSessionAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => resolveIsDark());
  const [user, setUser] = useState(null);
  const [crossDocHasScan, setCrossDocHasScan] = useState(false);
  const [crossDocSubtitle, setCrossDocSubtitle] = useState('');
  const [crossDocIssuesCount, setCrossDocIssuesCount] = useState(0);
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
    if (!crossDoc) {
      setCrossDocHasScan(false);
      setCrossDocSubtitle('');
      setCrossDocIssuesCount(0);
      return undefined;
    }
    let active = true;
    (async () => {
      try {
        const dash = await fetchCrossDocDashboard();
        if (!active) return;
        setCrossDocHasScan(Boolean(dash?.hasData));
        setCrossDocSubtitle(String(dash?.reportTitle || dash?.documentType || '').trim());
        setCrossDocIssuesCount(Number(dash?.kpis?.issuesDetected) || 0);
      } catch {
        if (active) {
          setCrossDocHasScan(false);
          setCrossDocSubtitle('');
          setCrossDocIssuesCount(0);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [crossDoc, pathname]);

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
    if (!productWorkspace) return undefined;
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        workspaceSearchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [productWorkspace]);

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
    ? 'border-b border-[#d9dde2] bg-white shadow-sm dark:border-dash-border dark:bg-dash-surface dark:shadow-[0_1px_0_0_rgba(255,255,255,0.04)]'
    : 'border-b border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] shadow-sm dark:border-dash-border dark:from-dash-surface dark:via-dash-surface dark:to-dash-bg';
  const accentLine = hubLightChrome
    ? 'from-transparent via-[#0c2340]/15 to-transparent dark:via-dash-accent/30'
    : 'from-transparent via-[#72a6ff] to-transparent opacity-70 dark:via-dash-accent/50';
  const brandCard = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#f8fafc] px-3.5 py-2 shadow-sm dark:border-dash-border dark:bg-dash-surface-elevated'
    : 'border border-[#d4e4ff] bg-white/75 px-3.5 py-2 shadow-[0_4px_14px_rgba(78,140,251,0.14)] backdrop-blur dark:border-dash-border dark:bg-dash-surface/90';
  const brandEyebrow = hubLightChrome
    ? 'text-[#5a6b7d] dark:text-dash-muted'
    : 'text-[#4f6fa3] dark:text-dash-muted';
  const brandLine = hubLightChrome
    ? 'text-[#0c2340] dark:text-dash-text'
    : 'text-[#163b73] dark:text-dash-text';
  const tzPill = hubLightChrome
    ? 'hidden border border-[#d9dde2] bg-white px-3 py-1 text-xs font-medium text-[#4a5563] shadow-sm md:block md:text-sm dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-muted'
    : 'hidden rounded-full border border-[#cfe2ff] bg-white/80 px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-muted md:block md:text-sm';
  const themeToggle = hubLightChrome
    ? 'border border-[#d9dde2] bg-[#eef1f5] dark:border-dash-border dark:bg-dash-surface-elevated'
    : 'border border-[#cfe2ff] bg-[#e8f0ff] transition dark:border-dash-border dark:bg-dash-surface-elevated';
  const themeKnob = hubLightChrome
    ? 'bg-white text-[#0c2340] shadow-md dark:bg-dash-bg dark:text-dash-accent'
    : 'bg-white text-[#0B4D99] shadow-md transition-all duration-200 dark:bg-dash-bg dark:text-dash-accent';
  const avatarBtn = hubLightChrome
    ? 'rounded-full bg-[#0c2340] text-white shadow-md ring-2 ring-[#d9dde2] transition hover:bg-[#14324d] dark:bg-dash-accent dark:ring-dash-border dark:hover:opacity-90'
    : 'rounded-full bg-gradient-to-br from-[#4E8CFB] to-[#306fe0] text-white shadow-md transition hover:opacity-95 dark:from-dash-accent dark:to-[#3d5ce6]';
  const menuPanel = hubLightChrome
    ? 'border border-[#d9dde2] bg-white shadow-xl dark:border-dash-border dark:bg-dash-surface'
    : 'border border-[#DCEBFF] bg-[#F2F6FF] shadow-xl dark:border-dash-border dark:bg-dash-surface';
  const menuItem = hubLightChrome
    ? 'text-[#0c2340] hover:bg-[#f1f4f8] dark:text-dash-text dark:hover:bg-dash-surface-elevated'
    : 'text-[#1a1a1a] transition hover:bg-[#E6EFFF] dark:text-dash-text dark:hover:bg-dash-surface-elevated';

  const tbeTqMenuPanel =
    'border border-neutral-200 bg-white shadow-xl dark:border-dash-border dark:bg-dash-surface';
  const tbeTqMenuItem =
    'text-neutral-800 transition hover:bg-neutral-100 dark:text-dash-text dark:hover:bg-dash-surface-elevated';

  const searchKbdHint =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl+K';

  const hubMenuPanel =
    'border border-[#d9dde2] bg-white shadow-xl dark:border-dash-border dark:bg-dash-surface';
  const hubMenuItem =
    'text-[#0c2340] transition hover:bg-[#f1f4f8] dark:text-dash-text dark:hover:bg-dash-surface-elevated';

  if (hubLightChrome) {
    const hubIndex = isDashboardHub(pathname);
    const shellPage = getMainShellPageTitle(pathname);
    const hubSubtitle = hubIndex
      ? 'Platform control center · 8 modules'
      : shellPage
        ? `Administration · ${shellPage}`
        : 'Platform administration';

    return (
      <header className="relative z-20 flex shrink-0 items-center gap-3 border-b border-[#e5eaf2] bg-white/95 px-4 py-3 backdrop-blur-sm sm:gap-4 sm:px-6 dark:border-dash-border dark:bg-dash-surface/95">
        <SidebarMenuButton variant="hub" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
          {hubIndex ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-dash-text sm:text-sm">
                  Engineering intelligence platform
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-dash-muted">{hubSubtitle}</p>
              </div>
              <span className="hidden text-[11px] text-[#7a8794] tabular-nums sm:inline dark:text-dash-muted">
                {timeDisplay}
              </span>
            </>
          ) : (
            <>
              <nav className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[13px] text-[#7a8794] dark:text-dash-muted">
                <Link
                  to={DASHBOARD_HUB}
                  className="font-medium text-[#0c2340] transition hover:text-[#14324d] dark:text-dash-text dark:hover:text-white"
                >
                  Product hub
                </Link>
                <span aria-hidden className="text-[#d9dde2] dark:text-dash-border">
                  /
                </span>
                <span className="truncate font-medium text-[#5a6b7d] dark:text-dash-muted">{shellPage ?? 'Page'}</span>
              </nav>
              <span className="hidden text-[11px] text-[#7a8794] tabular-nums sm:inline dark:text-dash-muted">
                {timeDisplay}
              </span>
            </>
          )}
        </div>

        {hubIndex ? (
          <div className="hidden flex-1 justify-center md:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              All systems operational
            </span>
          </div>
        ) : null}

        <div className="mx-auto hidden min-w-0 max-w-sm flex-1 lg:block">
          <label className="relative block">
            <span className="sr-only">Search platform</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a8794] dark:text-dash-muted"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Search modules…"
              className="w-full rounded-full border border-[#e5eaf2] bg-[#f8fafc] py-2 pl-9 pr-3 text-sm text-[#0c2340] outline-none transition placeholder:text-[#7a8794] focus:border-[#0c2340]/30 focus:bg-white focus:ring-2 focus:ring-[#0c2340]/10 dark:border-dash-border dark:bg-dash-bg dark:text-dash-text dark:placeholder:text-dash-muted dark:focus:border-dash-accent dark:focus:bg-dash-surface"
            />
          </label>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#f8fafc] dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-muted dark:hover:bg-dash-bg"
          >
            {darkMode ? <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          </button>
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#f8fafc] dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-muted dark:hover:bg-dash-bg"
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
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0c2340] text-white shadow-sm ring-2 ring-white transition hover:bg-[#14324d] dark:bg-dash-accent dark:ring-dash-bg"
            >
              <UserCircle2 size={18} />
            </button>
            {menuOpen && (
              <div className={`absolute right-0 z-50 mt-2 w-48 rounded-xl ${hubMenuPanel}`}>
                <button
                  type="button"
                  onClick={() => {
                    navigate(`${base}/profile`);
                    setMenuOpen(false);
                  }}
                  className={`w-full rounded-t-xl px-4 py-2 text-left text-sm ${hubMenuItem}`}
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate(`${base}/settings`);
                    setMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2 text-left text-sm ${hubMenuItem}`}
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

  if (productWorkspace) {
    const profileCrumb = /\/profile(\/|$)/.test(pathname);
    const workspaceHome = pri
      ? PRI_WORKSPACE
      : pci
      ? PCI_WORKSPACE
      : eci
      ? ECI_WORKSPACE
      : revisionImpact
        ? REVISION_IMPACT_DASHBOARD
        : constructability
          ? CONSTRUCTABILITY_DASHBOARD
          : crossDoc
            ? CROSS_DOC_DASHBOARD
            : TBE_TQ_DASHBOARD;
    const workspaceLabel = pri
      ? 'Project Risk Intelligence'
      : pci
      ? 'Project Controls Intelligence'
      : eci
      ? 'Engineering Copilot Intelligence'
      : revisionImpact
        ? 'Revision Impact Analyzer'
        : constructability
          ? 'Constructability Review'
          : crossDoc
            ? 'Cross-Document Intelligence'
            : 'TBE & TQ';
    const deskLabel = pri
      ? 'PRI risk desk'
      : pci
      ? 'PCI controls desk'
      : eci
      ? 'Engineering desk'
      : revisionImpact
        ? 'Revision impact desk'
        : constructability
          ? 'Constructability desk'
          : crossDoc
            ? 'Coordination desk'
            : 'TBE / TQ desk';
    return (
      <header className="relative z-20 flex shrink-0 items-center gap-3 border-b border-[#e5eaf2] bg-white/95 px-4 py-3 backdrop-blur-sm sm:gap-4 sm:px-6 dark:border-dash-border dark:bg-dash-surface/95">
        <SidebarMenuButton variant="tbeTq" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
          {pri ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Project Risk Intelligence
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {priWorkspace ? 'Risk workspace' : priDashboard ? 'Module dashboard' : 'Stored reports'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : pci ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Project Controls Intelligence
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {pciWorkspace ? 'Controls workspace' : pciDashboard ? 'Module dashboard' : 'Stored analyses'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : eci ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Engineering Copilot Intelligence
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {eciWorkspace ? 'Engineering workspace' : eciDashboard ? 'Module dashboard' : 'Stored sessions'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : revisionImpact ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Revision Impact Analyzer
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {revisionImpactDashboard ? 'Workspace' : 'Stored analyses'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : constructability ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Constructability Review
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {constructabilityDashboard ? 'Workspace' : 'Stored reviews'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : crossDoc ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#0c2340] dark:text-zinc-50 sm:text-sm">
                  Cross-Document Intelligence
                </p>
                <p className="truncate text-[11px] text-[#5a6b7d] dark:text-zinc-400">
                  {crossDocDashboard
                    ? crossDocHasScan
                      ? crossDocSubtitle || 'Dashboard'
                      : 'No scan — upload to begin'
                    : crossDocHasScan
                      ? crossDocSubtitle || 'Reports'
                      : 'Reports'}
                </p>
              </div>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          ) : (
            <>
              <nav className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[13px] text-neutral-500 dark:text-zinc-500">
                <Link
                  to={workspaceHome}
                  className="font-medium text-neutral-800 transition hover:text-neutral-950 dark:text-zinc-200 dark:hover:text-white"
                >
                  {workspaceLabel}
                </Link>
                <span aria-hidden className="text-neutral-300 dark:text-zinc-600">
                  /
                </span>
                <span className="truncate font-medium text-neutral-600 dark:text-zinc-400">
                  {profileCrumb ? 'Account' : deskLabel}
                </span>
              </nav>
              <span className="hidden text-[11px] text-neutral-400 tabular-nums sm:inline dark:text-zinc-600">
                {timeDisplay}
              </span>
            </>
          )}
        </div>

        {crossDocDashboard && crossDocHasScan ? (
          <div className="hidden flex-1 justify-center md:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              Documents Uploaded
            </span>
          </div>
        ) : null}

        <div
          className={`mx-auto hidden min-w-0 max-w-md flex-1 md:block ${crossDoc || constructability || revisionImpact || eci || pci || pri ? 'lg:hidden' : ''}`}
        >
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
          {eci || pci || pri ? (
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Help"
              title="Help"
            >
              <HelpCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          ) : null}
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {crossDoc && crossDocIssuesCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {crossDocIssuesCount > 99 ? '99+' : crossDocIssuesCount}
              </span>
            ) : null}
          </button>
          {!crossDoc && !constructability && !revisionImpact && !eci && !pci && !pri && !tbeTq ? (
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
          ) : null}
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

        {!qaQcShell ? (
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
        ) : null}
      </div>
    </header>
  );
}
