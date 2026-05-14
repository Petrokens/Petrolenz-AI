import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/Dashboard/Sidebar';
import TgiTbrSidebar from '@/components/Dashboard/TgiTbrSidebar';
import MasterHubSidebar from '@/components/Dashboard/MasterHubSidebar';
import Topbar from '@/components/Layout/Topbar';
import DashboardFooter from '@/components/Layout/DashboardFooter';
import { Outlet } from 'react-router-dom';
import { useDashboardTheme } from '@/lib/useDashboardTheme';
import { isMainDashboardShell, isTbeTqWorkspace } from '@/lib/dashboardPaths';

export default function DashboardLayout() {
  useDashboardTheme();
  const { pathname } = useLocation();
  let sidebar;
  if (isMainDashboardShell(pathname)) {
    sidebar = <MasterHubSidebar />;
  } else if (isTbeTqWorkspace(pathname)) {
    sidebar = <TgiTbrSidebar />;
  } else {
    sidebar = <Sidebar />;
  }

  const lightHubShell = isMainDashboardShell(pathname);

  return (
    <div
      className={
        lightHubShell
          ? 'flex h-screen overflow-hidden bg-[#eef1f5] text-[#0c2340]'
          : 'flex h-screen overflow-hidden bg-[#F2F6FF] dark:bg-[#0f0f1b] text-gray-900 dark:text-white'
      }
    >
      {sidebar}

      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="min-h-0 flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
        <DashboardFooter />
      </div>
    </div>
  );
}
