/** Plain-text compliance labels (no emoji) for TBE / TQ reports. */

export const COMPLIANCE_OPTIONS = [
  'Compliant',
  'Partial',
  'Not Compliant',
  'Not Stated',
  'N/A',
];

export const VERDICT_OPTIONS = ['Approve', 'Approve with Queries', 'Reject', 'Hold'];

const COMPLIANCE_ALIASES = [
  [/not\s*compliant|non[\s-]*compliant|nc\b/i, 'Not Compliant'],
  [/partial|clarification|conditional/i, 'Partial'],
  [/not\s*stated|unclear|missing|not\s*addressed/i, 'Not Stated'],
  [/^compliant|acceptable|meets|ok\b|pass/i, 'Compliant'],
  [/^n\/?a$|not\s*applicable|^—$|^-$/i, 'N/A'],
];

/** Map legacy emoji or mixed strings to a standard compliance label. */
export function normalizeComplianceValue(value) {
  let raw = String(value ?? '').trim();
  if (!raw) return 'N/A';

  raw = raw
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/[✅❌⚠️⚠❓➖—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!raw) return 'N/A';

  for (const [pattern, label] of COMPLIANCE_ALIASES) {
    if (pattern.test(raw)) return label;
  }

  const exact = COMPLIANCE_OPTIONS.find((o) => o.toLowerCase() === raw.toLowerCase());
  if (exact) return exact;

  return raw;
}

export function normalizeVerdictValue(value) {
  let raw = String(value ?? '').trim();
  if (!raw) return '';

  raw = raw
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/[✅❌⚠️⚠❓]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (/approve\s*with\s*quer/i.test(raw)) return 'Approve with Queries';
  if (/^approve$/i.test(raw)) return 'Approve';
  if (/reject/i.test(raw)) return 'Reject';
  if (/hold/i.test(raw)) return 'Hold';

  const exact = VERDICT_OPTIONS.find((o) => o.toLowerCase() === raw.toLowerCase());
  return exact || raw;
}

export function normalizeLegendEntry(entry) {
  const text = String(entry ?? '').trim();
  if (!text) return '';
  const normalized = normalizeComplianceValue(text);
  return normalized === 'N/A' && !/n\/?a/i.test(text) ? text.replace(/[✅❌⚠️⚠❓➖]/g, '').trim() : normalized;
}
