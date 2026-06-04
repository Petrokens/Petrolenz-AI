import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/Dashboard/Sidebar';
import TgiTbrSidebar from '@/components/Dashboard/TgiTbrSidebar';
import CrossDocSidebar from '@/components/Dashboard/CrossDocSidebar';
import ConstructabilitySidebar from '@/components/Dashboard/ConstructabilitySidebar';
import TbeTqRightRail from '@/components/Dashboard/TbeTqRightRail';
import CrossDocRightRail from '@/components/Dashboard/CrossDocRightRail';
import ConstructabilityRightRail from '@/components/Dashboard/ConstructabilityRightRail';
import MasterHubSidebar from '@/components/Dashboard/MasterHubSidebar';
import Topbar from '@/components/Layout/Topbar';
import SidebarDrawer from '@/components/Layout/SidebarDrawer';
import DashboardFooter from '@/components/Layout/DashboardFooter';
import { Outlet } from 'react-router-dom';
import { useDashboardTheme } from '@/lib/useDashboardTheme';
import {
  isConstructabilityWorkspace,
  isCrossDocWorkspace,
  isMainDashboardShell,
  isTbeTqWorkspace,
  CONSTRUCTABILITY_DASHBOARD,
  CROSS_DOC_REPORTS,
  CROSS_DOC_UPLOAD,
  TBE_TQ_REPORTS,
} from '@/lib/dashboardPaths';
import { SidebarDrawerProvider } from '@/context/SidebarDrawerContext';
import { TbeTqShellProvider } from '@/context/TbeTqShellContext';

export default function DashboardLayout() {
  useDashboardTheme();
  const { pathname } = useLocation();
  const tbeTqShell = isTbeTqWorkspace(pathname);
  const crossDocShell = isCrossDocWorkspace(pathname);
  const constructabilityShell = isConstructabilityWorkspace(pathname);
  let sidebar;
  if (isMainDashboardShell(pathname)) {
    sidebar = <MasterHubSidebar />;
  } else if (constructabilityShell) {
    sidebar = <ConstructabilitySidebar />;
  } else if (crossDocShell) {
    sidebar = <CrossDocSidebar />;
  } else if (tbeTqShell) {
    sidebar = <TgiTbrSidebar />;
  } else {
    sidebar = <Sidebar />;
  }

  const lightHubShell = isMainDashboardShell(pathname);
  const showTbeTqRightRail = tbeTqShell && pathname !== TBE_TQ_REPORTS;
  const showCrossDocRightRail = crossDocShell && pathname === CROSS_DOC_UPLOAD;
  const showConstructabilityRightRail =
    constructabilityShell &&
    (pathname === CONSTRUCTABILITY_DASHBOARD || pathname === `${CONSTRUCTABILITY_DASHBOARD}/`);
  const showTbeTqLogRail = showTbeTqRightRail;

  if (tbeTqShell || crossDocShell || constructabilityShell) {
    return (
      <TbeTqShellProvider>
        <SidebarDrawerProvider>
        <div className="flex h-screen overflow-hidden bg-[#f8f9fa] text-[#0c2340] dark:bg-zinc-950 dark:text-zinc-100">
          <SidebarDrawer widthClass="w-[15.5rem]">{sidebar}</SidebarDrawer>
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <Topbar />
            <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
              <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-[#f8f9fa] px-4 py-5 sm:px-6 sm:py-6 dark:bg-zinc-950">
                <Outlet />
              </main>
              {showCrossDocRightRail ? <CrossDocRightRail /> : null}
              {showConstructabilityRightRail ? <ConstructabilityRightRail /> : null}
              {showTbeTqLogRail ? <TbeTqRightRail /> : null}
            </div>
            <DashboardFooter />
          </div>
        </div>
        </SidebarDrawerProvider>
      </TbeTqShellProvider>
    );
  }

  return (
    <SidebarDrawerProvider>
      <div
        className={
          lightHubShell
            ? 'flex h-screen overflow-hidden bg-[#eef1f5] text-[#0c2340] dark:bg-[#0c0e14] dark:text-zinc-100'
            : 'flex h-screen overflow-hidden bg-[#F2F6FF] dark:bg-[#0f0f1b] text-gray-900 dark:text-white'
        }
      >
        <SidebarDrawer>{sidebar}</SidebarDrawer>

        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar />
          <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-6">
            <Outlet />
          </main>
          <DashboardFooter />
        </div>
      </div>
    </SidebarDrawerProvider>
  );
}
