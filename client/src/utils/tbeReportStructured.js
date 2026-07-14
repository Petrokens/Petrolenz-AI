import {
  COMPLIANCE_OPTIONS,
  normalizeComplianceValue,
  normalizeLegendEntry,
  normalizeVerdictValue,
} from './tbeComplianceLabels';
import { inferPackageFileTypesLabel } from './inferPackageFileTypes';

const DOCUMENT_TYPE_FIELD_RE = /^document\s*type$/i;
const LEGACY_DOCUMENT_UPLOAD_VALUE_RE = /^document\s*upload$/i;

function isUsableDocumentTypeValue(value) {
  const v = String(value || '').trim();
  return Boolean(v) && !LEGACY_DOCUMENT_UPLOAD_VALUE_RE.test(v);
}

export function applyDocumentTypeToCoverSheet(structured, documentTypeLabel) {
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

const JSON_FENCE_RE = /```(?:json)?\s*tbe-report-data\s*([\s\S]*?)```/i;
const GENERIC_JSON_FENCE_RE = /```json\s*([\s\S]*?)```/i;

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export function emptyTbeReportStructured(vendorCount = 3) {
  const vendors = Array.from({ length: vendorCount }, (_, i) => `Vendor ${i + 1}`);
  const blankVendorCells = () => vendors.map(() => ({ compliance: '—', remarks: '' }));

  return {
    meta: {
      project: '',
      package: '',
      documentNo: '',
      mrNo: '',
      datasheetNo: '',
      revDate: '',
      vendors,
    },
    coverSheet: [
      { field: 'Project', value: '' },
      { field: 'Package', value: '' },
      { field: 'Document type', value: '' },
      { field: 'Document No.', value: '' },
      { field: 'Vendor', value: vendors.join(', ') },
      { field: 'MR No.', value: '' },
      { field: 'Datasheet No.', value: '' },
      { field: 'Rev/Date', value: '' },
      { field: 'Prepared By / Checked By / Approved By', value: 'TBD / TBD / TBD' },
    ],
    tbeComparison: {
      legend: [...COMPLIANCE_OPTIONS],
      vendors,
      criteria: [
        {
          category: 'Equipment Datasheet',
          description: 'As per MR requirement',
          vendors: blankVendorCells(),
          comments: '',
        },
      ],
      overallEvaluation: vendors.map((vendor) => ({ vendor, status: 'HOLD', label: '' })),
      finalRecommendation: '',
      ranking: [],
      notes: [],
    },
    tqList: [],
    tqReply: [],
    commercialQueries: [],
    deviations: [],
    finalRecommendation: {
      recommendedVendor: '',
      ranking: [],
      summary: '',
      verdict: '',
    },
  };
}

export function normalizeTbeReportStructured(raw) {
  if (!raw || typeof raw !== 'object') return emptyTbeReportStructured();

  const vendors = asArray(raw?.meta?.vendors || raw?.tbeComparison?.vendors).map((v) => String(v).trim()).filter(Boolean);
  const vendorList = vendors.length ? vendors : ['Vendor 1', 'Vendor 2', 'Vendor 3'];

  const criteria = asArray(raw?.tbeComparison?.criteria).map((row) => ({
    category: String(row?.category ?? '').trim(),
    description: String(row?.description ?? '').trim(),
    vendors: vendorList.map((_, i) => {
      const cell = asArray(row?.vendors)[i] || {};
      return {
        compliance: normalizeComplianceValue(cell?.compliance ?? 'N/A'),
        remarks: String(cell?.remarks ?? '').trim(),
      };
    }),
    comments: String(row?.comments ?? '').trim(),
  }));

  return {
    meta: {
      project: String(raw?.meta?.project ?? '').trim(),
      package: String(raw?.meta?.package ?? '').trim(),
      documentNo: String(raw?.meta?.documentNo ?? '').trim(),
      mrNo: String(raw?.meta?.mrNo ?? '').trim(),
      datasheetNo: String(raw?.meta?.datasheetNo ?? '').trim(),
      revDate: String(raw?.meta?.revDate ?? '').trim(),
      vendors: vendorList,
    },
    coverSheet: asArray(raw?.coverSheet).length
      ? asArray(raw?.coverSheet).map((row) => ({
          field: String(row?.field ?? '').trim(),
          value: String(row?.value ?? '').trim(),
        }))
      : emptyTbeReportStructured(vendorList.length).coverSheet,
    tbeComparison: {
      legend: asArray(raw?.tbeComparison?.legend).length
        ? asArray(raw?.tbeComparison?.legend).map(normalizeLegendEntry).filter(Boolean)
        : emptyTbeReportStructured().tbeComparison.legend,
      vendors: vendorList,
      criteria: criteria.length ? criteria : emptyTbeReportStructured(vendorList.length).tbeComparison.criteria,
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
      query: String(row?.query ?? '').trim(),
      reference: String(row?.reference ?? '').trim(),
      priority: String(row?.priority ?? '').trim(),
    })),
    tqReply: asArray(raw?.tqReply).map((row, i) => ({
      no: Number(row?.no) || i + 1,
      tqRef: String(row?.tqRef ?? '').trim(),
      vendorReply: String(row?.vendorReply ?? '').trim(),
      status: String(row?.status ?? 'Open').trim(),
    })),
    commercialQueries: asArray(raw?.commercialQueries).map((row, i) => ({
      no: Number(row?.no) || i + 1,
      topic: String(row?.topic ?? '').trim(),
      query: String(row?.query ?? '').trim(),
    })),
    deviations: asArray(raw?.deviations).map((row, i) => ({
      id: String(row?.id ?? `DEV-${String(i + 1).padStart(3, '0')}`).trim(),
      requirement: String(row?.requirement ?? '').trim(),
      vendorDeviation: String(row?.vendorDeviation ?? '').trim(),
      impact: String(row?.impact ?? '').trim(),
      recommendation: String(row?.recommendation ?? '').trim(),
      mitigation: String(row?.mitigation ?? '').trim(),
    })),
    finalRecommendation: {
      recommendedVendor: String(raw?.finalRecommendation?.recommendedVendor ?? '').trim(),
      ranking: asArray(raw?.finalRecommendation?.ranking).map(String),
      summary: String(raw?.finalRecommendation?.summary ?? '').trim(),
      verdict: normalizeVerdictValue(raw?.finalRecommendation?.verdict ?? ''),
    },
  };
}

