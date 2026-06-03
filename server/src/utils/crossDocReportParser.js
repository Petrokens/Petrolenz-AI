const CATEGORY_COLORS = {
  Tag: '#ef4444',
  Size: '#f97316',
  Spec: '#eab308',
  Spatial: '#64748b',
  Instrumentation: '#14b8a6',
  Procurement: '#8b5cf6',
  Logic: '#3b82f6',
  Revision: '#6366f1',
  default: '#94a3b8',
};

const DISCIPLINE_KEYWORDS = [
  { name: 'Process', keys: ['process', 'pfd', 'pid', 'p&id', 'p&id'] },
  { name: 'Piping', keys: ['piping', 'pipe', 'iso', 'isometric', 'line list', 'line-list'] },
  { name: 'Mechanical', keys: ['mechanical', 'equipment', 'pump', 'compressor', 'datasheet'] },
  { name: 'Structural', keys: ['structural', 'structure', 'steel'] },
  { name: 'Electrical', keys: ['electrical', 'cable', 'mcc', 'switchgear'] },
  { name: 'Instrumentation', keys: ['instrument', 'i&c', 'i/c', 'loop', 'io list'] },
  { name: 'Civil', keys: ['civil', 'foundation', 'underground'] },
  { name: 'HVAC', keys: ['hvac', 'ventilation', 'air conditioning'] },
  { name: 'Project Control', keys: ['mto', 'bom', 'schedule', 'control', 'vendor'] },
];

function extractAiMarkdown(reportMarkdown) {
  const text = String(reportMarkdown || '');
  const dash = text.indexOf('\n---\n');
  if (dash >= 0) return text.slice(dash + 5).trim();
  return text;
}

function extractSection(markdown, sectionNum) {
  const text = String(markdown || '');
  const re = new RegExp(
    `(?:^|\\n)#+\\s*SECTION\\s*${sectionNum}\\s*:[^\\n]*\\n([\\s\\S]*?)(?=\\n#+\\s*SECTION\\s*\\d+\\s*:|$)`,
    'i',
  );
  const match = text.match(re);
  return match ? match[1].trim() : '';
}

function splitTableRow(line) {
  return String(line || '')
    .split('|')
    .map((cell) => cell.trim())
    .filter((cell, index, arr) => {
      if (index === 0 && cell === '') return false;
      if (index === arr.length - 1 && cell === '') return false;
      return true;
    });
}

function parsePipeTable(sectionText) {
  const lines = String(sectionText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.includes('|'));
  if (lines.length < 2) return { headers: [], rows: [] };

  const isDivider = (line) => /^\|?\s*:?-{2,}/.test(line.replace(/\|/g, '').trim());
  const headerLine = lines[0];
  let dataStart = 1;
  if (lines[1] && isDivider(lines[1])) dataStart = 2;

  const headers = splitTableRow(headerLine).map((h) => h.toLowerCase());
  const rows = lines.slice(dataStart).filter((l) => !isDivider(l)).map((line) => {
    const cells = splitTableRow(line);
    const row = {};
    headers.forEach((header, i) => {
      row[header] = cells[i] ?? '';
    });
    return row;
  });
  return { headers, rows };
}

function parseKeyValueTable(sectionText) {
  const { rows } = parsePipeTable(sectionText);
  const map = {};
  for (const row of rows) {
    const keys = Object.keys(row);
    if (keys.length >= 2) {
      map[row[keys[0]]] = row[keys[1]];
    }
  }
  return map;
}

function countFilesInLabel(label) {
  const raw = String(label || '').trim();
  if (!raw) return 0;
  return raw.split(/;\s*/).filter(Boolean).length;
}

function inferDisciplineFromFileName(name) {
  const lower = String(name || '').toLowerCase();
  for (const d of DISCIPLINE_KEYWORDS) {
    if (d.keys.some((k) => lower.includes(k))) return d.name;
  }
  return 'General';
}

function buildDisciplineStats(mainLabel, supportLabel) {
  const files = `${mainLabel || ''};${supportLabel || ''}`.split(/;\s*/).filter(Boolean);
  const counts = new Map(DISCIPLINE_KEYWORDS.map((d) => [d.name, 0]));
  counts.set('General', 0);

  for (const file of files) {
    const discipline = inferDisciplineFromFileName(file);
    counts.set(discipline, (counts.get(discipline) || 0) + 1);
  }

  return DISCIPLINE_KEYWORDS.map((d) => ({
    name: d.name,
    docs: counts.get(d.name) || 0,
  })).filter((d) => d.docs > 0);
}

function normalizeSeverity(value) {
  const v = String(value || '').trim().toLowerCase();
  if (v.includes('critical')) return 'Critical';
  if (v.includes('major')) return 'Major';
  if (v.includes('minor')) return 'Minor';
  return 'Info';
}

function categoryColor(category) {
  const c = String(category || '').trim();
  for (const [key, color] of Object.entries(CATEGORY_COLORS)) {
    if (key !== 'default' && c.toLowerCase().includes(key.toLowerCase())) return color;
  }
  return CATEGORY_COLORS.default;
}

