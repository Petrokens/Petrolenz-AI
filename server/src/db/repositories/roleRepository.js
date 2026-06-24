const { pool } = require('../../config/db');

function mapRole(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    permission_ids: row.permission_ids || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function attachPermissionIds(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const { rows: perms } = await pool.query(
    `SELECT role_id, permission_id FROM role_permissions WHERE role_id = ANY($1::int[])`,
    [ids]
  );
  const map = new Map();
  for (const p of perms) {
    if (!map.has(p.role_id)) map.set(p.role_id, []);
    map.get(p.role_id).push(p.permission_id);
  }
  return rows.map((r) => mapRole({ ...r, permission_ids: map.get(r.id) || [] }));
}

async function findAll() {
  const { rows } = await pool.query('SELECT * FROM roles ORDER BY id ASC');
  return attachPermissionIds(rows);
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM roles WHERE id = $1 LIMIT 1', [id]);
  if (!rows[0]) return null;
  const [role] = await attachPermissionIds(rows);
  return role;
}

async function findMaxId() {
  const { rows } = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM roles');
  return rows[0].next_id;
}

async function create({ id, name, permission_ids = [] }) {
  const { rows } = await pool.query(
    'INSERT INTO roles (id, name) VALUES ($1, $2) RETURNING *',
    [id, name]
  );
  if (permission_ids.length) {
    await setPermissionIds(id, permission_ids);
  }
  return findById(id);
}

async function setPermissionIds(roleId, permissionIds) {
  await pool.query('DELETE FROM role_permissions WHERE role_id = $1', [roleId]);
  if (!permissionIds.length) return;
  const values = permissionIds.map((pid, idx) => `($1, $${idx + 2})`).join(', ');
  await pool.query(
    `INSERT INTO role_permissions (role_id, permission_id) VALUES ${values} ON CONFLICT DO NOTHING`,
    [roleId, ...permissionIds]
  );
}

async function update(id, { name, permission_ids }) {
  if (name !== undefined) {
    await pool.query('UPDATE roles SET name = $1, updated_at = NOW() WHERE id = $2', [name, id]);
  }
  if (permission_ids !== undefined) {
    await setPermissionIds(id, permission_ids);
  }
  return findById(id);
}

async function deleteById(id) {
  const existing = await findById(id);
  if (!existing) return null;
  await pool.query('DELETE FROM roles WHERE id = $1', [id]);
  return existing;
}

async function removePermissionFromAll(permissionId) {
  await pool.query('DELETE FROM role_permissions WHERE permission_id = $1', [permissionId]);
}

async function assignAllPermissions(roleId, permissionIds) {
  await setPermissionIds(roleId, permissionIds);
}

module.exports = {
  findAll,
  findById,
  findMaxId,
  create,
  update,
  deleteById,
  removePermissionFromAll,
  assignAllPermissions,
};
