/** Client-side mirror of server report workspace classification. */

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

export function isCrossDocReport(record) {
  if (!record || typeof record !== 'object') return false;

  const workflow = normalizeWorkflow(record.workflow);
  if (CROSS_DOC_WORKFLOWS.has(workflow)) return true;

  const markdown = String(record.report_markdown || '');
  if (/PETROLENS CROSS[\s-]*DOCUMENT/i.test(markdown)) return true;
  if (/Cross[\s-]*Document\s+Intelligence/i.test(markdown)) return true;

  const reportTitle = String(record.report_title || '').trim();
  if (/cross[\s-]*document/i.test(reportTitle)) return true;

  return false;
}

export function isTbeTqReport(record) {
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

  const markdown = String(record.report_markdown || '');
  if (/PETROLENS TBE/i.test(markdown)) return true;
  if (/TBE\s*(?:&|and)\s*TQ\s+Report/i.test(markdown)) return true;
  if (/```(?:json)?\s*tbe-report-data/i.test(markdown)) return true;

  return false;
}

export function filterQaQcHistory(rows) {
  return (Array.isArray(rows) ? rows : []).filter((row) => !isTbeTqReport(row) && !isCrossDocReport(row));
}
