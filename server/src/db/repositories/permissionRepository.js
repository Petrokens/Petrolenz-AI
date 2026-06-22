const { pool } = require('../../config/db');

function mapPermission(row) {
  if (!row) return null;
  return {
    id: row.id,
    key: row.key,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findAll() {
  const { rows } = await pool.query('SELECT * FROM permissions ORDER BY id ASC');
  return rows.map(mapPermission);
}

async function findByKey(key) {
  const { rows } = await pool.query('SELECT * FROM permissions WHERE key = $1 LIMIT 1', [key]);
  return mapPermission(rows[0]);
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM permissions WHERE id = $1 LIMIT 1', [id]);
  return mapPermission(rows[0]);
}

async function findMaxId() {
  const { rows } = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM permissions');
  return rows[0].next_id;
}

async function countByIds(ids) {
  if (!ids.length) return 0;
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS cnt FROM permissions WHERE id = ANY($1::int[])',
    [ids]
  );
  return rows[0].cnt;
}

async function create({ id, key, name, description }) {
  const { rows } = await pool.query(
    `INSERT INTO permissions (id, key, name, description) VALUES ($1, $2, $3, $4) RETURNING *`,
    [id, key, name, description || '']
  );
  return mapPermission(rows[0]);
}

async function update(id, fields) {
  const sets = [];
  const values = [];
  let i = 1;
  for (const [field, value] of Object.entries(fields)) {
    const col = field === 'key' ? '"key"' : field;
    sets.push(`${col} = $${i}`);
    values.push(value);
    i += 1;
  }
  sets.push('updated_at = NOW()');
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE permissions SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`,
    values
  );
  return mapPermission(rows[0]);
}

async function upsertByKey({ key, name, description }) {
  const existing = await findByKey(key);
  if (!existing) {
    const id = await findMaxId();
    return create({ id, key, name, description });
  }
  return update(existing.id, { name, description: description || '' });
}

async function deleteById(id) {
  const existing = await findById(id);
  if (!existing) return null;
  await pool.query('DELETE FROM permissions WHERE id = $1', [id]);
  return existing;
}

async function getAllIds() {
  const { rows } = await pool.query('SELECT id FROM permissions ORDER BY id');
  return rows.map((r) => r.id);
}

module.exports = {
  findAll,
  findByKey,
  findById,
  findMaxId,
  countByIds,
  create,
  update,
  upsertByKey,
  deleteById,
  getAllIds,
};
