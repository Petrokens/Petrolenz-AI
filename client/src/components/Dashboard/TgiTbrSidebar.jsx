import { NavLink } from 'react-router-dom';
import { Home, Info, Route, Settings, User } from 'lucide-react';
import { DASHBOARD_HUB, TGI_TBR_BASE, TGI_TBR_DASHBOARD } from '@/lib/dashboardPaths';
import { BRAND_EYEBROW, BRAND_TAGLINE } from '@/lib/brandCopy';

const navClass = ({ isActive }) =>
  `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-[#DCEBFF] text-[#0B4D99] dark:bg-[#4E8CFB] dark:text-white'
      : 'hover:bg-[#F2F6FF] dark:hover:bg-[#2a2b4f]'
  }`;

export default function TgiTbrSidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-[#c4d2f0] bg-gradient-to-b from-[#edf3ff] via-[#eaf0ff] to-[#e2ebff] text-gray-900 dark:border-gray-700 dark:from-[#23243a] dark:via-[#23243a] dark:to-[#1d1f32] dark:text-gray-200">
      <div className="border-b border-[#c4d2f0] px-4 py-4 dark:border-gray-700">
        <div className="relative overflow-hidden rounded-2xl border border-[#bfd4fb] bg-gradient-to-r from-[#f8fbff] via-[#edf4ff] to-[#e3efff] px-4 py-4 shadow-[0_6px_20px_rgba(11,77,153,0.14)] dark:border-[#3b4b76] dark:from-[#30395a] dark:via-[#2c3452] dark:to-[#28304b]">
          <div className="pointer-events-none absolute -right-4 -top-5 h-16 w-16 rounded-full bg-blue-200/40 blur-2xl dark:bg-blue-500/20" />
          <div className="relative leading-tight">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#5874aa] dark:text-blue-200/80">
              {BRAND_EYEBROW}
            </p>
            <p className="text-[1.35rem] font-black tracking-[0.06em] text-[#0B4D99] dark:text-blue-200">
              TGI / TBR
            </p>
            <p className="mt-1 text-[0.72rem] font-medium leading-snug text-[#4f6490] dark:text-blue-100/80">
              {BRAND_TAGLINE}
            </p>
          </div>
        </div>
      </div>

      <nav className="mt-4 flex-1 space-y-1 border-b border-[#c4d2f0] px-4 pb-4 dark:border-gray-700" aria-label="TGI/TBR">
        <NavLink to={DASHBOARD_HUB} end className={navClass}>
          <Home className="mr-2 h-4 w-4 shrink-0" />
          Back to main page
        </NavLink>
        <NavLink to={TGI_TBR_DASHBOARD} className={navClass}>
          <Route className="mr-2 h-4 w-4 shrink-0" />
          Dashboard
        </NavLink>
        <NavLink to={`${TGI_TBR_BASE}/profile`} className={navClass}>
          <User className="mr-2 h-4 w-4 shrink-0" />
          Profile
        </NavLink>
        <NavLink to={`${TGI_TBR_BASE}/settings`} className={navClass}>
          <Settings className="mr-2 h-4 w-4 shrink-0" />
          Settings
        </NavLink>
        <NavLink to={`${TGI_TBR_BASE}/info`} className={navClass}>
          <Info className="mr-2 h-4 w-4 shrink-0" />
          Info
        </NavLink>
      </nav>
    </aside>
  );
}
