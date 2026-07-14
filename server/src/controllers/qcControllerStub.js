const crypto = require('crypto');
const {
  resolveProcessDocumentType,
  inferPackageFileTypesLabel,
} = require('../utils/inferPackageFileTypes');
const { extractTextFromFile } = require('../services/documentTextService');
const { streamProcessReportPdf } = require('../services/processReportPdfService');
const { generateProcessQcReport } = require('../services/openaiService');
const processReportRepo = require('../db/repositories/processReportRepository');
const userRepo = require('../db/repositories/userRepository');
const {
  extractStructuredFromMarkdown,
  applyDocumentTypeToCoverSheet,
  patchMarkdownDocumentType,
} = require('../utils/tbeReportStructured');
const { mapWithConcurrency } = require('../utils/asyncPool');
const { applyDocumentTextBudget, extractionModeForWorkflow } = require('../utils/textBudget');
const {
  isTbeTqReport,
  isCrossDocReport,
  isConstructabilityReport,
  isRevisionImpactReport,
} = require('../utils/reportWorkspace');
const {
  buildCrossDocDashboardFromReport,
  buildRecentActivityFromHistory,
  buildRecentProjectsFromHistory,
} = require('../utils/crossDocReportParser');

const EXTRACTION_CONCURRENCY = Number(process.env.EXTRACTION_CONCURRENCY || 4);

const processReports = new Map();
const REPORT_ENGINE_BANNER = [
  'PETROLENS QA/QC REPORT ENGINE',
  'WITH INTEGRATED 4000-RULE ENGINEERING QA RULE',
  'LIBRARY',
];
const REPORT_ENGINE_BANNER_TBE_TQ = [
  'PETROLENS TBE & TQ REPORT ENGINE',
  'TECHNICAL BID EVALUATION & TECHNICAL QUERY WORKFLOW',
  'BID / PROPOSAL AND TECHNICAL CORRESPONDENCE REVIEW',
];
const REPORT_ENGINE_BANNER_TBE = [
  'PETROLENS TBE REPORT ENGINE',
  'PHASE 1 — TECHNICAL BID EVALUATION',
  'COMPLIANCE MATRIX, DEVIATIONS, SUMMARY (NO TQ/CQ IN THIS FILE)',
];
const REPORT_ENGINE_BANNER_TQ = [
  'PETROLENS TQ REPORT ENGINE',
  'PHASE 2 — TECHNICAL & COMMERCIAL QUERIES',
  'VENDOR TQ / CQ LISTS LINKED TO PRIOR TBE',
];
const REPORT_ENGINE_BANNER_CROSS_DOC = [
  'PETROLENS CROSS-DOCUMENT INTELLIGENCE ENGINE',
  'ENGINEERING COORDINATION INTELLIGENCE',
  'ONE ENGINEERING TRUTH ACROSS ALL PROJECT DOCUMENTS',
];
const REPORT_ENGINE_BANNER_CONSTRUCTABILITY = [
  'PETROLENS CONSTRUCTABILITY REVIEW ENGINE',
  'CONSTRUCTION REVIEW INTELLIGENCE (CRI)',
  'SITE BUILDABILITY & EXECUTION READINESS',
];
const REPORT_ENGINE_BANNER_REVISION_IMPACT = [
  'PETROLENS REVISION IMPACT ANALYZER',
  'REVISION IMPACT INTELLIGENCE (RII)',
  'BASELINE VS UPDATED ENGINEERING COMPARISON',
];
const REPORT_FOOTER_BLOCK = (generatedAtIso, workflow) => {
  const engineLine =
    workflow === 'tbe'
      ? '**Report Engine:** Petrolenz TBE Report Engine v1.0 | Workflow: Phase 1 — Technical bid evaluation only'
      : workflow === 'tq'
        ? '**Report Engine:** Petrolenz TQ Report Engine v1.0 | Workflow: Phase 2 — Technical & commercial queries'
        : workflow === 'tbe_tq'
          ? '**Report Engine:** Petrolenz TBE & TQ Report Engine v1.0 | Workflow: Technical bid evaluation & technical query resolution'
          : workflow === 'cross_doc'
            ? '**Report Engine:** Petrolenz Cross-Document Intelligence Engine v1.0 | Workflow: Interdisciplinary coordination & consistency'
            : workflow === 'constructability'
              ? '**Report Engine:** Petrolenz Constructability Review Engine v1.0 | Workflow: Site buildability & construction readiness'
              : workflow === 'revision_impact'
                ? '**Report Engine:** Petrolenz Revision Impact Analyzer v1.0 | Workflow: Baseline vs updated revision comparison'
                : '**Report Engine:** Petrolens QA/QC Report Engine v4.2 | Rule Library: 4,000 Rules | Batch Execution: 40/40';
  return [
    '---',
    '',
    `**Report Generated:** ${toHumanDateTime(generatedAtIso)}`,
    engineLine,
    '**Confidentiality:** Project-Sensitive | Distribution: Authorized Personnel Only',
    '',
    '---',
  ].join('\n');
};

