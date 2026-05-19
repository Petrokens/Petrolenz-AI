const PDFDocument = require('pdfkit');

function safeFilenamePart(value) {
  return String(value || 'report').replace(/[^a-zA-Z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'report';
}

function formatGeneratedAt(generatedAt) {
  const d = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

const MARKDOWN_TABLE_LINE = /^\s*\|.*\|\s*$/;
const MARKDOWN_TABLE_DIVIDER = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*$/;
const BOLD_KEY_VALUE_LINE = /^\s*\*\*([^*]+):\*\*\s*(.*)\s*$/;
const SPACED_KEY_VALUE_LINE = /^([^:][^]*?)\s{2,}(.+)$/;

/** Strip inline markdown markers that PDFKit cannot render directly. */
function plainLine(line) {
  return String(line || '')
    .replace(/<\/?(sub|i)\b[^>]*>/gi, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function splitTableCells(line) {
  return String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => plainLine(cell.trim()));
}

function parseMarkdownBlocks(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const blocks = [];

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i] || '';
    const line = rawLine.trim();

    if (!line) {
      blocks.push({ type: 'blank' });
      continue;
    }

    if (MARKDOWN_TABLE_LINE.test(line)) {
      const tableLines = [line];
      while (i + 1 < lines.length && MARKDOWN_TABLE_LINE.test((lines[i + 1] || '').trim())) {
        tableLines.push((lines[i + 1] || '').trim());
        i += 1;
      }
      blocks.push({ type: 'table', lines: tableLines });
      continue;
    }

    if (/^```/.test(line)) {
      const codeLines = [];
      while (i + 1 < lines.length && !/^```/.test((lines[i + 1] || '').trim())) {
        codeLines.push(lines[i + 1] || '');
        i += 1;
      }
      if (i + 1 < lines.length && /^```/.test((lines[i + 1] || '').trim())) {
        i += 1;
      }
      blocks.push({ type: 'code', lines: codeLines });
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      blocks.push({ type: 'divider' });
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ type: 'heading', level: headingMatch[1].length, text: plainLine(headingMatch[2]) });
      continue;
    }

    const keyValueMatch = line.match(BOLD_KEY_VALUE_LINE);
    if (keyValueMatch) {
      blocks.push({ type: 'keyValue', label: plainLine(keyValueMatch[1]), value: plainLine(keyValueMatch[2]) });
      continue;
    }

    const spacedKeyValueMatch = line.match(SPACED_KEY_VALUE_LINE);
    if (spacedKeyValueMatch) {
      blocks.push({
        type: 'keyValue',
        label: plainLine(spacedKeyValueMatch[1].trim()),
        value: plainLine(spacedKeyValueMatch[2].trim()),
      });
      continue;
    }

    const orderedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      blocks.push({ type: 'ordered', index: Number(orderedMatch[1]), text: plainLine(orderedMatch[2]) });
      continue;
    }

    const bulletMatch = line.match(/^[-*+]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({ type: 'bullet', text: plainLine(bulletMatch[1]) });
      continue;
    }

    blocks.push({ type: 'paragraph', text: plainLine(line) });
  }

  while (blocks.length && blocks[blocks.length - 1]?.type === 'blank') {
    blocks.pop();
  }

  return blocks;
}

/**
 * Streams a PDF of the QC report markdown to an Express response.
 * @param {import('express').Response} res
 * @param {{ markdown: string; reportCategory: string; reportKind?: 'qaqc'|'tbe_tq'|'tbe'|'tq'; id: string; userDisplayName: string; generatedAt: Date|string }} opts
 */
function streamProcessReportPdf(res, opts) {
  const markdown = String(opts?.markdown || '');
  const reportCategory = String(opts?.reportCategory || 'Process').trim() || 'Process';
  const id = String(opts?.id || '');
  const userDisplayName = String(opts?.userDisplayName || 'Authorized User').trim() || 'Authorized User';
  const generatedAt = opts?.generatedAt;
  const md = markdown;
  let reportKind = 'qaqc';
  const explicit = String(opts?.reportKind || '').toLowerCase();
  if (explicit === 'tbe' || explicit === 'tq' || explicit === 'tbe_tq') {
    reportKind = explicit === 'tbe_tq' ? 'tbe_tq' : explicit;
  } else if (/TBE\s*(?:&|and)\s*TQ\s+Report/i.test(md) || /TGI\/TBR\s+Report/i.test(md)) {
    reportKind = 'tbe_tq';
  } else if (/#\s*.+?\s+TBE\s+Report\b/im.test(md)) {
    reportKind = 'tbe';
  } else if (/#\s*.+?\s+TQ\s+Report\b/im.test(md)) {
    reportKind = 'tq';
  }
  const toolName =
    reportKind === 'tbe_tq'
      ? 'Petrolenz TBE & TQ Report Engine'
      : reportKind === 'tbe'
        ? 'Petrolenz TBE Report Engine'
        : reportKind === 'tq'
          ? 'Petrolenz TQ Report Engine'
          : 'Petrolenz QA/QC Report Engine';
  const userToolLabel = `User: ${userDisplayName} | Tool: ${toolName}`;
  const headerBrand =
    reportKind === 'tbe_tq' ? 'Petrolenz TBE / TQ System' : userToolLabel;
  const legalCompanyName = 'Petrokens Engineering and Services Pvt Ltd';
  const copyrightText = `Copyright © ${new Date().getFullYear()} ${legalCompanyName}`;

  const pdfTitle =
    reportKind === 'tbe_tq'
      ? `${reportCategory} TBE & TQ Report`
      : reportKind === 'tbe'
        ? `${reportCategory} TBE Report`
        : reportKind === 'tq'
          ? `${reportCategory} TQ Report`
          : `${reportCategory} QA/QC Report`;
  const filename =
    reportKind === 'tbe_tq'
      ? `${safeFilenamePart(id)}-tbe-tq-report.pdf`
      : reportKind === 'tbe'
        ? `${safeFilenamePart(id)}-tbe-report.pdf`
        : reportKind === 'tq'
          ? `${safeFilenamePart(id)}-tq-report.pdf`
          : `${safeFilenamePart(id)}-qa-qc-report.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const margin = 28;
  const pageWidth = 612;
  const textWidth = pageWidth - margin * 2;
  const headerY = 14;
  // Keep footer safely above the bottom margin to avoid accidental page overflow.
  const footerY = 754;
  const footerSubLineY = 765;
  const contentStartY = 56;
  const footerSafeGap = 8;

  const doc = new PDFDocument({
    margin,
    size: 'LETTER',
    info: {
      Title: pdfTitle,
      Author: userDisplayName,
      CreationDate: generatedAt instanceof Date ? generatedAt : new Date(generatedAt),
    },
  });

  doc.pipe(res);
  let pageNumber = 1;
  let isDrawingPageChrome = false;

  const drawPageChrome = (currentPage) => {
    if (isDrawingPageChrome) return;
    isDrawingPageChrome = true;
    const generatedLabel = formatGeneratedAt(generatedAt).replace('T', ', ').replace('Z', '');
    const pageLabel = `Page ${currentPage}`;
    doc.save();
    doc.font('Helvetica').fontSize(6).fillColor('#333333');
    doc.text(generatedLabel, margin, headerY, { lineBreak: false });

    doc.font('Helvetica-Bold').fontSize(6).fillColor('#333333');
    const brandX = margin + textWidth - doc.widthOfString(headerBrand);
    doc.text(headerBrand, brandX, headerY, { lineBreak: false });

    doc.font('Helvetica').fontSize(7).fillColor('#333333');
    doc.text(pageLabel, margin, footerY, { lineBreak: false });

    doc.font('Helvetica').fontSize(7).fillColor('#333333');
    const copyrightX = margin + textWidth - doc.widthOfString(copyrightText);
    doc.text(copyrightText, copyrightX, footerY, { lineBreak: false });

    // Bottom center line intentionally removed per requirement.
    doc.restore();
    isDrawingPageChrome = false;
  };

  doc.on('pageAdded', () => {
    if (isDrawingPageChrome) return;
    pageNumber += 1;
    drawPageChrome(pageNumber);
    doc.x = margin;
    doc.y = contentStartY;
  });
  drawPageChrome(pageNumber);
  doc.x = margin;
  doc.y = contentStartY;

  doc.fillColor('#000000').fontSize(11);

  const blocks = parseMarkdownBlocks(markdown);
  const BASE_FONT_SIZE = 11;
  const resetCursorToLeft = () => {
    doc.x = margin;
  };
  // Reserve space for footer so body/table rows never overlap footer lines.
  const bottomLimit = footerY - footerSafeGap;

  const ensureHeight = (requiredHeight = 0) => {
    if (doc.y + requiredHeight <= bottomLimit) return;
    doc.addPage();
    resetCursorToLeft();
  };

  for (const block of blocks) {
    resetCursorToLeft();

    if (block.type === 'blank') {
      ensureHeight(8);
      doc.moveDown(0.35);
      continue;
    }

    if (block.type === 'divider') {
      const y = doc.y + 4;
      doc.moveTo(margin, y).lineTo(pageWidth - margin, y).strokeColor('#cccccc').lineWidth(0.5).stroke();
      doc.strokeColor('#000000').lineWidth(1);
      doc.moveDown(0.75);
      continue;
    }

    if (block.type === 'heading') {
      const size = Math.max(12, 20 - block.level * 2);
      ensureHeight(size * 1.6);
      const isSectionHeading = /^section\s+\d+/i.test(block.text);
      if (isSectionHeading) {
        doc.moveDown(1.0);
      }
      doc.moveDown(0.2);
      doc.font('Helvetica-Bold').fontSize(size).text(block.text, { width: textWidth });
      if (isSectionHeading) {
        doc.moveDown(0.8);
      }
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE);
      continue;
    }

    if (block.type === 'keyValue') {
      const previousType = blocks[blocks.indexOf(block) - 1]?.type;
      if (previousType === 'keyValue') {
        continue;
      }

      const keyValueGroup = [];
      let cursor = blocks.indexOf(block);
      while (cursor < blocks.length && blocks[cursor]?.type === 'keyValue') {
        keyValueGroup.push(blocks[cursor]);
        cursor += 1;
      }

      const col1Width = Math.max(140, Math.round(textWidth * 0.34));
      const col2Width = textWidth - col1Width;
      const rowPaddingY = 6;
      const minRowHeight = 20;

      // Header row
      let y = doc.y;
      const headerHeight = 22;
      ensureHeight(headerHeight + minRowHeight);
      y = doc.y;
      doc.rect(margin, y, col1Width, headerHeight).stroke('#000000');
      doc.rect(margin + col1Width, y, col2Width, headerHeight).stroke('#000000');
      doc.font('Helvetica-Bold').fontSize(9).text('Field', margin + 4, y + 6, { width: col1Width - 8, lineBreak: false });
      doc.font('Helvetica-Bold').fontSize(9).text('Value', margin + col1Width + 4, y + 6, {
        width: col2Width - 8,
        lineBreak: false,
      });
      y += headerHeight;

      for (const row of keyValueGroup) {
        const labelText = row.label || '-';
        const valueText = row.value || '-';
        const labelHeight = doc.font('Helvetica-Bold').fontSize(9).heightOfString(labelText, { width: col1Width - 8 });
        const valueHeight = doc.font('Helvetica').fontSize(9).heightOfString(valueText, { width: col2Width - 8 });
        const rowHeight = Math.max(minRowHeight, labelHeight + rowPaddingY * 2, valueHeight + rowPaddingY * 2);

        if (y + rowHeight > bottomLimit) {
          doc.addPage();
          y = doc.y;
        }

        doc.rect(margin, y, col1Width, rowHeight).stroke('#000000');
        doc.rect(margin + col1Width, y, col2Width, rowHeight).stroke('#000000');
        doc.font('Helvetica-Bold').fontSize(9).text(labelText, margin + 4, y + rowPaddingY, {
          width: col1Width - 8,
          height: rowHeight - rowPaddingY * 2,
        });
        doc.font('Helvetica').fontSize(9).text(valueText, margin + col1Width + 4, y + rowPaddingY, {
          width: col2Width - 8,
          height: rowHeight - rowPaddingY * 2,
        });
        y += rowHeight;
      }

      doc.y = y + 8;
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      continue;
    }

    if (block.type === 'ordered') {
      ensureHeight(18);
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      doc.text(`${block.index}. ${block.text}`, { width: textWidth, indent: 8 });
      continue;
    }

    if (block.type === 'bullet') {
      ensureHeight(18);
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      doc.text(`• ${block.text}`, { width: textWidth, indent: 12 });
      continue;
    }

    if (block.type === 'code') {
      doc.moveDown(0.2);
      for (const line of block.lines.length ? block.lines : ['']) {
        doc.font('Courier').fontSize(9).fillColor('#111111').text(plainLine(line) || ' ', { width: textWidth });
      }
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      doc.moveDown(0.2);
      continue;
    }

    if (block.type === 'table') {
      const tableLines = block.lines || [];
      const headers = splitTableCells(tableLines[0] || '');
      const hasDivider = MARKDOWN_TABLE_DIVIDER.test(tableLines[1] || '');
      const rowLines = hasDivider ? tableLines.slice(2) : tableLines.slice(1);
      const rows = rowLines.map(splitTableCells);
      const colCount = Math.max(1, headers.length);
      const colWidth = textWidth / colCount;
      const rowHeight = 20;

      let y = doc.y;
      if (y + rowHeight > bottomLimit) {
        doc.addPage();
        y = doc.y;
      }

      for (let c = 0; c < headers.length; c += 1) {
        const x = margin + c * colWidth;
        doc.rect(x, y, colWidth, rowHeight).stroke('#000000');
        doc.font('Helvetica-Bold').fontSize(9).text(headers[c] || '-', x + 4, y + 6, {
          width: colWidth - 8,
          height: rowHeight - 8,
        });
      }
      y += rowHeight;

      for (const row of rows) {
        if (y + rowHeight > bottomLimit) {
          doc.addPage();
          y = doc.y;
        }
        for (let c = 0; c < colCount; c += 1) {
          const x = margin + c * colWidth;
          doc.rect(x, y, colWidth, rowHeight).stroke('#000000');
          doc.font('Helvetica').fontSize(9).text(row[c] || '-', x + 4, y + 6, {
            width: colWidth - 8,
            height: rowHeight - 8,
          });
        }
        y += rowHeight;
      }
      doc.y = y + 4;
      resetCursorToLeft();
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE);
      continue;
    }

    ensureHeight(18);
    resetCursorToLeft();
    doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000').text(block.text, {
      width: textWidth,
      lineGap: 1.5,
    });
  }

  doc.end();
}

module.exports = { streamProcessReportPdf };
