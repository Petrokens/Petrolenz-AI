const PDFDocument = require('pdfkit');

function safeFilenamePart(value) {
  return String(value || 'report').replace(/[^a-zA-Z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'report';
}

function formatGeneratedAt(generatedAt) {
  const d = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

/** Strip common markdown inline markers for plain PDF text. */
function plainLine(line) {
  return String(line || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

/**
 * Streams a PDF of the QC report markdown to an Express response.
 * @param {import('express').Response} res
 * @param {{ markdown: string; reportCategory: string; id: string; userDisplayName: string; generatedAt: Date|string }} opts
 */
function streamProcessReportPdf(res, opts) {
  const markdown = String(opts?.markdown || '');
  const reportCategory = String(opts?.reportCategory || 'Process').trim() || 'Process';
  const id = String(opts?.id || '');
  const userDisplayName = String(opts?.userDisplayName || 'Authorized User').trim() || 'Authorized User';
  const generatedAt = opts?.generatedAt;

  const filename = `${safeFilenamePart(id)}-qa-qc-report.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const margin = 50;
  const pageWidth = 612;
  const textWidth = pageWidth - margin * 2;

  const doc = new PDFDocument({
    margin,
    size: 'LETTER',
    info: {
      Title: `${reportCategory} QA/QC Report`,
      Author: userDisplayName,
      CreationDate: generatedAt instanceof Date ? generatedAt : new Date(generatedAt),
    },
  });

  doc.pipe(res);

  doc.font('Helvetica-Bold').fontSize(18).text(`${reportCategory} QA/QC Report`, { width: textWidth });
  doc.moveDown(0.5);
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#444444')
    .text(`Generated: ${formatGeneratedAt(generatedAt)}`, { width: textWidth });
  doc.text(`Prepared for: ${userDisplayName}`, { width: textWidth });
  doc.moveDown(1);
  doc.fillColor('#000000').fontSize(11);

  const lines = markdown.split(/\r?\n/);
  let inFence = false;

  for (const rawLine of lines) {
    const line = rawLine;
    const trimmedEnd = line.trimEnd();

    if (/^```/.test(trimmedEnd.trim())) {
      inFence = !inFence;
      doc.moveDown(0.25);
      continue;
    }

    if (inFence) {
      doc.font('Courier').fontSize(9).text(plainLine(line) || ' ', { width: textWidth });
      doc.font('Helvetica').fontSize(11);
      continue;
    }

    const t = trimmedEnd.trim();
    if (!t) {
      doc.moveDown(0.35);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) {
      const y = doc.y + 4;
      doc.moveTo(margin, y).lineTo(pageWidth - margin, y).strokeColor('#cccccc').lineWidth(0.5).stroke();
      doc.strokeColor('#000000').lineWidth(1);
      doc.moveDown(0.75);
      continue;
    }

    const heading = t.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const size = Math.max(12, 20 - level * 2);
      doc.moveDown(0.2);
      doc.font('Helvetica-Bold').fontSize(size).text(plainLine(heading[2]), { width: textWidth });
      doc.font('Helvetica').fontSize(11);
      continue;
    }

    if (/^(\d+)\.\s+/.test(t)) {
      doc.text(plainLine(t), { width: textWidth, indent: 8 });
      continue;
    }

    if (/^[-*+]\s+/.test(t)) {
      doc.text(`• ${plainLine(t.replace(/^[-*+]\s+/, ''))}`, { width: textWidth, indent: 12 });
      continue;
    }

    doc.font('Helvetica').fontSize(11).text(plainLine(t), { width: textWidth });
  }

  doc.end();
}

module.exports = { streamProcessReportPdf };
