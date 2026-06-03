import { NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '@/services/authService';
import {
  FileCode,
  FileSearch,
  History,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Server,
  Settings,
  Sliders,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  DASHBOARD_HUB,
  MAIN_PROFILE,
  MAIN_SETTINGS,
  MAIN_SYSTEM_STATUS,
  MAIN_ENV_SETTINGS,
  MAIN_USERS,
  MAIN_ROLES,
  MAIN_PERMISSIONS,
  MAIN_AUDIT_REPORTS,
  MAIN_SYSTEM_LOGS,
  MAIN_CREATE_USER,
  MAIN_AUDIT_LOG,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW, BRAND_TAGLINE } from '@/lib/brandCopy';
import logo from '@/assets/logo.png';

const navClass = ({ isActive }) =>
  `flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-[#e8edf5] text-[#0c2340] shadow-sm ring-1 ring-[#d9dde2] dark:bg-zinc-800 dark:text-zinc-50 dark:ring-zinc-600'
      : 'text-[#4a5563] hover:bg-[#f0f3f7] hover:text-[#0c2340] dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
  }`;

function SectionTitle({ children }) {
  return (
    <h2 className="mt-5 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a8794] dark:text-zinc-500">
      {children}
    </h2>
  );
}

/**
 * `/dashboard` only — product entry is the Product list; QA/QC, TBE & TQ, and Cross-Document Intelligence open from that page.
 * Full QA/QC sidebar (disciplines, workspace, etc.) shows under `/dashboard/qa-qc/*`.
 */
export default function MasterHubSidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <aside id="app-sidebar" className="flex h-screen w-64 shrink-0 flex-col border-r border-[#d9dde2] bg-white text-[#0c2340] shadow-[2px_0_24px_rgba(12,35,64,0.04)] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:shadow-[2px_0_24px_rgba(0,0,0,0.35)]">
      <div className="border-b border-[#d9dde2] px-3 py-4 dark:border-zinc-800">
        <div className="flex items-center gap-3 rounded-xl border border-[#d9dde2] bg-[#f8fafc] px-3 py-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90">
          <img src={logo} alt="" className="h-11 w-11 shrink-0 object-contain" width={44} height={44} />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5a6b7d] dark:text-zinc-400">
              {BRAND_EYEBROW}
            </p>
            <p className="truncate text-[0.95rem] font-semibold tracking-wide text-[#0c2340] dark:text-zinc-50">Dashboard</p>
            <p className="mt-0.5 line-clamp-2 text-[0.65rem] font-medium leading-snug text-[#4a5563] dark:text-zinc-400">
              {BRAND_TAGLINE}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="pb-2" aria-label="Products">
          <p className="mt-4 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a8794] dark:text-zinc-500">
            Products
          </p>
          <div className="mt-1 space-y-1 px-3">
            <NavLink to={DASHBOARD_HUB} end className={navClass}>
              <Layers className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Product list
            </NavLink>
          </div>

          <p className="mt-5 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a8794] dark:text-zinc-500">Account</p>
          <div className="mt-1 space-y-1 px-3">
            <NavLink to={MAIN_PROFILE} className={navClass}>
              <User className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Profile
            </NavLink>
            <NavLink to={MAIN_SETTINGS} className={navClass}>
              <Settings className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Settings
            </NavLink>
          </div>
        </nav>

        <nav aria-label="System and administration">
          <SectionTitle>System</SectionTitle>
          <div className="mt-1 space-y-1 px-3">
            <NavLink to={MAIN_SYSTEM_STATUS} className={navClass}>
              <Server className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              System Status
            </NavLink>
            <NavLink to={MAIN_ENV_SETTINGS} className={navClass}>
              <Sliders className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Environment Config
            </NavLink>
          </div>

          <SectionTitle>Administration</SectionTitle>
          <div className="mt-1 space-y-1 px-3">
            <NavLink to={MAIN_USERS} className={navClass}>
              <Users className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              User Management
            </NavLink>
            <NavLink to={MAIN_ROLES} className={navClass}>
              <KeyRound className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Role Management
            </NavLink>
            <NavLink to={MAIN_PERMISSIONS} className={navClass}>
              <Lock className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Access Control
            </NavLink>
            <NavLink to={MAIN_AUDIT_REPORTS} className={navClass}>
              <FileSearch className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Audit Reports
            </NavLink>
            <NavLink to={MAIN_SYSTEM_LOGS} className={navClass}>
              <FileCode className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              System Logs
            </NavLink>
            <NavLink to={MAIN_CREATE_USER} className={navClass}>
              <UserPlus className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Create User
            </NavLink>
          </div>

          <SectionTitle>System</SectionTitle>
          <div className="mt-1 space-y-1 px-3">
            <NavLink to={MAIN_AUDIT_LOG} className={navClass}>
              <History className="mr-2 h-4 w-4 shrink-0 opacity-90" />
              Audit Log
            </NavLink>
          </div>
        </nav>
      </div>

      <div className="border-t border-[#d9dde2] px-1 py-1 dark:border-zinc-800">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