function normalizeWorkflow(value) {
  const v = String(value || '').trim().toLowerCase().replace(/-/g, '_');
  if (v === 'tbe_tq' || v === 'tbetq') return 'tbe_tq';
  if (v === 'tgi_tbr' || v === 'tgitbr') return 'tbe_tq';
  if (v === 'cross_doc' || v === 'crossdoc' || v === 'cross_document') return 'cross_doc';
  if (v === 'constructability' || v === 'cri' || v === 'constructability_review') return 'constructability';
  if (v === 'revision_impact' || v === 'rii' || v === 'revision_impact_analyzer') return 'revision_impact';
  if (v === 'tbe' || v === 'tbe_only') return 'tbe';
  if (v === 'tq' || v === 'tq_only') return 'tq';
  return 'qaqc';
}

function inferReportCategory(documentType) {
  const dt = String(documentType || '').trim();
  if (/piping/i.test(dt)) return 'Piping';
  if (/pipeline/i.test(dt)) return 'Pipeline';
  if (/instrument/i.test(dt)) return 'Instrumentation';
  if (/telecom/i.test(dt)) return 'Telecom';
  if (/hvac/i.test(dt)) return 'HVAC';
  if (/hse/i.test(dt)) return 'HSE';
  if (/civil/i.test(dt) || /structural/i.test(dt)) return 'Civil & Structural';
  if (/rotating/i.test(dt)) return 'Mechanical - Rotating';
  if (/static/i.test(dt) || /vessel|exchanger|tank/i.test(dt)) return 'Mechanical - Static';
  if (/electrical|sld|motor control|cable/i.test(dt)) return 'Electrical';
  if (/mechanical/i.test(dt)) return 'Mechanical';
  return 'Process';
}

function normalizeProvidedReportCategory(reportCategoryOverride) {
  const v = String(reportCategoryOverride || '').trim().toLowerCase();
  if (!v) return '';
  if (v === 'piping') return 'Piping';
  if (v === 'process') return 'Process';
  if (v === 'pipeline') return 'Pipeline';
  if (v === 'general' || v === 'general-discipline') return 'General Discipline';
  if (v === 'instrumentation' || v === 'i&c' || v === 'i/c') return 'Instrumentation';
  if (v === 'telecom') return 'Telecom';
  if (v === 'hvac') return 'HVAC';
  if (v === 'hse') return 'HSE';
  if (v === 'electrical') return 'Electrical';
  if (v === 'mechanical-rotating' || v === 'mechanical_rotating' || v === 'rotating') {
    return 'Mechanical - Rotating';
  }
  if (v === 'mechanical-static' || v === 'mechanical_static' || v === 'static') {
    return 'Mechanical - Static';
  }
  if (v === 'mechanical') return 'Mechanical';
  if (v === 'civil-structural' || v === 'civil' || v === 'structural') return 'Civil & Structural';
  if (/tbe|procurement|tq/i.test(v)) return String(reportCategoryOverride || '').trim();
  if (/constructability|cri/i.test(v)) return 'Constructability Review';
  if (/revision.?impact|rii/i.test(v)) return 'Revision Impact';
  return String(reportCategoryOverride || '').trim();
}

function parseConstructabilityContext(body = {}) {
  return {
    projectStage: String(body.constructabilityStage || body.projectStage || '').trim(),
    projectRef: String(body.constructabilityProjectRef || body.projectRef || '').trim(),
    docGroup: String(body.constructabilityDocGroup || body.docGroup || '').trim(),
    enabledChecks: String(body.constructabilityChecks || body.enabledChecks || '').trim(),
  };
}

/**
 * Hint used by OCR/vision — must include plot plan / layout keywords for drawing profile.
 * Stored documentType stays file-format based; this is extraction-only.
 */
function resolveConstructabilityExtractionHint(constructabilityContext = {}, fileName = '', documentType = '') {
  const group = String(constructabilityContext.docGroup || '').toLowerCase();
  const checks = String(constructabilityContext.enabledChecks || '').toLowerCase();
  const name = String(fileName || '').toLowerCase();
  const parts = [
    'constructability review',
    'engineering drawing',
    'scanned plot layout',
    'plot plan',
    'site layout drawing',
    'equipment layout',
  ];

  if (
    /layout|3d|plot/.test(group) ||
    /plot[\s_-]?plan|equipment[\s_-]?layout|area[\s_-]?layout|\bga\b|general[\s_-]?arrangement/.test(name)
  ) {
    parts.push(
      'crane access roads',
      'laydown and lift zones',
    );
  }
  if (/piping|iso/.test(group) || /isometric|piping|\biso\b/.test(name)) {
    parts.push('piping isometric drawing', 'weld access');
  }
  if (/structural|steel/.test(group) || /structural|steel|platform/.test(name)) {
    parts.push('structural steel drawing', 'platform access');
  }
  if (/construction|crane|lift|workpack/.test(group) || /lift|crane|workpack|erection/.test(name)) {
    parts.push('lifting plan', 'erection workpack', 'crane study');
  }
  if (/vendor|equipment/.test(group) || /vendor|\bga\b|datasheet/.test(name)) {
    parts.push('vendor GA drawing', 'equipment envelope');
  }
  if (/civil|road|access/.test(group) || /civil|road|underground/.test(name)) {
    parts.push('civil access drawing', 'road and underground layout');
  }
  if (/crane|access|maint|welding|erection/.test(checks)) {
    parts.push('constructability spatial clearances');
  }
  if (documentType) parts.push(String(documentType));
  return parts.join(' ');
}

