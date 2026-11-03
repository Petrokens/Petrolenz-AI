import { Navigate, useLocation } from 'react-router-dom';
import { DASHBOARD_HUB, isMainDashboardShell } from '@/lib/dashboardPaths';
import {
  pathRequiresAdminAccess,
  pathRequiresMasterAdmin,
  pathRequiresModuleAccess,
} from '@/lib/adminSidebarAccess';
import { useAdminSidebarAccess } from '@/hooks/useAdminSidebarAccess';

/**
 * Redirects away from module / Administration / System routes the user was not granted.
 * Product hub itself stays reachable.
 */
export default function WorkspaceAccessGate({ children }) {
  const location = useLocation();
  const { loading, canAccessPath, isMasterAdmin } = useAdminSidebarAccess();
  const pathname = location.pathname;

  const needsMasterOnly = pathRequiresMasterAdmin(pathname);
  const needsCheck =
    needsMasterOnly ||
    Boolean(pathRequiresAdminAccess(pathname)) ||
    Boolean(pathRequiresModuleAccess(pathname));

  if (!needsCheck) return children;

  // Allow hub shell pages that are not admin/module/system locked
  if (
    isMainDashboardShell(pathname) &&
    !pathRequiresAdminAccess(pathname) &&
    !needsMasterOnly
  ) {
    return children;
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#475569]">
        Checking access…
      </div>
    );
  }

  if (needsMasterOnly && !isMasterAdmin) {
    return <Navigate to={DASHBOARD_HUB} replace state={{ from: pathname }} />;
  }

  if (!canAccessPath(pathname)) {
    return <Navigate to={DASHBOARD_HUB} replace state={{ from: pathname }} />;
  }

  return children;
}
