/**
 * Classify persisted process reports as TBE/TQ (procurement), Cross-Document Intelligence, or QA/QC (engineering).
 * Used to keep product workspaces separate in history APIs.
 */

const TBE_WORKFLOWS = new Set(['tbe_tq', 'tbe', 'tq', 'tgi_tbr']);
const CROSS_DOC_WORKFLOWS = new Set(['cross_doc', 'crossdoc', 'cross_document']);

const TBE_DOCUMENT_TYPE_RE =
  /^(document upload|material requisition(\s*\(mr\))?|tbe\s*\/\s*tq|tbe|tq)$/i;
const TBE_DOCUMENT_TYPE_VENDOR_RE = /^vendor\s*(bid|technical|proposal|package|offer)/i;

function normalizeWorkflow(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/-/g, '_');
}

/** @param {object} record */
function isCrossDocReport(record) {
  if (!record || typeof record !== 'object') return false;

  const workflow = normalizeWorkflow(record.workflow);
  if (CROSS_DOC_WORKFLOWS.has(workflow)) return true;

  const markdown = String(record.report_markdown || '');
  if (/PETROLENS CROSS[\s-]*DOCUMENT/i.test(markdown)) return true;
  if (/Cross[\s-]*Document\s+Intelligence\s+Report/i.test(markdown)) return true;
  if (/Engineering Coordination Intelligence/i.test(markdown)) return true;

  const reportTitle = String(record.report_title || '').trim();
  if (/cross[\s-]*document/i.test(reportTitle)) return true;

  const documentType = String(record.document_type || '').trim();
  if (/^cross[\s-]*document/i.test(documentType)) return true;

  return false;
}

/** @param {object} record */
function isTbeTqReport(record) {
  if (!record || typeof record !== 'object') return false;
  if (isCrossDocReport(record)) return false;

  const workflow = normalizeWorkflow(record.workflow);
  if (TBE_WORKFLOWS.has(workflow)) return true;

  const structured = record.report_structured;
  if (structured && typeof structured === 'object') {
    if (structured.tbeComparison || structured.tqList || structured.tqReply || structured.coverSheet) {
      return true;
    }
  }

  const documentType = String(record.document_type || '').trim();
  if (documentType) {
    if (TBE_DOCUMENT_TYPE_RE.test(documentType)) return true;
    if (TBE_DOCUMENT_TYPE_VENDOR_RE.test(documentType)) return true;
  }

  const reportTitle = String(record.report_title || '').trim();
  if (/\btbe\b/i.test(reportTitle) && /\btq\b/i.test(reportTitle)) return true;
  if (/^tbe\s*&?\s*tq\s+report$/i.test(reportTitle)) return true;

  const markdown = String(record.report_markdown || '');
  if (!markdown) return false;

  if (/PETROLENS TBE/i.test(markdown)) return true;
  if (/TBE\s*(?:&|and)\s*TQ\s+Report/i.test(markdown)) return true;
  if (/TGI\/TBR\s+Report/i.test(markdown)) return true;
  if (/^#\s*TBE\s+Report\s*$/im.test(markdown)) return true;
  if (/^#\s*TQ\s+Report\s*$/im.test(markdown)) return true;
  if (/TBE\s*&\s*TQ\s+Report\s+Engine/i.test(markdown)) return true;
  if (/```(?:json)?\s*tbe-report-data/i.test(markdown)) return true;

  return false;
}

const TBE_TQ_MONGO_OR = [
  { workflow: { $in: ['tbe_tq', 'tbe', 'tq'] } },
  { report_structured: { $exists: true, $ne: null } },
  {
    document_type: {
      $regex: '^(Document Upload|Material Requisition|TBE|TQ|Vendor)',
      $options: 'i',
    },
  },
  { report_markdown: /PETROLENS TBE/i },
  { report_markdown: /TBE\s*(?:&|and)\s*TQ\s+Report/i },
  { report_markdown: /TGI\/TBR\s+Report/i },
  { report_markdown: /tbe-report-data/i },
];

const CROSS_DOC_MONGO_OR = [
  { workflow: { $in: ['cross_doc', 'crossdoc'] } },
  { report_markdown: /PETROLENS CROSS[\s-]*DOCUMENT/i },
  { report_markdown: /Cross[\s-]*Document\s+Intelligence/i },
  { document_type: { $regex: '^Cross[\\s-]*Document', $options: 'i' } },
  { report_title: { $regex: 'Cross[\\s-]*Document', $options: 'i' } },
];

const TBE_TQ_REPORT_FILTER = { $or: TBE_TQ_MONGO_OR };
const CROSS_DOC_REPORT_FILTER = { $or: CROSS_DOC_MONGO_OR };
const QA_QC_REPORT_FILTER = { $nor: [...TBE_TQ_MONGO_OR, ...CROSS_DOC_MONGO_OR] };

module.exports = {
  isTbeTqReport,
  isCrossDocReport,
  TBE_TQ_REPORT_FILTER,
  CROSS_DOC_REPORT_FILTER,
  QA_QC_REPORT_FILTER,
};