function parseRevisionImpactContext(body = {}) {
  return {
    projectStage: String(body.revisionImpactStage || body.projectStage || '').trim(),
    projectRef: String(body.revisionImpactProjectRef || body.projectRef || '').trim(),
    comparisonMode: String(body.revisionImpactComparisonMode || body.comparisonMode || '').trim(),
    disciplines: String(body.revisionImpactDisciplines || body.disciplines || '').trim(),
  };
}

function newId() {
  return crypto.randomBytes(8).toString('hex');
}

function toHumanDateTime(dateInput) {
  const dt = dateInput ? new Date(dateInput) : new Date();
  const day = String(dt.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[dt.getMonth()];
  const year = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${day}-${month}-${year} ${hh}:${mm} UTC`;
}

function extractScoreFromMarkdown(markdown) {
  const scoreMatch = String(markdown || '').match(/(?:final\s+qc\s+score|qc\s+score)[^\d]{0,20}(\d{1,3})/i);
  if (!scoreMatch) return null;
  const score = Number(scoreMatch[1]);
  if (Number.isNaN(score)) return null;
  return Math.max(0, Math.min(score, 100));
}

async function buildProcessReport({
  documentType,
  reportCategoryOverride,
  mainFiles,
  supportFiles,
  checkedByUserId,
  onProgress,
  workflow: workflowInput,
  tbePriorMarkdown: tbePriorMarkdownInput,
  constructabilityContext: constructabilityContextInput,
  revisionImpactContext: revisionImpactContextInput,
}) {
  const workflow = normalizeWorkflow(workflowInput);
  const tbePriorMarkdown = String(tbePriorMarkdownInput || '').trim();
  const constructabilityContext = constructabilityContextInput || {};
  const revisionImpactContext = revisionImpactContextInput || {};
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };

  const reportCategory =
    normalizeProvidedReportCategory(reportCategoryOverride) || inferReportCategory(documentType);

  const mains = Array.isArray(mainFiles) ? mainFiles.filter(Boolean) : [];
  const supports = Array.isArray(supportFiles) ? supportFiles.filter(Boolean) : [];
  documentType = resolveProcessDocumentType(documentType, mains, supports, workflow);

  if (!mains.length) {
    throw new Error('At least one main project document is required.');
  }

  const extractionMode = extractionModeForWorkflow(workflow);
  const isTbeWorkflow = workflow === 'tbe_tq' || workflow === 'tbe' || workflow === 'tq';
  if (extractionMode === 'tbe_fast') {
    emit(
      `Fast extraction enabled (parallel up to ${EXTRACTION_CONCURRENCY} files; OCR capped; vision skipped on bulk package).`,
    );
  } else if (isTbeWorkflow) {
    emit(
      `TBE & TQ full document scan enabled (OCR + vision on every file; parallel up to ${EXTRACTION_CONCURRENCY} files) → AI engine.`,
    );
  } else if (workflow === 'constructability') {
    emit(
      `Constructability full OCR + vision mode (plot plan / layout drawing scanner; parallel up to ${EXTRACTION_CONCURRENCY} files).`,
    );
  } else {
    emit(`Full extraction mode (parallel up to ${EXTRACTION_CONCURRENCY} files).`);
  }

  const extractOne = async (file, role, index, total) => {
    const label = role === 'main' ? 'main' : 'support';
    emit(`Extracting text from ${label} document ${index + 1}/${total}: ${file.originalname}...`);
    const documentTypeHint =
      workflow === 'constructability'
        ? resolveConstructabilityExtractionHint(constructabilityContext, file.originalname, documentType)
        : documentType;
    if (workflow === 'constructability') {
      emit(`[${label} ${index + 1}] OCR profile hint: plot plan / layout drawing scanner`);
    }
    const chunk = await extractTextFromFile(
      file,
      (line) => emit(`[${label} ${index + 1}] ${line}`),
      { mode: extractionMode, documentTypeHint },
    );
    return {
      name: file.originalname,
      role,
      text: String(chunk || ''),
    };
  };

  const [mainChunks, supportChunks] = await Promise.all([
    mapWithConcurrency(mains, EXTRACTION_CONCURRENCY, (file, i) =>
      extractOne(file, 'main', i, mains.length),
    ),
    mapWithConcurrency(supports, EXTRACTION_CONCURRENCY, (file, i) =>
      extractOne(file, 'support', i, supports.length),
    ),
  ]);

  let budgetedParts = [...mainChunks, ...supportChunks];
  // Cap LLM payload after full OCR/vision so large bid packages still fit model limits.
  if ((extractionMode === 'tbe_fast' || isTbeWorkflow || workflow === 'constructability') && budgetedParts.length) {
    const budget = applyDocumentTextBudget(budgetedParts, { onProgress: emit });
    budgetedParts = budget.parts;
  }

  const mainTextParts = budgetedParts
    .filter((p) => p.role === 'main')
    .map((p) => `\n\n--- SOURCE FILE: ${p.name} ---\n\n${p.text}`);
  const mainText = mainTextParts.join('');
  const mainNames = mains.map((m) => m.originalname);
  const mainDocumentLabel = mainNames.join('; ');
  const formatNumberedDocList = (names) => {
    if (!names.length) return 'Not provided';
    return names.map((name, idx) => `${idx + 1}. ${name}`).join('\n');
  };
  const mainDocumentListMarkdown = formatNumberedDocList(mainNames);
  emit(`Main document(s) parsed (${mainText?.length || 0} chars total from ${mains.length} file(s)).`);

  if (!String(mainText || '').trim()) {
    throw new Error(
      'No readable text could be extracted from the uploaded package. Use text-based PDFs/Word/Excel, or reduce scanned-only drawings.',
    );
  }

  const supportParts = budgetedParts.filter((p) => p.role === 'support');
  const supportText = supportParts
    .map((p) => `\n\n--- SUPPORT FILE: ${p.name} ---\n\n${p.text}`)
    .join('');
  const supportNames = supports.map((f) => f.originalname);
  if (supports.length) {
    emit(`Support document(s) parsed (${supportText.length} chars from ${supports.length} file(s)).`);
  }
  const supportDocumentNameJoined = supportNames.join('; ');
  const supportDocumentListMarkdown = formatNumberedDocList(supportNames);

  if (workflow === 'tq' && tbePriorMarkdown.length < 80) {
    throw new Error('TQ phase requires prior TBE output. Run TBE (phase 1) first.');
  }

  emit(
    isTbeWorkflow
      ? 'All documents scanned. Sending extracted package to Petrolenz TBE & TQ AI engine...'
      : 'Preparing AI & 4000 Rule Engine LLM payload...',
  );
  let aiPulseCount = 0;
  const aiPulseTimer = setInterval(() => {
    aiPulseCount += 1;
    emit(`AI engine is reviewing document context... (${aiPulseCount * 5}s)`);
  }, 5000);

  let aiMarkdown = '';
  try {
    aiMarkdown = await generateProcessQcReport({
      documentType,
      mainDocumentName: mainDocumentLabel,
      supportDocumentName: supportDocumentNameJoined,
      mainText,
      supportText,
      onProgress: emit,
      workflow,
      tbePriorMarkdown,
      constructabilityContext,
      revisionImpactContext,
    });
  } finally {
    clearInterval(aiPulseTimer);
  }
  emit('AI response received. Building structured report...');

  const generatedAtIso = new Date().toISOString();
  const footerBlock = REPORT_FOOTER_BLOCK(generatedAtIso, workflow);

  // Keep disclaimer section produced by AI, then append fixed final footer block.
  let aiMarkdownWithFooter = `${String(aiMarkdown || '').trim()}\n\n${footerBlock}`;
  if (workflow === 'tbe_tq' || workflow === 'tbe' || workflow === 'tq') {
    aiMarkdownWithFooter = patchMarkdownDocumentType(aiMarkdownWithFooter, documentType);
  }

  const bannerLines =
    workflow === 'cross_doc'
      ? REPORT_ENGINE_BANNER_CROSS_DOC
      : workflow === 'constructability'
        ? REPORT_ENGINE_BANNER_CONSTRUCTABILITY
        : workflow === 'revision_impact'
          ? REPORT_ENGINE_BANNER_REVISION_IMPACT
          : workflow === 'tbe_tq'
          ? REPORT_ENGINE_BANNER_TBE_TQ
          : workflow === 'tbe'
            ? REPORT_ENGINE_BANNER_TBE
            : workflow === 'tq'
              ? REPORT_ENGINE_BANNER_TQ
              : REPORT_ENGINE_BANNER;
  const reportTitleSuffix =
    workflow === 'cross_doc'
      ? 'Cross-Document Intelligence Report'
      : workflow === 'constructability'
        ? 'Constructability Review Report'
        : workflow === 'revision_impact'
          ? 'Revision Impact Report'
          : workflow === 'tq'
        ? 'TQ Report'
        : workflow === 'tbe'
          ? 'TBE Report'
          : workflow === 'tbe_tq'
            ? 'TBE & TQ Report'
            : 'QA/QC Report';

  const reportHeading =
    workflow === 'tbe_tq' || workflow === 'tbe' || workflow === 'tq' || workflow === 'cross_doc' || workflow === 'constructability' || workflow === 'revision_impact'
      ? `# ${reportTitleSuffix}`
      : `# ${reportCategory} ${reportTitleSuffix}`;

  const report_markdown = [
    `# ${bannerLines[0]}`,
    `# ${bannerLines[1]}`,
    `# ${bannerLines[2]}`,
    '',
    reportHeading,
    '',
    `**Document type:** ${documentType}`,
    `**Main document(s):**`,
    mainDocumentListMarkdown,
    `**Support document(s):**`,
    supportDocumentListMarkdown,
    `**Generated at:** ${generatedAtIso}`,
    '',
    '---',
    '',
    aiMarkdownWithFooter,
    '',
  ].join('\n');

  emit('Saving report in database...');
  const id = newId();
  const createdAt = new Date().toISOString();
  let report_structured =
    workflow === 'tbe_tq' ? extractStructuredFromMarkdown(aiMarkdownWithFooter) : null;
  if (report_structured && (workflow === 'tbe_tq' || workflow === 'tbe' || workflow === 'tq')) {
    report_structured = applyDocumentTypeToCoverSheet(report_structured, documentType);
  }
  const report_title =
    report_structured?.meta?.project && report_structured?.meta?.package
      ? `${report_structured.meta.project} — ${report_structured.meta.package}`
      : workflow === 'constructability' && constructabilityContext.projectRef
        ? `${constructabilityContext.projectRef} — Constructability Review`
        : workflow === 'revision_impact' && revisionImpactContext.projectRef
          ? `${revisionImpactContext.projectRef} — Revision Impact`
          : workflow === 'tbe_tq' || workflow === 'tbe' || workflow === 'tq'
            ? reportTitleSuffix
            : workflow === 'cross_doc' || workflow === 'constructability' || workflow === 'revision_impact'
            ? reportTitleSuffix
            : `${reportCategory} ${reportTitleSuffix}`;
  const record = {
    id,
    document_type: documentType,
    main_document_name: mainDocumentLabel,
    support_document_name: supportDocumentNameJoined,
    checked_by_user_id: checkedByUserId,
    report_markdown,
    report_structured,
    workflow,
    report_title,
    created_at: createdAt,
  };
  processReports.set(id, record);
  await processReportRepo.create(record);
  emit(`Report persisted successfully. Report ID: ${id}`);

  return record;
}

exports.evaluateChecklist = async (req, res) => {
  return res.status(200).json({
    ok: true,
    message: 'QC analyze endpoint is available. No analysis implementation wired yet.',
  });
};

exports.reviewChecklistDetail = async (req, res) => {
  const checklistTitle = String(req.body?.checklistTitle || '').trim();
  const department = String(req.body?.department || '').trim();
  const mode = String(req.body?.mode || 'chat').trim();
  const userNote = String(req.body?.userNote || '').trim();
  const hasFile = Boolean(req.file);

  if (mode === 'document' && !hasFile) {
    return res.status(400).json({ error: 'Document review requires a file upload.' });
  }

  if (mode === 'chat') {
    return res.status(200).json({
      mode: 'chat',
      summary: userNote || `Chat mode active for ${checklistTitle || 'checklist'} (${department || 'general'}).`,
    });
  }

  return res.status(200).json({
    mode: 'document',
    score: 80,
    passed: 16,
    failed: 4,
    summary:
      `QC review stub for ${checklistTitle || 'checklist'} (${department || 'general'}). ` +
      (hasFile ? `File received: ${req.file.originalname}.` : ''),
    findings: [
      'Stub finding: Verify title block, revision, and approval signatures.',
      'Stub finding: Confirm applicable standards list is present and consistent.',
    ],
  });
};

exports.generateProcessReport = async (req, res) => {
  try {
    const reportCategoryOverride = String(req.body?.reportCategory || '').trim();
    const workflow = normalizeWorkflow(req.body?.workflow);
    const tbePriorMarkdown = String(req.body?.tbePriorMarkdown || '');
    const constructabilityContext = parseConstructabilityContext(req.body);
    const revisionImpactContext = parseRevisionImpactContext(req.body);
    const mainFiles = req.files?.mainDocument || [];
    const supportFiles = req.files?.supportDocument || [];
    const documentType = resolveProcessDocumentType(
      req.body?.documentType,
      mainFiles,
      supportFiles,
      workflow,
    );

    if (!mainFiles.length) {
      return res.status(400).json({ error: 'Main project document is required.' });
    }
    if (workflow === 'revision_impact' && !supportFiles.length) {
      return res.status(400).json({ error: 'Updated revision document is required for revision impact analysis.' });
    }

    const checkedByUserId = String(req.user?.user_id || '').trim();
    const record = await buildProcessReport({
      documentType,
      reportCategoryOverride,
      mainFiles,
      supportFiles,
      checkedByUserId,
      workflow,
      tbePriorMarkdown,
      constructabilityContext,
      revisionImpactContext,
    });

    return res.status(200).json({ report: record });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to generate process QA/QC report.',
      details: error.message,
    });
  }
};

