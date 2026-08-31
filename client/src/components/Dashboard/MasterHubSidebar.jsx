import { useCallback, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  FileCode,
  FileDiff,
  FileSearch,
  Gauge,
  GitCompareArrows,
  HardHat,
  History,
  Info,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  Route,
  Server,
  Settings,
  ShieldAlert,
  Sliders,
  Sun,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { logoutUser } from '@/services/authService';
import {
  CONSTRUCTABILITY_DASHBOARD,
  CROSS_DOC_DASHBOARD,
  DASHBOARD_HUB,
  MAIN_AUDIT_LOG,
  MAIN_AUDIT_REPORTS,
  MAIN_CREATE_USER,
  MAIN_ENV_SETTINGS,
  MAIN_INFO,
  MAIN_PERMISSIONS,
  MAIN_PROFILE,
  MAIN_ROLES,
  MAIN_SETTINGS,
  MAIN_SYSTEM_LOGS,
  MAIN_SYSTEM_STATUS,
  MAIN_USERS,
  QA_QC_PROCESS,
  REVISION_IMPACT_DASHBOARD,
  ECI_DASHBOARD,
  PCI_DASHBOARD,
  PRI_DASHBOARD,
  TBE_TQ_DASHBOARD,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW } from '@/lib/brandCopy';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import brandMark from '@/assets/petrolenz-favicon.png';

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-[#0c2340] text-white shadow-sm dark:bg-dash-accent dark:text-white'
      : 'text-[#4a5563] hover:bg-[#eef2f7] hover:text-[#0c2340] dark:text-dash-muted dark:hover:bg-dash-surface-elevated dark:hover:text-dash-text'
  }`;

const moduleNavClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2 text-[12px] font-medium transition-colors ${
    isActive
      ? 'bg-[#e8edf5] text-[#0c2340] ring-1 ring-[#d9dde2] dark:bg-dash-accent-muted dark:text-dash-text dark:ring-dash-accent/40'
      : 'text-[#4a5563] hover:bg-[#f0f3f7] hover:text-[#0c2340] dark:text-dash-muted dark:hover:bg-dash-surface-elevated dark:hover:text-dash-text'
  }`;

const MODULE_LINKS = [
  { to: QA_QC_PROCESS, label: 'QA / QC', icon: ClipboardCheck },
  { to: TBE_TQ_DASHBOARD, label: 'TBE & TQ', icon: Route },
  { to: CROSS_DOC_DASHBOARD, label: 'Cross-Document', icon: GitCompareArrows },
  { to: CONSTRUCTABILITY_DASHBOARD, label: 'Constructability', icon: HardHat },
  { to: REVISION_IMPACT_DASHBOARD, label: 'Revision impact', icon: FileDiff },
  { to: ECI_DASHBOARD, label: 'ECI Copilot', icon: MessageSquare },
  { to: PCI_DASHBOARD, label: 'PCI Controls', icon: Gauge },
  { to: PRI_DASHBOARD, label: 'PRI Risk Intel', icon: ShieldAlert },
];

function SectionLabel({ children }) {
  return (
    <p className="mb-2 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8794] first:mt-0 dark:text-dash-muted">
      {children}
    </p>
  );
}

export default function MasterHubSidebar() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => resolveIsDark());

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

  const toggleTheme = () => {
    const next = darkMode ? 'light' : 'dark';
    setThemeMode(next);
    setDarkMode(resolveIsDark(next));
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <aside
      id="app-sidebar"
      className="flex h-screen w-[15.5rem] shrink-0 flex-col border-r border-[#e5eaf2] bg-white dark:border-dash-border dark:bg-dash-surface dark:text-dash-text"
    >
      <div className="border-b border-[#e5eaf2] px-4 py-4 dark:border-dash-border">
        <div className="flex items-center gap-3">
          <img
            src={brandMark}
            alt="Petrolenz"
            className="h-9 w-9 shrink-0 rounded-xl border border-[#d9dde2] bg-white object-contain dark:border-dash-border dark:bg-dash-surface-elevated"
            width={36}
            height={36}
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8794] dark:text-dash-muted">
              {BRAND_EYEBROW}
            </p>
            <p className="truncate text-[13px] font-semibold text-[#0c2340] dark:text-dash-text">Platform hub</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Platform">
          <SectionLabel>Platform</SectionLabel>
          <NavLink to={DASHBOARD_HUB} end className={navClass}>
            <LayoutDashboard className="h-[18px] w-[18px] shrink-0 opacity-90" />
            Product hub
          </NavLink>
          <NavLink to={MAIN_INFO} className={navClass}>
            <Info className="h-[18px] w-[18px] shrink-0 opacity-90" />
            About
          </NavLink>
        </nav>

        <nav aria-label="Engineering modules">
          <SectionLabel>Modules</SectionLabel>
          {MODULE_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={moduleNavClass}>
              <Icon className="h-[17px] w-[17px] shrink-0 opacity-90" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <nav aria-label="Account">
          <SectionLabel>Account</SectionLabel>
          <NavLink to={MAIN_PROFILE} className={moduleNavClass}>
            <User className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Profile
          </NavLink>
          <NavLink to={MAIN_SETTINGS} className={moduleNavClass}>
            <Settings className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Settings
          </NavLink>
        </nav>

        <nav aria-label="System and administration">
          <SectionLabel>System</SectionLabel>
          <NavLink to={MAIN_SYSTEM_STATUS} className={moduleNavClass}>
            <Server className="h-[17px] w-[17px] shrink-0 opacity-90" />
            System status
          </NavLink>
          <NavLink to={MAIN_ENV_SETTINGS} className={moduleNavClass}>
            <Sliders className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Environment config
          </NavLink>

          <SectionLabel>Administration</SectionLabel>
          <NavLink to={MAIN_USERS} className={moduleNavClass}>
            <Users className="h-[17px] w-[17px] shrink-0 opacity-90" />
            User management
          </NavLink>
          <NavLink to={MAIN_ROLES} className={moduleNavClass}>
            <KeyRound className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Role management
          </NavLink>
          <NavLink to={MAIN_PERMISSIONS} className={moduleNavClass}>
            <Lock className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Access control
          </NavLink>
          <NavLink to={MAIN_AUDIT_REPORTS} className={moduleNavClass}>
            <FileSearch className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Audit reports
          </NavLink>
          <NavLink to={MAIN_SYSTEM_LOGS} className={moduleNavClass}>
            <FileCode className="h-[17px] w-[17px] shrink-0 opacity-90" />
            System logs
          </NavLink>
          <NavLink to={MAIN_CREATE_USER} className={moduleNavClass}>
            <UserPlus className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Create user
          </NavLink>
          <NavLink to={MAIN_AUDIT_LOG} className={moduleNavClass}>
            <History className="h-[17px] w-[17px] shrink-0 opacity-90" />
            Audit log
          </NavLink>
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#e5eaf2] p-3 dark:border-dash-border">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e5eaf2] bg-[#f8fafc] px-2.5 py-2 dark:border-dash-border dark:bg-dash-surface-elevated">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#0c2340] dark:text-dash-text">Platform instance</p>
            <p className="truncate text-[10px] text-[#7a8794] dark:text-dash-muted">8 active modules</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#eef2f7] dark:border-dash-border dark:bg-dash-bg dark:text-dash-muted dark:hover:bg-dash-surface"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-[17px] w-[17px] shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );
}
