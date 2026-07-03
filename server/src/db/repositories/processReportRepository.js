const { pool } = require('../../config/db');
const {
  TBE_TQ_SQL_FILTER,
  CROSS_DOC_SQL_FILTER,
  CONSTRUCTABILITY_SQL_FILTER,
  REVISION_IMPACT_SQL_FILTER,
  QA_QC_SQL_FILTER,
  buildOwnerClause,
  isConstructabilityReport,
  isRevisionImpactReport,
} = require('../../utils/reportWorkspace');

function mapReport(row) {
  if (!row) return null;
  return {
    id: row.id,
    document_type: row.document_type,
    main_document_name: row.main_document_name,
    support_document_name: row.support_document_name,
    report_markdown: row.report_markdown,
    report_structured: row.report_structured,
    workflow: row.workflow,
    report_title: row.report_title,
    checked_by_user_id: row.checked_by_user_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function create(record) {
  const { rows } = await pool.query(
    `INSERT INTO process_reports (
       id, document_type, main_document_name, support_document_name,
       report_markdown, report_structured, workflow, report_title,
       checked_by_user_id, created_at
     ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, COALESCE($10::timestamptz, NOW()))
     RETURNING *`,
    [
      record.id,
      record.document_type,
      record.main_document_name,
      record.support_document_name || '',
      record.report_markdown,
      record.report_structured ? JSON.stringify(record.report_structured) : null,
      record.workflow || 'qaqc',
      record.report_title || '',
      record.checked_by_user_id || '',
      record.created_at || null,
    ]
  );
  return mapReport(rows[0]);
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM process_reports WHERE id = $1', [id]);
  return mapReport(rows[0]);
}

async function update(id, { report_structured, report_title }) {
  const { rows } = await pool.query(
    `UPDATE process_reports
     SET report_structured = $1::jsonb, report_title = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [JSON.stringify(report_structured), report_title, id]
  );
  return mapReport(rows[0]);
}

async function deleteById(id) {
  await pool.query('DELETE FROM process_reports WHERE id = $1', [id]);
}

async function countWithFilter(ownerFilter, workflowSqlFilter) {
  const { clause, values } = buildWhere(ownerFilter, workflowSqlFilter);
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS cnt FROM process_reports WHERE ${clause}`,
    values
  );
  return rows[0].cnt;
}

function buildWhere(ownerFilter, workflowSqlFilter) {
  const parts = [];
  const values = [];
  let i = 1;

  const owner = buildOwnerClause(ownerFilter);
  if (owner.clause) {
    parts.push(owner.clause.replace('$USER', `$${i}`));
    values.push(owner.value);
    i += 1;
  }

  if (workflowSqlFilter) {
    parts.push(`(${workflowSqlFilter})`);
  }

  return {
    clause: parts.length ? parts.join(' AND ') : 'TRUE',
    values,
  };
}

async function findWithFilter(ownerFilter, workflowSqlFilter, { limit = 150, orderDesc = true } = {}) {
  const { clause, values } = buildWhere(ownerFilter, workflowSqlFilter);
  const order = orderDesc ? 'DESC' : 'ASC';
  const limitIdx = values.length + 1;
  const { rows } = await pool.query(
    `SELECT * FROM process_reports WHERE ${clause} ORDER BY created_at ${order} LIMIT $${limitIdx}`,
    [...values, limit]
  );
  return rows.map(mapReport);
}

async function findOneWithFilter(ownerFilter, workflowSqlFilter) {
  const { clause, values } = buildWhere(ownerFilter, workflowSqlFilter);
  const { rows } = await pool.query(
    `SELECT * FROM process_reports WHERE ${clause} ORDER BY created_at DESC LIMIT 1`,
    values
  );
  return mapReport(rows[0]);
}

async function findRecent(limit = 500) {
  const { rows } = await pool.query(
    'SELECT * FROM process_reports ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return rows.map(mapReport);
}

module.exports = {
  create,
  findById,
  update,
  deleteById,
  countWithFilter,
  findWithFilter,
  findOneWithFilter,
  findRecent,
  TBE_TQ_SQL_FILTER,
  CROSS_DOC_SQL_FILTER,
  CONSTRUCTABILITY_SQL_FILTER,
  REVISION_IMPACT_SQL_FILTER,
  QA_QC_SQL_FILTER,
};
