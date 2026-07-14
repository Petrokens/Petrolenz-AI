/**
 * Extract and validate structured TBE/TQ report JSON from AI markdown output.
 */

const {
  DEFAULT_LEGEND,
  normalizeComplianceValue,
  normalizeVerdictValue,
} = require('./tbeComplianceLabels');

const JSON_FENCE_RE = /```(?:json)?\s*tbe-report-data\s*([\s\S]*?)```/i;
const GENERIC_JSON_FENCE_RE = /```json\s*([\s\S]*?)```/i;

function tryParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeCoverSheet(raw) {
  const rows = asArray(raw?.coverSheet);
  if (rows.length) {
    return rows.map((row) => ({
      field: String(row?.field ?? row?.Field ?? '').trim(),
      value: String(row?.value ?? row?.Value ?? '').trim(),
    }));
  }
  const meta = raw?.meta || {};
  const defaults = [
    ['Project', meta.project],
    ['Package', meta.package],
    ['Document No.', meta.documentNo],
    ['Vendor', meta.vendor],
    ['MR No.', meta.mrNo],
    ['Datasheet No.', meta.datasheetNo],
    ['Rev/Date', meta.revDate],
    ['Prepared By / Checked By / Approved By', meta.approvalLine || 'TBD / TBD / TBD'],
  ];
  return defaults.map(([field, value]) => ({
    field,
    value: String(value ?? 'N/A').trim() || 'N/A',
  }));
}

function normalizeVendors(raw) {
  const list = asArray(raw?.vendors || raw?.meta?.vendors);
  if (list.length) return list.map((v) => String(v).trim()).filter(Boolean);
  const fromComparison = asArray(raw?.tbeComparison?.vendors);
  if (fromComparison.length) return fromComparison.map((v) => String(v).trim()).filter(Boolean);
  return ['Vendor 1', 'Vendor 2', 'Vendor 3'];
}

function normalizeStructured(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const vendors = normalizeVendors(raw);
  const criteria = asArray(raw?.tbeComparison?.criteria).map((row) => ({
    category: String(row?.category ?? '').trim(),
    description: String(row?.description ?? '').trim(),
    vendors: vendors.map((_, i) => {
      const cell = asArray(row?.vendors)[i] || {};
      return {
        compliance: normalizeComplianceValue(cell?.compliance ?? cell?.status ?? 'N/A'),
        remarks: String(cell?.remarks ?? cell?.details ?? '').trim(),
      };
    }),
    comments: String(row?.comments ?? row?.remarksComments ?? '').trim(),
  }));

  return {
    meta: {
      project: String(raw?.meta?.project ?? '').trim(),
      package: String(raw?.meta?.package ?? '').trim(),
      documentNo: String(raw?.meta?.documentNo ?? '').trim(),
      mrNo: String(raw?.meta?.mrNo ?? '').trim(),
      datasheetNo: String(raw?.meta?.datasheetNo ?? '').trim(),
      revDate: String(raw?.meta?.revDate ?? '').trim(),
      vendors,
    },
    coverSheet: normalizeCoverSheet(raw),
    tbeComparison: {
      legend: asArray(raw?.tbeComparison?.legend).length
        ? asArray(raw?.tbeComparison?.legend).map((e) => normalizeComplianceValue(e))
        : DEFAULT_LEGEND,
      vendors,
      criteria,
      overallEvaluation: asArray(raw?.tbeComparison?.overallEvaluation).map((row) => ({
        vendor: String(row?.vendor ?? '').trim(),
        status: String(row?.status ?? '').trim(),
        label: String(row?.label ?? '').trim(),
      })),
      finalRecommendation: String(raw?.tbeComparison?.finalRecommendation ?? '').trim(),
      ranking: asArray(raw?.tbeComparison?.ranking).map(String),
      notes: asArray(raw?.tbeComparison?.notes).map(String),
    },
    tqList: asArray(raw?.tqList).map((row, i) => ({
      no: Number(row?.no) || i + 1,
      query: String(row?.query ?? row?.text ?? '').trim(),
      reference: String(row?.reference ?? '').trim(),
      priority: String(row?.priority ?? '').trim(),
    })),
    tqReply: asArray(raw?.tqReply).map((row, i) => ({
      no: Number(row?.no) || i + 1,
      tqRef: String(row?.tqRef ?? row?.ref ?? '').trim(),
      vendorReply: String(row?.vendorReply ?? row?.reply ?? '').trim(),
      status: String(row?.status ?? 'Open').trim(),
    })),
    commercialQueries: asArray(raw?.commercialQueries).map((row, i) => ({
      no: Number(row?.no) || i + 1,
      topic: String(row?.topic ?? '').trim(),
      query: String(row?.query ?? row?.text ?? '').trim(),
    })),
    deviations: asArray(raw?.deviations).map((row, i) => ({
      id: String(row?.id ?? row?.deviationId ?? `DEV-${String(i + 1).padStart(3, '0')}`).trim(),
      requirement: String(row?.requirement ?? '').trim(),
      vendorDeviation: String(row?.vendorDeviation ?? '').trim(),
      impact: String(row?.impact ?? '').trim(),
      recommendation: String(row?.recommendation ?? '').trim(),
      mitigation: String(row?.mitigation ?? row?.mitigationAction ?? '').trim(),
    })),
    finalRecommendation: {
      recommendedVendor: String(raw?.finalRecommendation?.recommendedVendor ?? '').trim(),
      ranking: asArray(raw?.finalRecommendation?.ranking).map(String),
      summary: String(raw?.finalRecommendation?.summary ?? '').trim(),
      verdict: normalizeVerdictValue(raw?.finalRecommendation?.verdict ?? ''),
    },
  };
}

