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

module.exports = {
  extractStructuredFromMarkdown,
  normalizeStructured,
  stripStructuredDataFromMarkdown,
};
