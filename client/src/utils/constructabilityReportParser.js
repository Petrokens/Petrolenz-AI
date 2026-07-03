const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

function normalizeSeverity(value) {
  const v = String(value || '').trim().toLowerCase();
  if (v.startsWith('crit')) return 'critical';
  if (v.startsWith('high')) return 'high';
  if (v.startsWith('med')) return 'medium';
  if (v.startsWith('low')) return 'low';
  return 'medium';
}

function splitTableRow(line) {
  return String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function isTableDivider(line) {
  return /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(String(line || '').trim());
}

/**
 * Parse constructability findings from SECTION 4 markdown table.
 * @param {string} markdown
 * @returns {Array<{ severity: string, category: string, title: string, location: string, detail: string }>}
 */
export function parseConstructabilityFindings(markdown) {
  const text = String(markdown || '');
  const sectionMatch = text.match(/#\s*SECTION\s*4:[^\n]*\n([\s\S]*?)(?=\n#\s*SECTION\s*5:|$)/i);
  if (!sectionMatch) return [];

  const lines = sectionMatch[1].split('\n').map((l) => l.trim()).filter(Boolean);
  const tableLines = lines.filter((l) => l.includes('|') && !isTableDivider(l));
  if (tableLines.length < 2) return [];

  const header = splitTableRow(tableLines[0]).map((h) => h.toLowerCase());
  const idx = {
    severity: header.findIndex((h) => /severity/i.test(h)),
    category: header.findIndex((h) => /category/i.test(h)),
    location: header.findIndex((h) => /location/i.test(h)),
    title: header.findIndex((h) => /title/i.test(h)),
    detail: header.findIndex((h) => /detail/i.test(h)),
  };

  const findings = [];
  for (let i = 1; i < tableLines.length; i += 1) {
    const cols = splitTableRow(tableLines[i]);
    if (cols.length < 3) continue;

    const pick = (index, fallbackIndex) => {
      if (index >= 0 && cols[index]) return cols[index];
      if (fallbackIndex >= 0 && cols[fallbackIndex]) return cols[fallbackIndex];
      return '';
    };

    const severity = normalizeSeverity(pick(idx.severity, 1));
    const category = pick(idx.category, 2) || 'General';
    const location = pick(idx.location, 3) || 'N/A';
    const title = pick(idx.title, 4) || pick(idx.title, 0) || 'Constructability finding';
    const detail = pick(idx.detail, 5) || pick(idx.detail, -1) || title;

    findings.push({ severity, category, title, location, detail });
  }

  return findings.sort(
    (a, b) => (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9),
  );
}
