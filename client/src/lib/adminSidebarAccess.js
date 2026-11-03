import {
  CONSTRUCTABILITY_BASE,
  CONSTRUCTABILITY_DASHBOARD,
  CROSS_DOC_BASE,
  CROSS_DOC_DASHBOARD,
  ECI_BASE,
  ECI_DASHBOARD,
  MAIN_AUDIT_LOG,
  MAIN_AUDIT_REPORTS,
  MAIN_CREATE_USER,
  MAIN_ENV_SETTINGS,
  MAIN_PERMISSIONS,
  MAIN_ROLES,
  MAIN_SYSTEM_LOGS,
  MAIN_SYSTEM_STATUS,
  MAIN_USERS,
  PCI_BASE,
  PCI_DASHBOARD,
  PRI_BASE,
  PRI_DASHBOARD,
  QA_QC_BASE,
  QA_QC_PROCESS,
  REVISION_IMPACT_BASE,
  REVISION_IMPACT_DASHBOARD,
  TBE_TQ_BASE,
  TBE_TQ_DASHBOARD,
} from '@/lib/dashboardPaths';

/** Mirrors server/src/constants/adminSidebarAccess.js */
export const MODULE_ACCESS_ITEMS = [
  { key: 'module.qaqc', label: 'QA / QC', path: QA_QC_PROCESS, basePath: QA_QC_BASE, productId: 'qaqc' },
  { key: 'module.tbe_tq', label: 'TBE & TQ', path: TBE_TQ_DASHBOARD, basePath: TBE_TQ_BASE, productId: 'tbe-tq' },
  {
    key: 'module.cross_doc',
    label: 'Cross-Document',
    path: CROSS_DOC_DASHBOARD,
    basePath: CROSS_DOC_BASE,
    productId: 'cross-doc',
  },
  {
    key: 'module.constructability',
    label: 'Constructability',
    path: CONSTRUCTABILITY_DASHBOARD,
    basePath: CONSTRUCTABILITY_BASE,
    productId: 'constructability',
  },
  {
    key: 'module.revision_impact',
    label: 'Revision impact',
    path: REVISION_IMPACT_DASHBOARD,
    basePath: REVISION_IMPACT_BASE,
    productId: 'revision-impact',
  },
  { key: 'module.eci', label: 'ECI Copilot', path: ECI_DASHBOARD, basePath: ECI_BASE, productId: 'eci' },
  { key: 'module.pci', label: 'PCI Controls', path: PCI_DASHBOARD, basePath: PCI_BASE, productId: 'pci' },
  { key: 'module.pri', label: 'PRI Risk Intel', path: PRI_DASHBOARD, basePath: PRI_BASE, productId: 'pri' },
];

export const ADMIN_SIDEBAR_ITEMS = [
  { key: 'admin.users', label: 'User management', path: MAIN_USERS },
  { key: 'admin.roles', label: 'Role management', path: MAIN_ROLES },
  { key: 'admin.permissions', label: 'Access control', path: MAIN_PERMISSIONS },
  { key: 'admin.audit_reports', label: 'Audit reports', path: MAIN_AUDIT_REPORTS },
  { key: 'admin.system_logs', label: 'System logs', path: MAIN_SYSTEM_LOGS },
  { key: 'admin.create_user', label: 'Create user', path: MAIN_CREATE_USER },
  { key: 'admin.audit_log', label: 'Audit log', path: MAIN_AUDIT_LOG },
];

export const MODULE_ACCESS_KEYS = MODULE_ACCESS_ITEMS.map((item) => item.key);
export const ADMIN_SIDEBAR_KEYS = ADMIN_SIDEBAR_ITEMS.map((item) => item.key);
export const ALL_ACCESS_KEYS = [...MODULE_ACCESS_KEYS, ...ADMIN_SIDEBAR_KEYS];

export const MASTER_ROLE_ID = 1;
export const MASTER_ADMIN_EMAIL = 'masteradmin@petrolenz.com';

export function isMasterRole(roleId) {
  return Number(roleId) === MASTER_ROLE_ID;
}

export function isMasterAdminEmail(email) {
  return String(email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL;
}

/** Hide Master from role pickers unless the form email is masteradmin. */
export function rolesForUserAssignment(roles, email) {
  const list = Array.isArray(roles) ? roles : [];
  if (isMasterAdminEmail(email)) return list;
  return list.filter((role) => !isMasterRole(role?.id));
}

/** System sidebar links — masteradmin@petrolenz.com only. */
export const MASTER_ONLY_SYSTEM_PATHS = [MAIN_SYSTEM_STATUS, MAIN_ENV_SETTINGS];

export function pathRequiresMasterAdmin(pathname) {
  return MASTER_ONLY_SYSTEM_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export function pathRequiresAdminAccess(pathname) {
  const item = ADMIN_SIDEBAR_ITEMS.find(
    (entry) => pathname === entry.path || pathname.startsWith(`${entry.path}/`)
  );
  return item?.key || null;
}

export function pathRequiresModuleAccess(pathname) {
  const item = MODULE_ACCESS_ITEMS.find(
    (entry) =>
      pathname === entry.basePath ||
      pathname.startsWith(`${entry.basePath}/`) ||
      pathname === entry.path ||
      pathname.startsWith(`${entry.path}/`)
  );
  return item?.key || null;
}

export function canAccessAdminKey(accessKeys, key, isMasterAdmin = false) {
  if (isMasterAdmin) return true;
  if (!key) return true;
  return Array.isArray(accessKeys) && accessKeys.includes(key);
}

export function canAccessModuleKey(accessKeys, key, isMasterAdmin = false) {
  return canAccessAdminKey(accessKeys, key, isMasterAdmin);
}
