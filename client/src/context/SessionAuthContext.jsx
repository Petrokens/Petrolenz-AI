import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { jwtDecode } from 'jwt-decode';
import { refreshAccessToken, logoutUser as apiLogout } from '@/services/authService';
import { clearAccessToken, setAccessToken } from '@/lib/axios';

function isAccessTokenValid(token) {
  if (!token || typeof token !== 'string') return false;
  try {
    const { exp } = jwtDecode(token);
    if (!exp) return false;
    return exp * 1000 > Date.now() + 5000;
  } catch {
    return false;
  }
}

const SessionAuthContext = createContext(null);

export function SessionAuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const restoreSession = useCallback(async () => {
    const stored = localStorage.getItem('accessToken');
    if (isAccessTokenValid(stored)) {
      setAccessToken(stored);
      setAuthenticated(true);
      return true;
    }
    try {
      const token = await refreshAccessToken();
      setAccessToken(token);
      setAuthenticated(true);
      return true;
    } catch {
      localStorage.removeItem('accessToken');
      clearAccessToken();
      setAuthenticated(false);
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await restoreSession();
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [restoreSession]);

  const markLoggedIn = useCallback((accessToken) => {
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
      setAccessToken(accessToken);
    }
    setAuthenticated(true);
  }, []);

  const markLoggedOut = useCallback(() => {
    localStorage.removeItem('accessToken');
    clearAccessToken();
    setAuthenticated(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      markLoggedOut();
    }
  }, [markLoggedOut]);

  const value = useMemo(
    () => ({
      ready,
      authenticated,
      restoreSession,
      markLoggedIn,
      markLoggedOut,
      logout,
    }),
    [ready, authenticated, restoreSession, markLoggedIn, markLoggedOut, logout]
  );

  return (
    <SessionAuthContext.Provider value={value}>
      {children}
    </SessionAuthContext.Provider>
  );
}

export function useSessionAuth() {
  const ctx = useContext(SessionAuthContext);
  if (!ctx) {
    throw new Error('useSessionAuth must be used within SessionAuthProvider');
  }
  return ctx;
}
