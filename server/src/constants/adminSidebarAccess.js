/** Product hub modules (sidebar + Product hub cards). */
const MODULE_ACCESS_ITEMS = [
  { key: 'module.qaqc', label: 'QA / QC', path: '/dashboard/qa-qc', productId: 'qaqc' },
  { key: 'module.tbe_tq', label: 'TBE & TQ', path: '/dashboard/tbe-tq', productId: 'tbe-tq' },
  { key: 'module.cross_doc', label: 'Cross-Document', path: '/dashboard/cross-doc', productId: 'cross-doc' },
  {
    key: 'module.constructability',
    label: 'Constructability',
    path: '/dashboard/constructability',
    productId: 'constructability',
  },
  {
    key: 'module.revision_impact',
    label: 'Revision impact',
    path: '/dashboard/revision-impact',
    productId: 'revision-impact',
  },
  { key: 'module.eci', label: 'ECI Copilot', path: '/dashboard/eci', productId: 'eci' },
  { key: 'module.pci', label: 'PCI Controls', path: '/dashboard/pci', productId: 'pci' },
  { key: 'module.pri', label: 'PRI Risk Intel', path: '/dashboard/pri', productId: 'pri' },
];

/** Administration hub links. */
const ADMIN_SIDEBAR_ITEMS = [
  { key: 'admin.users', label: 'User management', path: '/dashboard/users' },
  { key: 'admin.roles', label: 'Role management', path: '/dashboard/roles' },
  { key: 'admin.permissions', label: 'Access control', path: '/dashboard/permissions' },
  { key: 'admin.audit_reports', label: 'Audit reports', path: '/dashboard/audit-reports' },
  { key: 'admin.system_logs', label: 'System logs', path: '/dashboard/system-logs' },
  { key: 'admin.create_user', label: 'Create user', path: '/dashboard/create-user' },
  { key: 'admin.audit_log', label: 'Audit log', path: '/dashboard/audit-log' },
];

const MODULE_ACCESS_KEYS = MODULE_ACCESS_ITEMS.map((item) => item.key);
const ADMIN_SIDEBAR_KEYS = ADMIN_SIDEBAR_ITEMS.map((item) => item.key);
const ALL_ACCESS_KEYS = [...MODULE_ACCESS_KEYS, ...ADMIN_SIDEBAR_KEYS];

const MASTER_ROLE_ID = 1;
/** Fallback role for accounts that must not keep Master. */
const DEFAULT_USER_ROLE_ID = 2;
const DEFAULT_USER_ROLE_NAME = 'User';
/** Only this account may hold the Master role and full workspace access. */
const MASTER_ADMIN_EMAIL = 'masteradmin@petrolenz.com';

function isMasterRole(roleId) {
  return Number(roleId) === MASTER_ROLE_ID;
}

function isMasterAdminEmail(email) {
  return String(email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL;
}

/**
 * Master role (id=1) is reserved for masteradmin@petrolenz.com only.
 * Returns an error message when the assignment is not allowed.
 */
function masterRoleAssignmentError(email, roleId) {
  if (!isMasterRole(roleId)) return null;
  if (isMasterAdminEmail(email)) return null;
  return 'Master role is reserved for masteradmin@petrolenz.com only.';
}

function normalizeAccessKeys(input) {
  if (!Array.isArray(input)) return [];
  const allowed = new Set(ALL_ACCESS_KEYS);
  const seen = new Set();
  const keys = [];
  for (const raw of input) {
    const key = String(raw || '').trim();
    if (!key || !allowed.has(key) || seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }
  return keys;
}

function allAccessKeys() {
  return [...ALL_ACCESS_KEYS];
}

function allAdminAccessKeys() {
  return [...ADMIN_SIDEBAR_KEYS];
}

function allModuleAccessKeys() {
  return [...MODULE_ACCESS_KEYS];
}

function splitAccessKeys(keys) {
  const normalized = normalizeAccessKeys(keys);
  return {
    access_keys: normalized,
    module_access: normalized.filter((key) => key.startsWith('module.')),
    admin_access: normalized.filter((key) => key.startsWith('admin.')),
  };
}

module.exports = {
  MODULE_ACCESS_ITEMS,
  MODULE_ACCESS_KEYS,
  ADMIN_SIDEBAR_ITEMS,
  ADMIN_SIDEBAR_KEYS,
  ALL_ACCESS_KEYS,
  MASTER_ROLE_ID,
  DEFAULT_USER_ROLE_ID,
  DEFAULT_USER_ROLE_NAME,
  MASTER_ADMIN_EMAIL,
  isMasterRole,
  isMasterAdminEmail,
  masterRoleAssignmentError,
  normalizeAccessKeys,
  allAccessKeys,
  allAdminAccessKeys,
  allModuleAccessKeys,
  splitAccessKeys,
};
