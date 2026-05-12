import { NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '@/services/authService';
import {
  ClipboardCheck,
  FileCode,
  FileSearch,
  History,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Route,
  Server,
  Settings,
  Sliders,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  DASHBOARD_HUB,
  QA_QC_BASE,
  QA_QC_PROCESS,
  TGI_TBR_DASHBOARD,
  MAIN_PROFILE,
  MAIN_SETTINGS,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW, BRAND_TAGLINE } from '@/lib/brandCopy';

const navClass = ({ isActive }) =>
  `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-[#DCEBFF] text-[#0B4D99] dark:bg-[#4E8CFB] dark:text-white'
      : 'hover:bg-[#F2F6FF] dark:hover:bg-[#2a2b4f]'
  }`;

function SectionTitle({ children }) {
  return (
    <h2 className="mt-5 px-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
      {children}
    </h2>
  );
}

/**
 * `/dashboard` only — product shortcuts plus System / Administration / Audit (matches hub sidebar list).
 * Full QA/QC sidebar (disciplines, workspace, etc.) shows under `/dashboard/qa-qc/*`.
 */
export default function MasterHubSidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  const q = QA_QC_BASE;

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-[#c4d2f0] bg-gradient-to-b from-[#edf3ff] via-[#eaf0ff] to-[#e2ebff] text-gray-900 dark:border-gray-700 dark:from-[#23243a] dark:via-[#23243a] dark:to-[#1d1f32] dark:text-gray-200">
      <div className="border-b border-[#c4d2f0] px-4 py-4 dark:border-gray-700">
        <div className="relative overflow-hidden rounded-2xl border border-[#bfd4fb] bg-gradient-to-r from-[#f8fbff] via-[#edf4ff] to-[#e3efff] px-4 py-4 shadow-[0_6px_20px_rgba(11,77,153,0.14)] dark:border-[#3b4b76] dark:from-[#30395a] dark:via-[#2c3452] dark:to-[#28304b]">
          <div className="pointer-events-none absolute -right-4 -top-5 h-16 w-16 rounded-full bg-blue-200/40 blur-2xl dark:bg-blue-500/20" />
          <div className="relative leading-tight">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#5874aa] dark:text-blue-200/80">
              {BRAND_EYEBROW}
            </p>
            <p className="text-[1.35rem] font-black tracking-[0.06em] text-[#0B4D99] dark:text-blue-200">Dashboard</p>
            <p className="mt-1 text-[0.72rem] font-medium leading-snug text-[#4f6490] dark:text-blue-100/80">
              {BRAND_TAGLINE}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="pb-2" aria-label="Product shortcuts">
          <p className="mt-4 px-4 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Products
          </p>
          <div className="mt-1 space-y-1 px-4">
            <NavLink to={DASHBOARD_HUB} end className={navClass}>
              <Layers className="mr-2 h-4 w-4 shrink-0" />
              Product list
            </NavLink>
            <NavLink to={QA_QC_PROCESS} className={navClass}>
              <ClipboardCheck className="mr-2 h-4 w-4 shrink-0" />
              QA/QC
            </NavLink>
            <NavLink to={TGI_TBR_DASHBOARD} className={navClass}>
              <Route className="mr-2 h-4 w-4 shrink-0" />
              TGI/TBR
            </NavLink>
          </div>

          <p className="mt-5 px-4 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Account
          </p>
          <div className="mt-1 space-y-1 px-4">
            <NavLink to={MAIN_PROFILE} className={navClass}>
              <User className="mr-2 h-4 w-4 shrink-0" />
              Profile
            </NavLink>
            <NavLink to={MAIN_SETTINGS} className={navClass}>
              <Settings className="mr-2 h-4 w-4 shrink-0" />
              Settings
            </NavLink>
          </div>
        </nav>

        <nav aria-label="System and administration">
          <SectionTitle>System</SectionTitle>
          <div className="mt-1 space-y-1 px-4">
            <NavLink to={`${q}/system-status`} className={navClass}>
              <Server className="mr-2 h-4 w-4 shrink-0" />
              System Status
            </NavLink>
            <NavLink to={`${q}/env-settings`} className={navClass}>
              <Sliders className="mr-2 h-4 w-4 shrink-0" />
              Environment Config
            </NavLink>
          </div>

          <SectionTitle>Administration</SectionTitle>
          <div className="mt-1 space-y-1 px-4">
            <NavLink to={`${q}/users`} className={navClass}>
              <Users className="mr-2 h-4 w-4 shrink-0" />
              User Management
            </NavLink>
            <NavLink to={`${q}/roles`} className={navClass}>
              <KeyRound className="mr-2 h-4 w-4 shrink-0" />
              Role Management
            </NavLink>
            <NavLink to={`${q}/permissions`} className={navClass}>
              <Lock className="mr-2 h-4 w-4 shrink-0" />
              Access Control
            </NavLink>
            <NavLink to={`${q}/audit-reports`} className={navClass}>
              <FileSearch className="mr-2 h-4 w-4 shrink-0" />
              Audit Reports
            </NavLink>
            <NavLink to={`${q}/system-logs`} className={navClass}>
              <FileCode className="mr-2 h-4 w-4 shrink-0" />
              System Logs
            </NavLink>
            <NavLink to={`${q}/create-user`} className={navClass}>
              <UserPlus className="mr-2 h-4 w-4 shrink-0" />
              Create User
            </NavLink>
          </div>

          <SectionTitle>System</SectionTitle>
          <div className="mt-1 space-y-1 px-4">
            <NavLink to={`${q}/audit-log`} className={navClass}>
              <History className="mr-2 h-4 w-4 shrink-0" />
              Audit Log
            </NavLink>
          </div>
        </nav>
      </div>

      <div className="border-t border-[#c4d2f0] px-1 py-1 dark:border-gray-400">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-[#FFECEC] dark:hover:bg-[#661111]"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
