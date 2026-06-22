const permissionRepo = require('../db/repositories/permissionRepository');
const roleRepo = require('../db/repositories/roleRepository');

const MASTER_ROLE_ID = 1;

const DEFAULT_PERMISSIONS = [
  { key: 'users.view', name: 'View users', description: 'Open user directory and profiles' },
  { key: 'users.manage', name: 'Manage users', description: 'Create, edit, and remove user accounts' },
  { key: 'roles.view', name: 'View roles', description: 'See role definitions' },
  { key: 'roles.manage', name: 'Manage roles', description: 'Create, edit, and delete roles' },
  { key: 'permissions.view', name: 'View permissions', description: 'See permission catalog' },
  { key: 'permissions.manage', name: 'Manage permissions', description: 'Edit permissions and role assignments' },
  { key: 'system.settings', name: 'System settings', description: 'Environment and platform configuration' },
];

async function ensurePermissionsData() {
  for (const p of DEFAULT_PERMISSIONS) {
    await permissionRepo.upsertByKey({
      key: p.key,
      name: p.name,
      description: p.description || '',
    });
  }

  const ids = await permissionRepo.getAllIds();
  if (ids.length > 0) {
    await roleRepo.assignAllPermissions(MASTER_ROLE_ID, ids);
  }

  console.log('Permissions catalog ensured in PostgreSQL');
}

module.exports = ensurePermissionsData;
