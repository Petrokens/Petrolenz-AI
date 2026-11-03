const { pool } = require('../../config/db');
const {
  ALL_ACCESS_KEYS,
  MASTER_ADMIN_EMAIL,
  isMasterAdminEmail,
  normalizeAccessKeys,
  allAccessKeys,
  splitAccessKeys,
  MODULE_ACCESS_ITEMS,
  ADMIN_SIDEBAR_ITEMS,
} = require('../../constants/adminSidebarAccess');

async function ensureTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_admin_sidebar_access (
      user_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      access_key VARCHAR(64) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, access_key)
    )
  `);
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_user_admin_sidebar_access_key
    ON user_admin_sidebar_access (access_key)
  `);
}

async function findKeysByUserId(userId) {
  const { rows } = await pool.query(
    `SELECT access_key
     FROM user_admin_sidebar_access
     WHERE user_id = $1::uuid
     ORDER BY access_key ASC`,
    [userId]
  );
  return rows.map((row) => row.access_key).filter((key) => ALL_ACCESS_KEYS.includes(key));
}

async function replaceKeysForUser(userId, keys) {
  const normalized = normalizeAccessKeys(keys);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM user_admin_sidebar_access WHERE user_id = $1::uuid', [userId]);
    for (const key of normalized) {
      await client.query(
        `INSERT INTO user_admin_sidebar_access (user_id, access_key)
         VALUES ($1::uuid, $2)
         ON CONFLICT DO NOTHING`,
        [userId, key]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return normalized;
}

async function resolveAccessForUser({ user_id, email }) {
  if (isMasterAdminEmail(email)) {
    const keys = allAccessKeys();
    return {
      is_master: true,
      email: String(email || '').toLowerCase(),
      ...splitAccessKeys(keys),
      modules: MODULE_ACCESS_ITEMS,
      admin_items: ADMIN_SIDEBAR_ITEMS,
    };
  }

  const keys = await findKeysByUserId(user_id);
  return {
    is_master: false,
    email: String(email || '').toLowerCase(),
    ...splitAccessKeys(keys),
    modules: MODULE_ACCESS_ITEMS,
    admin_items: ADMIN_SIDEBAR_ITEMS,
  };
}

async function ensureMasterAdminGrants() {
  const { rows } = await pool.query(
    'SELECT user_id, email FROM users WHERE lower(email) = $1 LIMIT 1',
    [MASTER_ADMIN_EMAIL]
  );
  if (!rows[0]) return null;
  await replaceKeysForUser(rows[0].user_id, allAccessKeys());
  return rows[0].user_id;
}

module.exports = {
  ensureTable,
  findKeysByUserId,
  replaceKeysForUser,
  resolveAccessForUser,
  ensureMasterAdminGrants,
};
