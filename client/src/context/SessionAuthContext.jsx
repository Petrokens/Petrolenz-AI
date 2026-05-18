import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { jwtDecode } from 'jwt-decode';
import { refreshAccessToken, logoutUser as apiLogout } from '@/services/authService';
import { clearAccessToken, setAccessToken } from '@/lib/axios';

const SESSION_REFRESH_TIMEOUT_MS = 8000;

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

function readStoredSession() {
  const token = localStorage.getItem('accessToken');
  return { token, valid: isAccessTokenValid(token) };
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('SESSION_REFRESH_TIMEOUT')),
      ms
    );
    Promise.resolve(promise)
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

const SessionAuthContext = createContext(null);

export function SessionAuthProvider({ children }) {
  const bootGenRef = useRef(0);
  const [ready, setReady] = useState(() => {
    const { valid, token } = readStoredSession();
    if (valid) setAccessToken(token);
    return valid;
  });
  const [authenticated, setAuthenticated] = useState(
    () => readStoredSession().valid
  );

  const restoreSession = useCallback(async () => {
    const { token: stored, valid } = readStoredSession();
    if (valid) {
      setAccessToken(stored);
      setAuthenticated(true);
      return true;
    }
    try {
      const token = await withTimeout(
        refreshAccessToken(),
        SESSION_REFRESH_TIMEOUT_MS
      );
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
    if (ready) return;

    const gen = ++bootGenRef.current;
    (async () => {
      try {
        await restoreSession();
      } finally {
        if (gen === bootGenRef.current) {
          setReady(true);
        }
      }
    })();
  }, [ready, restoreSession]);

  const markLoggedIn = useCallback((accessToken) => {
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
      setAccessToken(accessToken);
    }
    setAuthenticated(true);
    setReady(true);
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
