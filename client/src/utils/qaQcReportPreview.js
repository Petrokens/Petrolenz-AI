import { splitDocumentListItems } from './tbeReportStructured';

const BANNER_HEADING_RE = /^#\s*(PETROLENS|PETROLENZ).*QA\/QC.*REPORT.*ENGINE/i;
const INTEGRATED_RULE_RE = /^#\s*WITH INTEGRATED.*RULE/i;
const REPORT_TITLE_RE = /^#\s*.+QA\/QC\s+Report/i;

export function formatReportDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDocumentList(value) {
  const items = splitDocumentListItems(value);
  return items.length ? items : [];
}

export function getQaQcReportTitle(report) {
  const title = String(report?.report_title || '').trim();
  if (title && !/^document upload$/i.test(title)) return title;
  if (report?.document_type) return `${report.document_type} QA/QC Report`;
  if (report?.main_document_name) return `${report.main_document_name} QA/QC Report`;
  return 'QA/QC Report';
}

/**
 * Remove banner headings and cover metadata from markdown so the modal body shows analysis only.
 */
export function extractQaQcReportBody(markdown) {
  const raw = String(markdown || '').trim();
  if (!raw) return '';

  const dividerIdx = raw.search(/\n---\s*\n/);
  if (dividerIdx >= 0) {
    return raw.slice(dividerIdx).replace(/^---\s*\n?/, '').trim();
  }

  const lines = raw.split('\n');
  const out = [];
  let skippingHeader = true;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] || '';
    const trimmed = line.trim();

    if (skippingHeader) {
      if (!trimmed) continue;
      if (BANNER_HEADING_RE.test(trimmed) || INTEGRATED_RULE_RE.test(trimmed) || REPORT_TITLE_RE.test(trimmed)) {
        continue;
      }
      if (/^\*\*[^*]+:\*\*/.test(trimmed)) continue;
      if (/^not provided$/i.test(trimmed)) continue;
      if (/^\d+\.\s+/.test(trimmed)) continue;
      skippingHeader = false;
    }

    out.push(line);
  }

  return out.join('\n').trim();
}
