const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const { extractTextFromFile } = require('../services/documentTextService');
const { generateProcessQcReport } = require('../services/openaiService');
const ProcessReport = require('../models/ProcessReport');
const User = require('../models/User');

const processReports = new Map();

function newId() {
  return crypto.randomBytes(8).toString('hex');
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
  main,
  sup,
  checkedByUserId,
  onProgress,
}) {
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };

  emit('Extracting text from main document...');
  const mainText = await extractTextFromFile(main);
  emit(`Main document parsed (${mainText?.length || 0} chars).`);

  let supportText = '';
  if (sup) {
    emit('Extracting text from support document...');
    supportText = await extractTextFromFile(sup);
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

  const report_markdown = [
    '# Process QA/QC Report',
    '',
    `**Document type:** ${documentType}`,
    `**Main document:** ${main.originalname}`,
    `**Support document:** ${sup?.originalname || 'Not provided'}`,
    `**Generated at:** ${new Date().toISOString()}`,
    '',
    '---',
    '',
    aiMarkdown,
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
    const main = req.files?.mainDocument?.[0];
    const sup = req.files?.supportDocument?.[0];

    if (!main) {
      return res.status(400).json({ error: 'Main project document is required.' });
    }

    const checkedByUserId = String(req.user?.user_id || '').trim();
    const record = await buildProcessReport({
      documentType,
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

exports.downloadProcessReport = async (req, res) => {
  const id = String(req.params?.id || '');
  let record = processReports.get(id);
  if (!record) {
    record = await ProcessReport.findOne({ id }).lean();
  }
  if (!record) return res.status(404).json({ error: 'Report not found' });

  const markdown = String(record.report_markdown || '').trim();
  const lines = markdown.split('\n');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="process-report-${id}.pdf"`);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 50,
    info: {
      Title: `Process QA/QC Report ${id}`,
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

  // Document title block
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#0F172A').text('Process QA/QC Report');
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

