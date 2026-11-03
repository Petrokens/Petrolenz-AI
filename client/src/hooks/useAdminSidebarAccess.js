import { useCallback, useEffect, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { fetchMyAdminAccess } from '@/services/usersService';
import {
  ADMIN_SIDEBAR_KEYS,
  ALL_ACCESS_KEYS,
  MODULE_ACCESS_KEYS,
  canAccessAdminKey,
  isMasterAdminEmail,
  pathRequiresAdminAccess,
  pathRequiresModuleAccess,
} from '@/lib/adminSidebarAccess';
import { useSessionAuth } from '@/context/SessionAuthContext';

function readTokenEmail() {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return '';
    const payload = jwtDecode(token);
    return payload?.email || '';
  } catch {
    return '';
  }
}

export function useAdminSidebarAccess() {
  const { authenticated, ready } = useSessionAuth();
  const [loading, setLoading] = useState(true);
  const [isMasterAdmin, setIsMasterAdmin] = useState(() =>
    isMasterAdminEmail(readTokenEmail())
  );
  const [accessKeys, setAccessKeys] = useState(() =>
    isMasterAdminEmail(readTokenEmail()) ? ALL_ACCESS_KEYS : []
  );
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!ready || !authenticated) {
      setAccessKeys([]);
      setIsMasterAdmin(false);
      setLoading(false);
      return;
    }

    const tokenEmail = readTokenEmail();
    const tokenIsMasterAdmin = isMasterAdminEmail(tokenEmail);
    if (tokenIsMasterAdmin) {
      setIsMasterAdmin(true);
      setAccessKeys(ALL_ACCESS_KEYS);
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyAdminAccess();
      const masterAdmin =
        Boolean(data?.is_master) ||
        isMasterAdminEmail(data?.email) ||
        tokenIsMasterAdmin;
      const keys = masterAdmin
        ? ALL_ACCESS_KEYS
        : Array.isArray(data?.access_keys)
          ? data.access_keys
          : [
              ...(Array.isArray(data?.module_access) ? data.module_access : []),
              ...(Array.isArray(data?.admin_access) ? data.admin_access : []),
            ];
      setIsMasterAdmin(masterAdmin);
      setAccessKeys(keys);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Failed to load access');
      if (tokenIsMasterAdmin) {
        setIsMasterAdmin(true);
        setAccessKeys(ALL_ACCESS_KEYS);
      } else {
        setAccessKeys([]);
        setIsMasterAdmin(false);
      }
    } finally {
      setLoading(false);
    }
  }, [authenticated, ready]);

  useEffect(() => {
    load();
  }, [load]);

  const allowedKeys = useMemo(() => {
    if (isMasterAdmin) return ALL_ACCESS_KEYS;
    return accessKeys;
  }, [accessKeys, isMasterAdmin]);

  const canAccess = useCallback(
    (key) => canAccessAdminKey(allowedKeys, key, isMasterAdmin),
    [allowedKeys, isMasterAdmin]
  );

  const canAccessPath = useCallback(
    (pathname) => {
      const adminKey = pathRequiresAdminAccess(pathname);
      if (adminKey) return canAccess(adminKey);
      const moduleKey = pathRequiresModuleAccess(pathname);
      if (moduleKey) return canAccess(moduleKey);
      return true;
    },
    [canAccess]
  );

  const moduleKeys = useMemo(
    () => (isMasterAdmin ? MODULE_ACCESS_KEYS : allowedKeys.filter((key) => key.startsWith('module.'))),
    [allowedKeys, isMasterAdmin]
  );

  const adminKeys = useMemo(
    () => (isMasterAdmin ? ADMIN_SIDEBAR_KEYS : allowedKeys.filter((key) => key.startsWith('admin.'))),
    [allowedKeys, isMasterAdmin]
  );

  return {
    loading,
    error,
    isMaster: isMasterAdmin,
    isMasterAdmin,
    accessKeys: allowedKeys,
    moduleKeys,
    adminKeys,
    canAccess,
    canAccessPath,
    reload: load,
  };
}
