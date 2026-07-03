const SEVERITY_RANK = { critical: 0, major: 1, high: 2, medium: 3, minor: 4, low: 5 };
const PRIORITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

function normalizeSeverity(value) {
  const v = String(value || '').trim().toLowerCase();
  if (v.startsWith('crit')) return 'critical';
  if (v.startsWith('maj')) return 'major';
  if (v.startsWith('high')) return 'high';
  if (v.startsWith('med')) return 'medium';
  if (v.startsWith('min')) return 'minor';
  if (v.startsWith('low')) return 'low';
  return 'medium';
}

function normalizePriority(value) {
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

function extractSection(markdown, sectionNumber) {
  const text = String(markdown || '');
  const re = new RegExp(
    `#\\s*SECTION\\s*${sectionNumber}:[^\\n]*\\n([\\s\\S]*?)(?=\\n#\\s*SECTION\\s*${sectionNumber + 1}:|$)`,
    'i',
  );
  const match = text.match(re);
  return match ? match[1] : '';
}

function parseTableSection(sectionBody, columnMatchers, rowMapper) {
  const lines = sectionBody.split('\n').map((l) => l.trim()).filter(Boolean);
  const tableLines = lines.filter((l) => l.includes('|') && !isTableDivider(l));
  if (tableLines.length < 2) return [];

  const header = splitTableRow(tableLines[0]).map((h) => h.toLowerCase());
  const idx = {};
  for (const [key, matcher] of Object.entries(columnMatchers)) {
    idx[key] = header.findIndex((h) => matcher.test(h));
  }

  const rows = [];
  for (let i = 1; i < tableLines.length; i += 1) {
    const cols = splitTableRow(tableLines[i]);
    if (cols.length < 2) continue;
    const pick = (index, fallbackIndex) => {
      if (index >= 0 && cols[index]) return cols[index];
      if (fallbackIndex >= 0 && cols[fallbackIndex]) return cols[fallbackIndex];
      return '';
    };
    rows.push(rowMapper(cols, pick, idx));
  }
  return rows;
}

/**
 * Parse change detection rows from SECTION 4 markdown table.
 * @param {string} markdown
 * @returns {Array<{ type: string, item: string, from: string, to: string, severity: string }>}
 */
export function parseRevisionImpactChanges(markdown) {
  const section = extractSection(markdown, 4);
  if (!section) return [];

  const changes = parseTableSection(
    section,
    {
      type: /change type|type/i,
      item: /^item$/i,
      from: /from|baseline/i,
      to: /to|updated/i,
      severity: /severity/i,
    },
    (cols, pick, idx) => ({
      type: pick(idx.type, 1) || 'Other',
      item: pick(idx.item, 2) || pick(idx.item, 0) || 'Change item',
      from: pick(idx.from, 3) || 'N/A',
      to: pick(idx.to, 4) || 'N/A',
      severity: normalizeSeverity(pick(idx.severity, 5)),
    }),
  );

  return changes.sort(
    (a, b) => (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9),
  );
}

/**
 * Parse impacted deliverables from SECTION 8 markdown table.
 * @param {string} markdown
 * @returns {Array<{ discipline: string, deliverable: string, action: string, priority: string, owner: string }>}
 */
export function parseRevisionImpactDeliverables(markdown) {
  const section = extractSection(markdown, 8);
  if (!section) return [];

  const deliverables = parseTableSection(
    section,
    {
      discipline: /discipline/i,
      deliverable: /deliverable/i,
      action: /action|required/i,
      priority: /priority/i,
      owner: /owner/i,
    },
    (cols, pick, idx) => ({
      discipline: pick(idx.discipline, 0) || 'General',
      deliverable: pick(idx.deliverable, 1) || 'Deliverable',
      action: pick(idx.action, 2) || 'Review and update',
      priority: normalizePriority(pick(idx.priority, 3)),
      owner: pick(idx.owner, 4) || 'TBD',
    }),
  );

  return deliverables.sort(
    (a, b) => (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9),
  );
}

export function parseRevisionImpactReport(markdown) {
  return {
    changes: parseRevisionImpactChanges(markdown),
    deliverables: parseRevisionImpactDeliverables(markdown),
  };
}