exports.generateProcessReportStream = async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const sendEvent = (event, payload) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const reportCategoryOverride = String(req.body?.reportCategory || '').trim();
    const workflow = normalizeWorkflow(req.body?.workflow);
    const tbePriorMarkdown = String(req.body?.tbePriorMarkdown || '');
    const constructabilityContext = parseConstructabilityContext(req.body);
    const revisionImpactContext = parseRevisionImpactContext(req.body);
    const mainFiles = req.files?.mainDocument || [];
    const supportFiles = req.files?.supportDocument || [];
    const checkedByUserId = String(req.user?.user_id || '').trim();
    const documentType = resolveProcessDocumentType(
      req.body?.documentType,
      mainFiles,
      supportFiles,
      workflow,
    );

    if (!mainFiles.length) {
      sendEvent('error', { message: 'Main project document is required.' });
      sendEvent('done', { ok: false });
      return res.end();
    }
    if (workflow === 'revision_impact' && !supportFiles.length) {
      sendEvent('error', { message: 'Updated revision document is required for revision impact analysis.' });
      sendEvent('done', { ok: false });
      return res.end();
    }

    sendEvent('log', { line: 'Initializing generation request...' });
    sendEvent('log', { line: `Document type: ${documentType}` });
    sendEvent('log', {
      line: `Project document(s) (${mainFiles.length}): ${mainFiles.map((m) => m.originalname).join(', ')}`,
    });
    sendEvent('log', {
      line:
        supportFiles.length > 0
          ? `Support document(s) (${supportFiles.length}): ${supportFiles.map((s) => s.originalname).join(', ')}`
          : 'Support document(s): Not provided',
    });
    sendEvent('log', {
      line:
        workflow === 'tq'
          ? 'Submitting request to TQ engine (phase 2)...'
          : workflow === 'tbe'
            ? 'Submitting request to TBE engine (phase 1)...'
            : workflow === 'tbe_tq'
              ? 'Submitting request to TBE & TQ engine...'
              : workflow === 'cross_doc'
                ? 'Submitting request to Cross-Document Intelligence engine...'
                : workflow === 'constructability'
                  ? 'Submitting request to Constructability Review engine...'
                  : workflow === 'revision_impact'
                    ? 'Submitting request to Revision Impact Analyzer...'
                    : 'Submitting request to QA/QC engine...',
    });

    const record = await buildProcessReport({
      documentType,
      reportCategoryOverride,
      mainFiles,
      supportFiles,
      checkedByUserId,
      onProgress: (line) => sendEvent('log', { line }),
      workflow,
      tbePriorMarkdown,
      constructabilityContext,
      revisionImpactContext,
    });

    // Send ID only over SSE
    sendEvent('report', {
      reportId: record.id,
      report: {
        id: record.id,
        document_type: record.document_type,
        main_document_name: record.main_document_name,
        report_title: record.report_title || '',
        workflow: record.workflow || '',
        created_at: record.created_at,
        has_structured: Boolean(record.report_structured),
      },
    });
    sendEvent('done', { ok: true });
    return res.end();
  } catch (error) {
    sendEvent('error', {
      message: error?.message || 'Failed to generate process QA/QC report.',
    });
    sendEvent('done', { ok: false });
    return res.end();
  }
};

