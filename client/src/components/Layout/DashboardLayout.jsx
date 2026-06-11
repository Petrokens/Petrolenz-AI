import { useLocation } from 'react-router-dom';
import Sidebar from '@/components/Dashboard/Sidebar';
import TgiTbrSidebar from '@/components/Dashboard/TgiTbrSidebar';
import CrossDocSidebar from '@/components/Dashboard/CrossDocSidebar';
import ConstructabilitySidebar from '@/components/Dashboard/ConstructabilitySidebar';
import RevisionImpactSidebar from '@/components/Dashboard/RevisionImpactSidebar';
import EciSidebar from '@/components/Dashboard/EciSidebar';
import PciSidebar from '@/components/Dashboard/PciSidebar';
import PriSidebar from '@/components/Dashboard/PriSidebar';
import TbeTqRightRail from '@/components/Dashboard/TbeTqRightRail';
import MasterHubSidebar from '@/components/Dashboard/MasterHubSidebar';
import Topbar from '@/components/Layout/Topbar';
import SidebarDrawer from '@/components/Layout/SidebarDrawer';
import DashboardFooter from '@/components/Layout/DashboardFooter';
import { Outlet } from 'react-router-dom';
import { useDashboardTheme } from '@/lib/useDashboardTheme';
import {
  isConstructabilityWorkspace,
  isEciCopilotWorkspace,
  isEciWorkspace,
  isPciCopilotWorkspace,
  isPciWorkspace,
  isPriCopilotWorkspace,
  isPriWorkspace,
  isRevisionImpactWorkspace,
  isCrossDocWorkspace,
  isMainDashboardShell,
  isTbeTqWorkspace,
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
  const revisionImpactShell = isRevisionImpactWorkspace(pathname);
  const eciShell = isEciWorkspace(pathname);
  const eciCopilotShell = isEciCopilotWorkspace(pathname);
  const pciShell = isPciWorkspace(pathname);
  const pciCopilotShell = isPciCopilotWorkspace(pathname);
  const priShell = isPriWorkspace(pathname);
  const priCopilotShell = isPriCopilotWorkspace(pathname);
  const productCopilotShell = eciCopilotShell || pciCopilotShell || priCopilotShell;
  let sidebar;
  if (isMainDashboardShell(pathname)) {
    sidebar = <MasterHubSidebar />;
  } else if (priShell) {
    sidebar = <PriSidebar />;
  } else if (pciShell) {
    sidebar = <PciSidebar />;
  } else if (eciShell) {
    sidebar = <EciSidebar />;
  } else if (revisionImpactShell) {
    sidebar = <RevisionImpactSidebar />;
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
  const showTbeTqLogRail = showTbeTqRightRail;

  if (tbeTqShell || crossDocShell || constructabilityShell || revisionImpactShell || eciShell || pciShell || priShell) {
    return (
      <TbeTqShellProvider>
        <SidebarDrawerProvider>
        <div className="flex h-screen overflow-hidden bg-[#f8f9fa] text-[#0c2340] dark:bg-dash-bg dark:text-dash-text">
          <SidebarDrawer widthClass="w-[15.5rem]">{sidebar}</SidebarDrawer>
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <Topbar />
            <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
              <main
                className={
                  productCopilotShell
                    ? `flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${
                        eciCopilotShell
                          ? 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 dark:from-indigo-950/40 dark:via-zinc-950 dark:to-blue-950/30'
                          : pciCopilotShell
                            ? 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 dark:from-emerald-950/40 dark:via-zinc-950 dark:to-teal-950/30'
                            : 'bg-gradient-to-br from-rose-50/80 via-white to-orange-50/60 dark:from-rose-950/30 dark:via-zinc-950 dark:to-orange-950/20'
                      }`
                    : 'min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-[#f8f9fa] px-4 py-5 sm:px-6 sm:py-6 dark:bg-dash-bg'
                }
              >
                <Outlet />
              </main>
              {showTbeTqLogRail ? <TbeTqRightRail /> : null}
            </div>
            {productCopilotShell ? null : <DashboardFooter />}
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
            ? 'flex h-screen overflow-hidden bg-[#eef1f5] text-[#0c2340] dark:bg-dash-bg dark:text-dash-text'
            : 'flex h-screen overflow-hidden bg-[#F2F6FF] text-gray-900 dark:bg-dash-bg dark:text-dash-text'
        }
      >
        <SidebarDrawer widthClass={lightHubShell ? 'w-[15.5rem]' : 'w-64'}>{sidebar}</SidebarDrawer>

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
