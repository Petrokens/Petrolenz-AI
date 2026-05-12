import { Navigate } from 'react-router-dom';
import { useSessionAuth } from '@/context/SessionAuthContext';

const DEFAULT_AFTER_LOGIN = '/dashboard';

/**
 * For login / forgot-password: blocks authenticated users from seeing auth screens.
 */
export function PublicAuthRoute({ children }) {
  const { ready, authenticated } = useSessionAuth();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f5fb] text-sm text-[#475569]">
        Checking your session…
      </div>
    );
  }

  if (authenticated) {
    return <Navigate to={DEFAULT_AFTER_LOGIN} replace />;
  }

  return children;
}