export function parseStructuredFromMarkdown(markdown) {
  const text = String(markdown || '');
  const fenced = text.match(JSON_FENCE_RE) || text.match(GENERIC_JSON_FENCE_RE);
  if (!fenced?.[1]) return null;
  try {
    return normalizeTbeReportStructured(JSON.parse(fenced[1].trim()));
  } catch {
    return null;
  }
}

function resolveDocumentTypeLabelForReport(report) {
  const stored = String(report?.document_type || '').trim();
  if (isUsableDocumentTypeValue(stored)) return stored;

  const names = String(report?.main_document_name || '')
    .split(';')
    .map((name) => name.trim())
    .filter(Boolean);
  const fromNames = inferPackageFileTypesLabel(names.map((name) => ({ name })));
  return fromNames || '';
}

export function resolveReportStructured(report) {
  let data;
  if (report?.report_structured && typeof report.report_structured === 'object') {
    data = normalizeTbeReportStructured(report.report_structured);
  } else {
    data = parseStructuredFromMarkdown(report?.report_markdown) || emptyTbeReportStructured();
  }
  const docTypeLabel = resolveDocumentTypeLabelForReport(report);
  return docTypeLabel ? applyDocumentTypeToCoverSheet(data, docTypeLabel) : data;
}

/** Strip tbe-report-data JSON from markdown for PDF preview / print (structured data is stored separately). */
export function stripStructuredDataFromMarkdown(markdown) {
  let text = String(markdown || '');
  text = text.replace(new RegExp(JSON_FENCE_RE.source, 'gi'), '');
  text = text.replace(/```json\s*[\s\S]*?```/gi, (block) => {
    const inner = block.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    try {
      const parsed = JSON.parse(inner);
      if (parsed && typeof parsed === 'object' && (parsed.meta || parsed.coverSheet || parsed.tbeComparison)) {
        return '';
      }
    } catch {
      /* keep non-TBE json fences */
    }
    return block;
  });
  text = text.replace(/\n#+\s*STRUCTURED DATA BLOCK[^\n]*\n[\s\S]*?(?=\n#+\s|\n---\s*\n|$)/gi, '');
  const metaIdx = text.search(/\n\s*\{\s*"meta"\s*:/i);
  if (metaIdx !== -1) {
    const tail = text.slice(metaIdx).trim();
    try {
      const parsed = JSON.parse(tail);
      if (parsed?.meta || parsed?.coverSheet) {
        text = text.slice(0, metaIdx).trimEnd();
      }
    } catch {
      /* ignore */
    }
  }
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

/** Split semicolon / newline document blobs into ordered names. */
export function splitDocumentListItems(value) {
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

export function formatDocumentListPointWise(value) {
  const items = splitDocumentListItems(value);
  if (!items.length) return 'Not provided';
  return items.map((name, idx) => `${idx + 1}. ${name}`).join('\n');
}

/**
 * Rewrite Main/Support document header rows to numbered lists (1. 2. 3.).
 * Works for legacy semicolon-joined values and already-numbered lines.
 */
export function normalizeDocumentListsInMarkdown(markdown) {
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
