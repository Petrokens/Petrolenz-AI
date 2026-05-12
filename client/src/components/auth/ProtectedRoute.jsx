import { Navigate, useLocation } from 'react-router-dom';
import { useSessionAuth } from '@/context/SessionAuthContext';

export function ProtectedRoute({ children }) {
  const { ready, authenticated } = useSessionAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f5fb] text-sm text-[#475569]">
        Checking your session…
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
