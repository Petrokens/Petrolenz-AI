const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const { extractTextFromFile } = require('../services/documentTextService');
const { generateProcessQcReport } = require('../services/openaiService');
const ProcessReport = require('../models/ProcessReport');
const User = require('../models/User');

const processReports = new Map();
const REPORT_ENGINE_BANNER = [
  'PETROKENS QA/QC REPORT ENGINE',
  'WITH INTEGRATED 4000-RULE ENGINEERING QA RULE LIBRAEY',
];
const REPORT_FOOTER_BLOCK = (generatedAtIso) =>
  [
    '---',
    '',
    `**Report Generated:** ${toHumanDateTime(generatedAtIso)}`,
    '**Petrolens QA/QC Report Engine v4.2** | Rule Library: 4,000 Rules | Batch Execution: 40/40',
    '**Confidentiality:** Project-Sensitive | Distribution: Authorized Personnel Only',
    '',
    '---',
    '',
    `User: Current User | Petrolenz | Date: ${toDdMmYyyy(generatedAtIso)} | Time: ${toAmPmTime(generatedAtIso)}`,
  ].join('\n');

function inferReportCategory(documentType) {
  const dt = String(documentType || '');
  if (/piping/i.test(dt)) return 'Piping';
  if (/pipeline/i.test(dt)) return 'Pipeline';
  if (/instrument/i.test(dt)) return 'Instrumentation';
  if (/telecom/i.test(dt)) return 'Telecom';
  if (/hvac/i.test(dt)) return 'HVAC';
  if (/hse/i.test(dt)) return 'HSE';
  if (/civil/i.test(dt) || /structural/i.test(dt)) return 'Civil & Structural';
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
  if (v === 'civil-structural' || v === 'civil' || v === 'structural') return 'Civil & Structural';
  return '';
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

function toDdMmYyyy(dateInput) {
  const dt = dateInput ? new Date(dateInput) : new Date();
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function toAmPmTime(dateInput) {
  const dt = dateInput ? new Date(dateInput) : new Date();
  let hh = dt.getHours();
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const ss = String(dt.getSeconds()).padStart(2, '0');
  const ampm = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12;
  if (hh === 0) hh = 12;
  return `${String(hh).padStart(2, '0')}:${mm}:${ss} ${ampm}`;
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
  main,
  sup,
  checkedByUserId,
  onProgress,
}) {
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };

  const reportCategory =
    normalizeProvidedReportCategory(reportCategoryOverride) || inferReportCategory(documentType);

  emit('Extracting text from main document...');
  const mainText = await extractTextFromFile(main, (line) => emit(`[main] ${line}`));
  emit(`Main document parsed (${mainText?.length || 0} chars).`);

  let supportText = '';
  if (sup) {
    emit('Extracting text from support document...');
    supportText = await extractTextFromFile(sup, (line) => emit(`[support] ${line}`));
    emit(`Support document parsed (${supportText?.length || 0} chars).`);
  }

  emit('Preparing AI & 4000 Rule Engine to LLM payload...');
  let aiPulseCount = 0;
  const aiPulseTimer = setInterval(() => {
    aiPulseCount += 1;
    emit(`AI engine is reviewing document context... (${aiPulseCount * 5}s)`);
  }, 5000);

  let aiMarkdown = '';
  try {
    aiMarkdown = await generateProcessQcReport({
      documentType,
      mainDocumentName: main.originalname,
      supportDocumentName: sup?.originalname || '',
      mainText,
      supportText,
      onProgress: emit,
    });
  } finally {
    clearInterval(aiPulseTimer);
  }
  emit('AI response received. Building structured report...');

  const generatedAtIso = new Date().toISOString();
  const footerBlock = REPORT_FOOTER_BLOCK(generatedAtIso);

  // Keep disclaimer section produced by AI, then append fixed final footer block.
  const aiMarkdownWithFooter = `${String(aiMarkdown || '').trim()}\n\n${footerBlock}`;

  const report_markdown = [
    `# ${REPORT_ENGINE_BANNER[0]}`,
    `# ${REPORT_ENGINE_BANNER[1]}`,
    '',
    `# ${reportCategory} QA/QC Report`,
    '',
    `**Document type:** ${documentType}`,
    `**Main document:** ${main.originalname}`,
    `**Support document:** ${sup?.originalname || 'Not provided'}`,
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
  const record = {
    id,
    document_type: documentType,
    main_document_name: main.originalname,
    support_document_name: sup?.originalname || '',
    checked_by_user_id: checkedByUserId,
    report_markdown,
    created_at: createdAt,
  };
  processReports.set(id, record);
  await ProcessReport.create(record);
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
    const documentType = String(req.body?.documentType || '').trim() || 'Process Document';
    const reportCategoryOverride = String(req.body?.reportCategory || '').trim();
    const main = req.files?.mainDocument?.[0];
    const sup = req.files?.supportDocument?.[0];

    if (!main) {
      return res.status(400).json({ error: 'Main project document is required.' });
    }

    const checkedByUserId = String(req.user?.user_id || '').trim();
    const record = await buildProcessReport({
      documentType,
      reportCategoryOverride,
      main,
      sup,
      checkedByUserId,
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
    const documentType = String(req.body?.documentType || '').trim() || 'Process Document';
    const reportCategoryOverride = String(req.body?.reportCategory || '').trim();
    const main = req.files?.mainDocument?.[0];
    const sup = req.files?.supportDocument?.[0];
    const checkedByUserId = String(req.user?.user_id || '').trim();

    if (!main) {
      sendEvent('error', { message: 'Main project document is required.' });
      sendEvent('done', { ok: false });
      return res.end();
    }

    sendEvent('log', { line: 'Initializing generation request...' });
    sendEvent('log', { line: `Document type: ${documentType}` });
    sendEvent('log', { line: `Project document: ${main.originalname}` });
    sendEvent('log', { line: `Support document: ${sup?.originalname || 'Not provided'}` });
    sendEvent('log', { line: 'Submitting request to QA/QC engine...' });

    const record = await buildProcessReport({
      documentType,
      reportCategoryOverride,
      main,
      sup,
      checkedByUserId,
      onProgress: (line) => sendEvent('log', { line }),
    });

    sendEvent('report', { report: record });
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
    record = await ProcessReport.findOne({ id }).lean();
  }
  if (!record) return res.status(404).json({ error: 'Report not found' });
  return res.status(200).json({ report: record });
};

exports.getProcessReportHistory = async (req, res) => {
  try {
    const reports = await ProcessReport.find({})
      .sort({ created_at: -1 })
      .limit(50)
      .lean();

    const userIds = [...new Set(reports.map((item) => item.checked_by_user_id).filter(Boolean))];
    const users = userIds.length ? await User.find({ user_id: { $in: userIds } }).select('user_id username').lean() : [];
    const userMap = new Map(users.map((user) => [user.user_id, user.username]));

    const history = reports.map((item) => ({
      id: item.id,
      document_type: item.document_type || 'Process Document',
      file_name: item.main_document_name || 'Unknown',
      support_document_name: item.support_document_name || '',
      checked_by_user_id: item.checked_by_user_id || '',
      checked_by: userMap.get(item.checked_by_user_id) || item.checked_by_user_id || 'Unknown',
      score: extractScoreFromMarkdown(item.report_markdown),
      created_at: item.created_at,
      status: 'Completed',
    }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch report history.', details: error.message });
  }
};

exports.deleteProcessReport = async (req, res) => {
  const id = String(req.params?.id || '');
  const requesterUserId = String(req.user?.user_id || '');
  const requesterRoleId = req.user?.role_id;

  try {
    const record = await ProcessReport.findOne({ id }).lean();
    if (!record) return res.status(404).json({ error: 'Report not found' });

    const ownerUserId = String(record.checked_by_user_id || '');
    const isPrivileged = Number(requesterRoleId) === 1; // Master role

    if (!isPrivileged && ownerUserId !== requesterUserId) {
      return res.status(403).json({ error: 'Not allowed to delete this report' });
    }

    await ProcessReport.deleteOne({ id });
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
    record = await ProcessReport.findOne({ id }).lean();
  }
  if (!record) return res.status(404).json({ error: 'Report not found' });

  const markdown = String(record.report_markdown || '').trim();
  const markdownHeaderMatch = markdown.match(/^#\s*(.+?)\s+QA\/QC\s+Report\s*$/im);
  const reportCategory =
    markdownHeaderMatch?.[1]?.trim() || inferReportCategory(record.document_type);
  const lines = markdown.split('\n');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${reportCategory.toLowerCase()}-report-${id}.pdf"`);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 50,
    info: {
      Title: `${reportCategory} QA/QC Report ${id}`,
      Author: 'Petrolenz AI',
      Subject: 'Generated QA/QC report',
    },
  });

  doc.pipe(res);

  const cleanInline = (value) => String(value || '').replace(/\*\*/g, '').replace(/`/g, '').trim();
  const isTableLine = (value) => /^\s*\|.*\|\s*$/.test(value);
  const isDividerLine = (value) => /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*$/.test(value);
  const splitTableCells = (value) =>
    value
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cleanInline(cell));

  const ensureSpace = (requiredHeight) => {
    const maxY = doc.page.height - doc.page.margins.bottom;
    if (doc.y + requiredHeight > maxY) {
      doc.addPage();
    }
  };

  const drawTable = (tableLines) => {
    if (tableLines.length < 2) return;

    const headerCells = splitTableCells(tableLines[0]);
    const dataLines = isDividerLine(tableLines[1]) ? tableLines.slice(2) : tableLines.slice(1);
    const dataRows = dataLines.map(splitTableCells);
    const rowCount = dataRows.length + 1;
    const colCount = Math.max(1, headerCells.length);
    const tableWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const colWidth = tableWidth / colCount;
    const cellPadding = 6;

    const drawRow = (cells, isHeader = false, isStriped = false) => {
      doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
      const normalizedCells = Array.from({ length: colCount }, (_, idx) => cleanInline(cells[idx] || ''));
      const contentHeights = normalizedCells.map((cell) =>
        doc.heightOfString(cell, { width: colWidth - cellPadding * 2, align: 'left' })
      );
      const rowHeight = Math.max(24, Math.max(...contentHeights) + cellPadding * 2);
      ensureSpace(rowHeight + 2);

      const startY = doc.y;
      normalizedCells.forEach((cell, idx) => {
        const x = doc.page.margins.left + idx * colWidth;
        const y = startY;
        doc
          .rect(x, y, colWidth, rowHeight)
          .fillAndStroke(
            isHeader ? '#E8EEF9' : isStriped ? '#F8FAFC' : '#FFFFFF',
            '#D1D5DB'
          );
        doc
          .fillColor('#111827')
          .text(cell, x + cellPadding, y + cellPadding, {
            width: colWidth - cellPadding * 2,
            align: 'left',
          });
      });

      doc.y = startY + rowHeight;
    };

    const estimatedHeight = 28 * rowCount + 10;
    ensureSpace(estimatedHeight);
    drawRow(headerCells, true, false);
    dataRows.forEach((row, index) => drawRow(row, false, index % 2 === 1));
    doc.moveDown(0.6);
  };

  // Report engine banner block (fixed top text requested by user)
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#0F172A').text(REPORT_ENGINE_BANNER[0], { align: 'left' });
  doc.moveDown(0.15);
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#1E293B')
    .text(REPORT_ENGINE_BANNER[1], { align: 'left' });
  doc.moveDown(0.45);

  // Document title block
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#0F172A').text(`${reportCategory} QA/QC Report`);
  doc.moveDown(0.2);
  doc.font('Helvetica').fontSize(10).fillColor('#475569').text(`Report ID: ${id}`);
  doc.moveDown(0.8);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trimEnd();

    if (!line) {
      doc.moveDown(0.4);
      continue;
    }

    if (isTableLine(line)) {
      const tableLines = [line];
      while (i + 1 < lines.length && isTableLine(lines[i + 1])) {
        tableLines.push(lines[i + 1].trimEnd());
        i += 1;
      }
      drawTable(tableLines);
      continue;
    }

    if (line.startsWith('# ')) {
      ensureSpace(34);
      doc.moveDown(0.2);
      doc.font('Helvetica-Bold').fontSize(18).fillColor('#0F172A').text(cleanInline(line.replace(/^#\s+/, '')));
      doc.moveDown(0.35);
      continue;
    }

    if (line.startsWith('## ')) {
      ensureSpace(28);
      doc.moveDown(0.15);
      doc.font('Helvetica-Bold').fontSize(13).fillColor('#1E293B').text(cleanInline(line.replace(/^##\s+/, '')));
      doc.moveDown(0.2);
      continue;
    }

    if (line.startsWith('---')) {
      ensureSpace(16);
      const y = doc.y;
      doc
        .moveTo(doc.page.margins.left, y)
        .lineTo(doc.page.width - doc.page.margins.right, y)
        .strokeColor('#CBD5E1')
        .lineWidth(0.9)
        .stroke();
      doc.moveDown(0.6);
      continue;
    }

    if (line.startsWith('- ')) {
      ensureSpace(18);
      doc.font('Helvetica').fontSize(11).fillColor('#111827').text(`• ${cleanInline(line.replace(/^- /, ''))}`, {
        indent: 12,
        align: 'left',
      });
      continue;
    }

    ensureSpace(18);
    doc.font('Helvetica').fontSize(11).fillColor('#111827').text(cleanInline(line), { align: 'left' });
  }

  doc.end();
  return undefined;
};