function extractStructuredFromMarkdown(markdown) {
  const text = String(markdown || '');
  const fenced = text.match(JSON_FENCE_RE) || text.match(GENERIC_JSON_FENCE_RE);
  if (!fenced?.[1]) return null;
  const parsed = tryParseJson(fenced[1].trim());
  if (!parsed) return null;
  return normalizeStructured(parsed);
}

/** Remove machine-readable TBE JSON from markdown shown in PDF/UI (data lives in report_structured). */
const DOCUMENT_TYPE_FIELD_RE = /^document\s*type$/i;
const LEGACY_DOCUMENT_UPLOAD_VALUE_RE = /^document\s*upload$/i;

function isUsableDocumentTypeValue(value) {
  const v = String(value || '').trim();
  return Boolean(v) && !LEGACY_DOCUMENT_UPLOAD_VALUE_RE.test(v);
}

/** Ensure cover sheet "Document type" shows PDF, Excel, Word, etc. */
function applyDocumentTypeToCoverSheet(structured, documentTypeLabel) {
  if (!structured || typeof structured !== 'object') return structured;
  const label = String(documentTypeLabel || '').trim();
  if (!isUsableDocumentTypeValue(label)) return structured;

  const rows = [...(structured.coverSheet || [])];
  const idx = rows.findIndex((row) => DOCUMENT_TYPE_FIELD_RE.test(String(row?.field || '').trim()));
  const entry = { field: 'Document type', value: label };
  if (idx >= 0) {
    rows[idx] = { ...rows[idx], ...entry };
  } else {
    const packageIdx = rows.findIndex((row) => /^package$/i.test(String(row?.field || '').trim()));
    if (packageIdx >= 0) rows.splice(packageIdx + 1, 0, entry);
    else rows.push(entry);
  }
  return { ...structured, coverSheet: rows };
}

/** Fix AI markdown/PDF tables that still say Document Upload under Document type. */
function patchMarkdownDocumentType(markdown, documentTypeLabel) {
  const label = String(documentTypeLabel || '').trim();
  if (!isUsableDocumentTypeValue(label)) return String(markdown || '');

  let text = String(markdown || '');
  text = text.replace(/\*\*Document type:\*\*\s*[^\n]*/gi, `**Document type:** ${label}`);
  text = text.replace(/\*\*File types:\*\*\s*[^\n]*/gi, `**Document type:** ${label}`);
  text = text.replace(
    /(\|\s*Document\s*type\s*\|\s*)(?:Document\s*Upload|[^|\n]+)/gi,
    `$1${label}`,
  );
  return text;
}

function stripStructuredDataFromMarkdown(markdown) {
  let text = String(markdown || '');
  text = text.replace(new RegExp(JSON_FENCE_RE.source, 'gi'), '');
  text = text.replace(/```json\s*[\s\S]*?```/gi, (block) => {
    const inner = block.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = tryParseJson(inner);
    if (parsed && typeof parsed === 'object' && (parsed.meta || parsed.coverSheet || parsed.tbeComparison)) {
      return '';
    }
    return block;
  });
  text = text.replace(/\n#+\s*STRUCTURED DATA BLOCK[^\n]*\n[\s\S]*?(?=\n#+\s|\n---\s*\n|$)/gi, '');
  const metaIdx = text.search(/\n\s*\{\s*"meta"\s*:/i);
  if (metaIdx !== -1) {
    const tail = text.slice(metaIdx).trim();
    const parsed = tryParseJson(tail);
    if (parsed?.meta || parsed?.coverSheet) {
      text = text.slice(0, metaIdx).trimEnd();
    }
  }
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function splitDocumentListItems(value) {
  const raw = String(value || '').trim();
  if (!raw || /^not provided$/i.test(raw)) return [];

  if (raw.includes('\n') || /^\d+\.\s+/m.test(raw)) {
    return raw
      .split(/\n+/)
      .map((line) => String(line || '').trim().replace(/^\d+\.\s+/, '').trim())
      .filter(Boolean);
  }

  if (raw.includes(';')) {
    return raw
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean);
  }

  return [raw];
}

function formatDocumentListPointWise(value) {
  const items = splitDocumentListItems(value);
  if (!items.length) return 'Not provided';
  return items.map((name, idx) => `${idx + 1}. ${name}`).join('\n');
}

function normalizeDocumentListsInMarkdown(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const out = [];
  const docLabelRe = /^\s*\*\*((?:Main|Support)\s+document(?:\(s\))?):\*\*\s*(.*)\s*$/i;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] || '';
    const match = line.match(docLabelRe);
    if (!match) {
      out.push(line);
      continue;
    }

    const label = match[1].trim();
    let value = String(match[2] || '').trim();
    const numbered = [];
    while (i + 1 < lines.length) {
      const next = String(lines[i + 1] || '').trim();
      const numberedMatch = next.match(/^\d+\.\s+(.+)$/);
      if (!numberedMatch) break;
      numbered.push(numberedMatch[1].trim());
      i += 1;
    }
    if (numbered.length) {
      value = numbered.join('\n');
    }

    const pointWise = formatDocumentListPointWise(value);
    out.push(`**${label}:**`);
    if (pointWise === 'Not provided') {
      out.push('Not provided');
    } else {
      out.push(...pointWise.split('\n'));
    }
  }

  return out.join('\n');
}

module.exports = {
  extractStructuredFromMarkdown,
  normalizeStructured,
  stripStructuredDataFromMarkdown,
  normalizeDocumentListsInMarkdown,
  formatDocumentListPointWise,
  splitDocumentListItems,
  applyDocumentTypeToCoverSheet,
  patchMarkdownDocumentType,
};