exports.getProcessReportById = async (req, res) => {
  const id = String(req.params?.id || '');
  let record = processReports.get(id);
  if (!record) {
    record = await processReportRepo.findById(id);
  }
  if (!record) return res.status(404).json({ error: 'Report not found' });
  return res.status(200).json({ report: record });
};

function ownerFilterForRequest(req) {
  const userId = String(req.user?.user_id || '').trim();
  const isPrivileged = Number(req.user?.role_id) === 1;
  if (!isPrivileged && userId) return { checked_by_user_id: userId };
  return {};
}

exports.getReportDashboardStats = async (req, res) => {
  try {
    const owner = ownerFilterForRequest(req);
    const [tbeTqTotal, crossDocTotal, qaqcTotal] = await Promise.all([
      processReportRepo.countWithFilter(owner, processReportRepo.TBE_TQ_SQL_FILTER),
      processReportRepo.countWithFilter(owner, processReportRepo.CROSS_DOC_SQL_FILTER),
      processReportRepo.countWithFilter(owner, processReportRepo.QA_QC_SQL_FILTER),
    ]);
    return res.status(200).json({ qaqcTotal, tbeTqTotal, crossDocTotal });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch report counts.',
      details: error.message,
    });
  }
};

exports.getCrossDocReportHistory = async (req, res) => {
  try {
    const reports = (
      await processReportRepo.findWithFilter({}, processReportRepo.CROSS_DOC_SQL_FILTER, { limit: 150 })
    )
      .filter(isCrossDocReport)
      .slice(0, 100);

    const userIds = [...new Set(reports.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await userRepo.findByUserIds(userIds) : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = reports.map((item) => ({
      id: item.id,
      document_type:
        item.document_type && !/^document upload$/i.test(item.document_type)
          ? item.document_type
          : 'Cross-Document Intelligence',
      file_name: item.main_document_name || 'Unknown',
      report_title: item.report_title || item.main_document_name || 'Cross-Document Intelligence Report',
      checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch Cross-Document Intelligence report history.',
      details: error.message,
    });
  }
};

exports.getConstructabilityReportHistory = async (req, res) => {
  try {
    const owner = ownerFilterForRequest(req);
    const reports = (
      await processReportRepo.findWithFilter(owner, processReportRepo.CONSTRUCTABILITY_SQL_FILTER, { limit: 150 })
    )
      .filter(isConstructabilityReport)
      .slice(0, 100);

    const userIds = [...new Set(reports.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await userRepo.findByUserIds(userIds) : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = reports.map((item) => ({
      id: item.id,
      document_type:
        item.document_type && !/^document upload$/i.test(item.document_type)
          ? item.document_type
          : 'Constructability Review',
      file_name: item.main_document_name || 'Unknown',
      report_title: item.report_title || item.main_document_name || 'Constructability Review Report',
      checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch Constructability Review report history.',
      details: error.message,
    });
  }
};

exports.getRevisionImpactReportHistory = async (req, res) => {
  try {
    const owner = ownerFilterForRequest(req);
    const reports = (
      await processReportRepo.findWithFilter(owner, processReportRepo.REVISION_IMPACT_SQL_FILTER, { limit: 150 })
    )
      .filter(isRevisionImpactReport)
      .slice(0, 100);

    const userIds = [...new Set(reports.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await userRepo.findByUserIds(userIds) : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = reports.map((item) => ({
      id: item.id,
      document_type:
        item.document_type && !/^document upload$/i.test(item.document_type)
          ? item.document_type
          : 'Revision Impact',
      file_name: item.main_document_name || 'Unknown',
      report_title: item.report_title || item.main_document_name || 'Revision Impact Report',
      checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch Revision Impact report history.',
      details: error.message,
    });
  }
};

exports.getCrossDocDashboard = async (req, res) => {
  try {
    const owner = ownerFilterForRequest(req);
    const reportId = String(req.query?.reportId || '').trim();

    let latest = null;
    if (reportId) {
      latest = await processReportRepo.findById(reportId);
      if (latest && owner.checked_by_user_id && latest.checked_by_user_id !== owner.checked_by_user_id) {
        latest = null;
      }
      if (latest && !isCrossDocReport(latest)) latest = null;
    }
    if (!latest) {
      latest = await processReportRepo.findOneWithFilter(owner, processReportRepo.CROSS_DOC_SQL_FILTER);
      if (latest && !isCrossDocReport(latest)) latest = null;
    }

    const historyRows = (
      await processReportRepo.findWithFilter(owner, processReportRepo.CROSS_DOC_SQL_FILTER, { limit: 100 })
    ).filter(isCrossDocReport);

    const history = historyRows.map((item) => ({
      id: item.id,
      document_type: item.document_type || 'Cross-Document Intelligence',
      file_name: item.main_document_name || 'Unknown',
      report_title: item.report_title || item.main_document_name || 'Cross-Document Intelligence Report',
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));

    const dashboard = buildCrossDocDashboardFromReport(latest);
    dashboard.recentActivity = buildRecentActivityFromHistory(history);
    dashboard.recentProjects = buildRecentProjectsFromHistory(history);
    dashboard.reports = history;
    dashboard.totalReports = history.length;

    return res.status(200).json(dashboard);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to build Cross-Document Intelligence dashboard.',
      details: error.message,
    });
  }
};

exports.getTbeReportHistory = async (req, res) => {
  try {
    const reports = (
      await processReportRepo.findWithFilter({}, processReportRepo.TBE_TQ_SQL_FILTER, { limit: 150 })
    )
      .filter(isTbeTqReport)
      .slice(0, 100);

    const userIds = [...new Set(reports.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await userRepo.findByUserIds(userIds) : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = reports.map((item) => ({
      id: item.id,
      document_type:
        item.document_type && !/^document upload$/i.test(item.document_type)
          ? item.document_type
          : 'TBE / TQ',
      file_name: item.main_document_name || 'Unknown',
      report_title: item.report_title || item.main_document_name || 'TBE / TQ Report',
      project: item.report_structured?.meta?.project || '',
      package: item.report_structured?.meta?.package || '',
      checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
      created_at: item.created_at,
      updated_at: item.updated_at,
      has_structured: Boolean(item.report_structured),
    }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch TBE report history.', details: error.message });
  }
};

exports.updateProcessReport = async (req, res) => {
  const id = String(req.params?.id || '');
  const requesterUserId = String(req.user?.user_id || '');
  const requesterRoleId = req.user?.role_id;

  try {
    const record = await processReportRepo.findById(id);
    if (!record) return res.status(404).json({ error: 'Report not found' });

    const ownerUserId = String(record.checked_by_user_id || '');
    const isPrivileged = Number(requesterRoleId) === 1;
    if (!isPrivileged && ownerUserId !== requesterUserId) {
      return res.status(403).json({ error: 'Not allowed to update this report' });
    }

    const report_structured = req.body?.report_structured;
    if (!report_structured || typeof report_structured !== 'object') {
      return res.status(400).json({ error: 'report_structured object is required.' });
    }

    const report_title =
      report_structured?.meta?.project && report_structured?.meta?.package
        ? `${report_structured.meta.project} — ${report_structured.meta.package}`
        : record.report_title;

    const updated = await processReportRepo.update(id, { report_structured, report_title });

    processReports.set(id, { ...record, ...updated });

    return res.status(200).json({ report: updated });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to update report.',
      details: error.message,
    });
  }
};

const HISTORY_SCAN_LIMIT = 500;

async function loadQaQcReportRows() {
  const batch = await processReportRepo.findRecent(HISTORY_SCAN_LIMIT);
  return batch.filter((item) => !isTbeTqReport(item) && !isCrossDocReport(item));
}

function buildQaQcHistoryStats(rows) {
  const now = new Date();
  return {
    total: rows.length,
    departmentsCovered: new Set(rows.map((item) => item.document_type).filter(Boolean)).size,
    reviewedToday: rows.filter((item) => {
      if (!item.created_at) return false;
      const created = new Date(item.created_at);
      return (
        created.getDate() === now.getDate() &&
        created.getMonth() === now.getMonth() &&
        created.getFullYear() === now.getFullYear()
      );
    }).length,
  };
}

function mapHistoryRows(rows, userMap) {
  return rows.map((item) => ({
    id: item.id,
    document_type: item.document_type || 'Process Document',
    file_name: item.main_document_name || 'Unknown',
    support_document_name: item.support_document_name || '',
    checked_by_user_id: item.checked_by_user_id || '',
    checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
    workflow: item.workflow || 'qaqc',
    score: extractScoreFromMarkdown(item.report_markdown),
    created_at: item.created_at,
    status: 'Completed',
  }));
}

exports.getProcessReportHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 10));
    const department = String(req.query.department || '').trim();

    const allRows = await loadQaQcReportRows();
    const departments = [...new Set(allRows.map((item) => item.document_type).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b),
    );
    const stats = buildQaQcHistoryStats(allRows);

    const filtered =
      department && department !== 'all'
        ? allRows.filter((item) => item.document_type === department)
        : allRows;

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const pageRows = filtered.slice(start, start + limit);

    const userIds = [...new Set(pageRows.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await userRepo.findByUserIds(userIds) : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = mapHistoryRows(pageRows, userMap);

    return res.status(200).json({
      history,
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
      stats,
      departments,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch report history.', details: error.message });
  }
};

exports.deleteProcessReport = async (req, res) => {
  const id = String(req.params?.id || '');
  const requesterUserId = String(req.user?.user_id || '');
  const requesterRoleId = req.user?.role_id;

  try {
    const record = await processReportRepo.findById(id);
    if (!record) return res.status(404).json({ error: 'Report not found' });

    const ownerUserId = String(record.checked_by_user_id || '');
    const isPrivileged = Number(requesterRoleId) === 1; // Master role

    if (!isPrivileged && ownerUserId !== requesterUserId) {
      return res.status(403).json({ error: 'Not allowed to delete this report' });
    }

    await processReportRepo.deleteById(id);
    processReports.delete(id);

    return res.status(200).json({ message: 'Report deleted', id });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to delete report.',
      details: error.message,
    });
  }
};

exports.downloadProcessReport = async (req, res) => {
  const id = String(req.params?.id || '');
  let record = processReports.get(id);
  if (!record) {
    record = await processReportRepo.findById(id);
  }
  if (!record) return res.status(404).json({ error: 'Report not found' });

  let markdown = String(record.report_markdown || '').trim();
  const storedDocType = String(record.document_type || '').trim();
  if (storedDocType && !/^document upload$/i.test(storedDocType)) {
    markdown = patchMarkdownDocumentType(markdown, storedDocType);
  } else if (isTbeTqReport(record)) {
    const fromNames = inferPackageFileTypesLabel(
      String(record.main_document_name || '')
        .split(';')
        .map((name) => ({ originalname: name.trim() }))
        .filter((f) => f.originalname),
    );
    if (fromNames) markdown = patchMarkdownDocumentType(markdown, fromNames);
  }
  const qaqcHeader = markdown.match(/^#\s*(.+?)\s+QA\/QC\s+Report\s*$/im);
  const tbeTqHeader = markdown.match(/^#\s*(.+?)\s+TBE\s*(?:&|and)\s*TQ\s+Report\s*$/im);
  const tbeOnlyHeader = markdown.match(/^#\s*(.+?)\s+TBE\s+Report\s*$/im);
  const tqOnlyHeader = markdown.match(/^#\s*(.+?)\s+TQ\s+Report\s*$/im);
  const legacyTgiHeader = markdown.match(/^#\s*(.+?)\s+TGI\/TBR\s+Report\s*$/im);
  const isConstructability =
    /PETROLENS CONSTRUCTABILITY/i.test(markdown) ||
    /#\s*SECTION\s+1:\s*CONSTRUCTABILITY/i.test(markdown) ||
    /constructability/i.test(String(record.workflow || record.document_type || ''));
  let reportKind = 'qaqc';
  if (tbeTqHeader || legacyTgiHeader) reportKind = 'tbe_tq';
  else if (tqOnlyHeader) reportKind = 'tq';
  else if (tbeOnlyHeader) reportKind = 'tbe';
  else if (isConstructability) reportKind = 'constructability';

  const reportCategory =
    reportKind === 'tbe_tq' || reportKind === 'tbe' || reportKind === 'tq'
      ? ''
      : reportKind === 'constructability'
        ? 'Constructability Review'
        : tbeTqHeader?.[1]?.trim() ||
          legacyTgiHeader?.[1]?.trim() ||
          tbeOnlyHeader?.[1]?.trim() ||
          tqOnlyHeader?.[1]?.trim() ||
          qaqcHeader?.[1]?.trim() ||
          inferReportCategory(record.document_type);
  let userDisplayName = 'Authorized User';
  try {
    if (req.user?.user_id) {
      const u = await userRepo.findByUserId(req.user.user_id);
      if (u) {
        userDisplayName = String(u.username || u.email || 'Authorized User').trim();
      }
    }
  } catch (_e) {
    userDisplayName = 'Authorized User';
  }

  try {
    streamProcessReportPdf(res, {
      markdown,
      reportCategory,
      reportKind,
      id,
      userDisplayName,
      generatedAt: record.created_at ? new Date(record.created_at) : new Date(),
    });
  } catch (err) {
    console.error('[downloadProcessReport]', err);
    if (!res.headersSent) {
      return res.status(500).json({
        error: 'Failed to generate PDF report.',
        details: err.message,
      });
    }
    if (!res.writableEnded) res.end();
  }
  return undefined;
};

