const { pool } = require('../../config/db');

async function upsertSection({ id, name, display_order }) {
  await pool.query(
    `INSERT INTO sidebar_sections (id, name, display_order)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       display_order = EXCLUDED.display_order,
       updated_at = NOW()`,
    [id, name, display_order]
  );
}

async function upsertItem({ id, section_id, label, path, icon_name, display_order }) {
  await pool.query(
    `INSERT INTO sidebar_items (id, section_id, label, path, icon_name, display_order)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO UPDATE SET
       section_id = EXCLUDED.section_id,
       label = EXCLUDED.label,
       path = EXCLUDED.path,
       icon_name = EXCLUDED.icon_name,
       display_order = EXCLUDED.display_order,
       updated_at = NOW()`,
    [id, section_id, label, path, icon_name, display_order]
  );
}

async function deleteItemsByIds(ids) {
  if (!ids.length) return;
  await pool.query('DELETE FROM sidebar_items WHERE id = ANY($1::int[])', [ids]);
}

async function findAllSections() {
  const { rows } = await pool.query('SELECT * FROM sidebar_sections ORDER BY display_order ASC');
  return rows;
}

async function findItemsBySectionId(sectionId) {
  const { rows } = await pool.query(
    'SELECT * FROM sidebar_items WHERE section_id = $1 ORDER BY display_order ASC',
    [sectionId]
  );
  return rows;
}

module.exports = {
  upsertSection,
  upsertItem,
  deleteItemsByIds,
  findAllSections,
  findItemsBySectionId,
};