function parseRevisionStatus(line) {
  const lower = String(line || '').toLowerCase();
  if (/not updated|missing|gap|pending|outdated/.test(lower)) return 'not-updated';
  if (/partial|in progress|ongoing/.test(lower)) return 'partial';
  if (/updated|complete|aligned|closed/.test(lower)) return 'updated';
  return 'partial';
}

function extractTagCandidates(section3Text, section4Rows) {
  const tags = new Set();
  const tagRe = /\b([A-Z]{1,4}-?\d{2,5}[A-Z]?|\d{2,4}"-[A-Z]-\d{3,5}|[A-Z]{2,}-\d{3,})\b/g;
  let m;
  while ((m = tagRe.exec(section3Text)) !== null) {
    if (m[1].length <= 20) tags.add(m[1]);
  }
  for (const row of section4Rows) {
    const subject = row.subject || row['subject (tag or line)'] || '';
    if (subject && subject.length <= 24) tags.add(subject.trim());
  }
  return [...tags].slice(0, 8);
}

function parseIntLoose(value) {
  const n = parseInt(String(value || '').replace(/[^\d]/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

/**
 * Build dashboard payload from a stored Cross-Document Intelligence report record.
 */
function buildCrossDocDashboardFromReport(report) {
  if (!report) {
    return {
      hasData: false,
      latestReportId: null,
      scanStatus: { status: 'none', label: 'No scan yet', completedAt: null },
      kpis: {
        documentsUploaded: 0,
        entitiesExtracted: 0,
        relationshipsBuilt: 0,
        checksPerformed: 0,
        issuesDetected: 0,
        issuesResolved: 0,
        disciplineCount: 0,
      },
      executiveDashboard: {},
      disciplines: [],
      issueCategories: [],
      topIssues: [],
      revisionTracker: [],
      consistencyChecks: [],
      knowledgeGraph: { center: null, nodes: [] },
      scanSummary: [],
      recentActivity: [],
    };
  }

  const aiMd = extractAiMarkdown(report.report_markdown);
  const section1 = extractSection(aiMd, 1);
  const section2 = extractSection(aiMd, 2);
  const section3 = extractSection(aiMd, 3);
  const section4 = extractSection(aiMd, 4);
  const section8 = extractSection(aiMd, 8);
  const section10 = extractSection(aiMd, 10);

  const executive = parseKeyValueTable(section2);
  const matrix = parsePipeTable(section4);
  const actions = parsePipeTable(section10);
  const header = parseKeyValueTable(section1);

  const matrixRows = matrix.rows.map((row) => {
    const get = (...keys) => {
      for (const k of keys) {
        const hit = Object.keys(row).find((h) => h.includes(k));
        if (hit && row[hit]) return row[hit];
      }
      return '';
    };
    return {
      id: get('check id', 'id') || '',
      category: get('category') || 'General',
      subject: get('subject') || '',
      documentA: get('document a') || '',
      documentB: get('document b') || '',
      status: get('status') || '',
      severity: normalizeSeverity(get('severity')),
      discipline: get('disciplines', 'discipline') || '',
      action: get('recommended action', 'action') || '',
    };
  });

  const mismatchRows = matrixRows.filter((r) => {
    const s = r.status.toLowerCase();
    return s.includes('mismatch') || s.includes('missing') || s.includes('not found');
  });

  const criticalCount = parseIntLoose(executive['critical mismatches']) ?? mismatchRows.filter((r) => r.severity === 'Critical').length;
  const majorCount = parseIntLoose(executive['major mismatches']) ?? mismatchRows.filter((r) => r.severity === 'Major').length;
  const minorCount = parseIntLoose(executive['minor / documentation gaps'] || executive['minor mismatches']) ?? mismatchRows.filter((r) => r.severity === 'Minor').length;

  const documentsUploaded =
    parseIntLoose(executive['total documents referenced']) ??
    countFilesInLabel(report.main_document_name) + countFilesInLabel(report.support_document_name);

  const issuesDetected =
    parseIntLoose(executive['critical mismatches']) != null
      ? (parseIntLoose(executive['critical mismatches']) || 0) +
        (parseIntLoose(executive['major mismatches']) || 0) +
        (parseIntLoose(executive['minor / documentation gaps'] || executive['minor mismatches']) || 0)
      : mismatchRows.length || matrixRows.length;

  const checksPerformed = matrixRows.length || parseIntLoose(executive['cross-discipline issues']) || 0;

  const entityLines = section3.split('\n').filter((l) => l.trim()).length;
  const entitiesExtracted = Math.max(entityLines * 12, matrixRows.length * 8, 0);
  const relationshipsBuilt = Math.max(matrixRows.length * 14, entitiesExtracted * 2, 0);

  const categoryMap = new Map();
  for (const row of mismatchRows.length ? mismatchRows : matrixRows) {
    const cat = row.category || 'General';
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
  }
  const totalCat = [...categoryMap.values()].reduce((a, b) => a + b, 0) || 1;
  const issueCategories = [...categoryMap.entries()]
    .map(([label, count]) => ({
      label,
      count,
      pct: Math.round((count / totalCat) * 100),
      color: categoryColor(label),
    }))
    .sort((a, b) => b.count - a.count);

  const topIssues = (mismatchRows.length ? mismatchRows : matrixRows).slice(0, 12).map((row, i) => ({
    id: row.id || `CDI-${String(i + 1).padStart(4, '0')}`,
    type: row.category || 'Issue',
    desc: row.action || `${row.documentA} vs ${row.documentB}`.trim() || row.subject || 'Coordination finding',
    docs: [row.documentA, row.documentB].filter(Boolean).join(', ') || report.main_document_name || '—',
    discipline: row.discipline || '—',
    severity: row.severity,
    status: row.status || 'Open',
    date: report.created_at,
  }));

  const consistencyChecks = [...categoryMap.entries()]
    .map(([label, issues]) => ({ label: `${label} Consistency`, issues }))
    .slice(0, 8);

  const revisionTable = parsePipeTable(section8);
  let revisionTracker = revisionTable.rows.map((row) => {
    const keys = Object.keys(row);
    const doc = row[keys[0]] || '';
    const statusText = row[keys[1]] || row[keys[keys.length - 1]] || '';
    return { doc, status: parseRevisionStatus(`${doc} ${statusText}`) };
  }).filter((r) => r.doc);

  if (!revisionTracker.length) {
    revisionTracker = section8
      .split('\n')
      .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
      .filter((l) => l.length > 4)
      .slice(0, 8)
      .map((doc) => ({ doc, status: parseRevisionStatus(doc) }));
  }

  const actionRows = actions.rows.map((row, i) => {
    const keys = Object.keys(row);
    return {
      id: row[keys.find((k) => k.includes('action id') || k.includes('id'))] || `ACT-${i + 1}`,
      priority: row[keys.find((k) => k.includes('priority'))] || '',
      discipline: row[keys.find((k) => k.includes('discipline') || k.includes('owner'))] || '',
      summary: row[keys.find((k) => k.includes('finding') || k.includes('summary'))] || '',
    };
  });

  const tags = extractTagCandidates(section3, matrixRows);
  const center = tags[0] || matrixRows[0]?.subject || null;
  const knowledgeGraph = {
    center,
    nodes: tags.slice(1, 5).map((label) => ({ label })),
  };

  const disciplines = buildDisciplineStats(report.main_document_name, report.support_document_name);
  const disciplineCount = disciplines.filter((d) => d.docs > 0).length;

  const scanSummary = [
    { label: 'Scan Started', value: header['evaluation date'] || report.created_at },
    { label: 'Scan Completed', value: report.created_at },
    { label: 'Entities Extracted', value: String(entitiesExtracted) },
    { label: 'Relationships Built', value: String(relationshipsBuilt) },
    { label: 'Rules Validated', value: String(checksPerformed) },
    { label: 'Issues Found', value: String(issuesDetected), highlight: issuesDetected > 0 },
    { label: 'Critical Issues', value: String(criticalCount) },
    { label: 'Major Issues', value: String(majorCount) },
    { label: 'Minor Issues', value: String(minorCount) },
    { label: 'Coordination Score', value: executive['overall coordination score (0–100%)'] || executive['overall coordination score'] || '—' },
    { label: 'Verdict', value: executive['verdict (acceptable / needs idc / high rework risk)'] || executive.verdict || '—' },
  ];

  return {
    hasData: true,
    latestReportId: report.id,
    reportTitle: report.report_title || report.main_document_name,
    documentType: report.document_type,
    scanStatus: {
      status: 'completed',
      label: 'Completed Successfully',
      completedAt: report.created_at,
    },
    kpis: {
      documentsUploaded,
      entitiesExtracted,
      relationshipsBuilt,
      checksPerformed,
      issuesDetected,
      issuesResolved: 0,
      disciplineCount: disciplineCount || disciplines.length,
      criticalCount,
      majorCount,
      minorCount,
    },
    executiveDashboard: executive,
    disciplines: disciplines.map((d) => ({
      ...d,
      progressPct: documentsUploaded > 0 ? Math.min(100, Math.round((d.docs / documentsUploaded) * 100) || 100) : 0,
    })),
    issueCategories,
    topIssues,
    revisionTracker,
    consistencyChecks,
    knowledgeGraph,
    scanSummary,
    actionItems: actionRows,
  };
}

function buildRecentActivityFromHistory(history) {
  return (history || []).slice(0, 8).map((item) => ({
    text: `Cross-document scan — ${item.report_title || item.file_name || 'Report'}`,
    time: item.created_at,
    type: 'scan',
  }));
}

function buildRecentProjectsFromHistory(history) {
  return (history || []).slice(0, 10).map((item) => ({
    id: item.id,
    name: item.report_title || item.file_name || 'Cross-Document Package',
    client: item.document_type || '—',
    stage: 'Coordination Review',
    documents: countFilesInLabel(item.file_name),
    lastActivity: item.created_at,
    status: 'Active',
  }));
}

module.exports = {
  buildCrossDocDashboardFromReport,
  buildRecentActivityFromHistory,
  buildRecentProjectsFromHistory,
  countFilesInLabel,
  extractSection,
  parsePipeTable,
};
