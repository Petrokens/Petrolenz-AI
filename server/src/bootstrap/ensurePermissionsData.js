const Permission = require('../models/Permission');
const Role = require('../models/Role');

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

async function getNextPermissionId() {
  const last = await Permission.findOne({}).sort({ id: -1 }).select('id');
  return (last?.id || 0) + 1;
}

async function ensurePermissionsData() {
  for (const p of DEFAULT_PERMISSIONS) {
    const existing = await Permission.findOne({ key: p.key });
    if (!existing) {
      const id = await getNextPermissionId();
      await Permission.create({
        id,
        key: p.key,
        name: p.name,
        description: p.description || '',
      });
    } else {
      await Permission.updateOne(
        { key: p.key },
        { $set: { name: p.name, description: p.description || '' } }
      );
    }
  }

  const all = await Permission.find({}).select('id').lean();
  const ids = all.map((x) => x.id);
  if (ids.length > 0) {
    await Role.updateOne({ id: MASTER_ROLE_ID }, { $set: { permission_ids: ids } });
  }

  console.log('Permissions catalog ensured in MongoDB');
}

module.exports = ensurePermissionsData;
