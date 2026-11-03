import { Navigate, useLocation } from 'react-router-dom';
import { DASHBOARD_HUB } from '@/lib/dashboardPaths';
import { useAdminSidebarAccess } from '@/hooks/useAdminSidebarAccess';

/**
 * Blocks Administration pages the signed-in user was not granted.
 */
export default function AdminAccessRoute({ children }) {
  const location = useLocation();
  const { loading, canAccessPath } = useAdminSidebarAccess();

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#475569]">
        Checking access…
      </div>
    );
  }

  if (!canAccessPath(location.pathname)) {
    return <Navigate to={DASHBOARD_HUB} replace state={{ from: location.pathname }} />;
  }

  return children;
}
