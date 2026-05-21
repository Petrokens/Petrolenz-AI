const PDFDocument = require('pdfkit');
const { stripStructuredDataFromMarkdown } = require('../utils/tbeReportStructured');

function safeFilenamePart(value) {
  return String(value || 'report').replace(/[^a-zA-Z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'report';
}

function formatGeneratedAt(generatedAt) {
  const d = generatedAt instanceof Date ? generatedAt : new Date(generatedAt);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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

const TABLE_CELL_PAD_X = 5;
const TABLE_CELL_PAD_Y = 5;
const TABLE_MIN_ROW_HEIGHT = 16;
const FOOTER_RESERVE = 96;
const CONTENT_START_Y = 58;
const HEADER_Y = 16;
const FOOTER_RULE_GAP = 10;
const UNICODE_BULLET_PREFIX = /^[\u2022\u2023\u25E6\u2043\u2219]\s+(.+)$/;

function pageMargins(margin) {
  return {
    top: CONTENT_START_Y,
    bottom: margin + FOOTER_RESERVE,
    left: margin,
    right: margin,
  };
}

function getPageLayout(doc, margin) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const m = doc.page.margins || {};
  const left = m.left ?? margin;
  const right = m.right ?? margin;
  const bottom = m.bottom ?? margin + FOOTER_RESERVE;
  return {
    pageWidth,
    pageHeight,
    marginLeft: left,
    marginRight: right,
    textWidth: pageWidth - left - right,
    bottomLimit: pageHeight - bottom,
    footerY: pageHeight - margin - 42,
    footerRuleY: pageHeight - margin - FOOTER_RESERVE + FOOTER_RULE_GAP,
  };
}

/** Scale table font to fit portrait width; driven by column count and content width. */
function tableFontSize(colCount, textWidth) {
  const density = colCount / Math.max(textWidth / 72, 1);
  if (colCount >= 12 || density > 0.2) return 5;
  if (colCount >= 10) return 5.5;
  if (colCount >= 8) return 6;
  if (colCount >= 6) return 6.5;
  if (colCount >= 5) return 7.5;
  if (colCount >= 4) return 8;
  return 9;
}

function computeColumnWeights(headers, rows) {
  const colCount = Math.max(1, headers.length);
  const weights = new Array(colCount).fill(10);
  const bump = (cells) => {
    cells.forEach((cell, i) => {
      if (i >= colCount) return;
      const text = plainLine(cell || '');
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      const chars = Math.min(text.length, 140);
      weights[i] = Math.max(weights[i], Math.sqrt(chars) * 2.8 + Math.min(wordCount, 8) * 3);
    });
  };
  bump(headers);
  rows.forEach(bump);
  if (colCount > 2) weights[0] *= 1.55;
  if (colCount >= 6) {
    weights[0] *= 1.15;
    for (let i = 1; i < colCount; i += 1) {
      weights[i] *= 0.92;
    }
  }
  return weights;
}

function computeKeyValueColumnWidths(doc, rows, textWidth, fontSize) {
  doc.font('Helvetica-Bold').fontSize(fontSize);
  let labelNeed = 72;
  rows.forEach((row) => {
    const label = plainLine(row.label || '-');
    labelNeed = Math.max(labelNeed, doc.widthOfString(label) + TABLE_CELL_PAD_X * 2 + 8);
  });
  const col1 = Math.min(Math.round(textWidth * 0.42), Math.max(96, Math.ceil(labelNeed)));
  const col2 = textWidth - col1;
  return col2 > 48 ? [col1, col2] : [Math.round(textWidth * 0.34), textWidth - Math.round(textWidth * 0.34)];
}

function ensurePortraitPage(doc, margins, addContentPage) {
  if (doc.page.width > doc.page.height) {
    addContentPage();
  }
}

function computeColumnWidths(weights, textWidth, colCount = weights.length) {
  const total = weights.reduce((sum, w) => sum + w, 0) || 1;
  const minCol =
    colCount >= 10
      ? Math.max(20, textWidth / colCount * 0.55)
      : colCount >= 6
        ? Math.max(24, textWidth / colCount * 0.65)
        : Math.min(36, textWidth / weights.length);
  let widths = weights.map((w) => Math.max(minCol, (w / total) * textWidth));
  const sum = widths.reduce((s, w) => s + w, 0);
  if (sum > textWidth) {
    const scale = textWidth / sum;
    widths = widths.map((w) => w * scale);
  } else if (sum < textWidth) {
    widths[widths.length - 1] += textWidth - sum;
  }
  return widths;
}

function columnOffsets(colWidths, leftMargin) {
  const offsets = [];
  let x = leftMargin;
  colWidths.forEach((w) => {
    offsets.push(x);
    x += w;
  });
  return offsets;
}

/**
 * Render text within the content band, splitting across pages before the footer zone.
 * Never relies on a single doc.text() call for multi-line blocks (avoids footer overlap).
 */
function renderPaginatedBlock(doc, text, layout, options, addContentPage) {
  const { marginLeft, textWidth, bottomLimit } = layout;
  const font = options.font || 'Helvetica';
  const fontSize = options.fontSize || 11;
  const lineGap = options.lineGap ?? 1.5;
  const indent = options.indent || 0;
  const x = marginLeft + indent;
  const width = Math.max(48, textWidth - indent);
  const minLine = fontSize * 1.35;

  let remaining = String(text || '').trim();
  if (!remaining) return;

  doc.font(font).fontSize(fontSize).fillColor('#000000');

  while (remaining.length) {
    let available = bottomLimit - doc.y;
    if (available < minLine) {
      addContentPage();
      available = bottomLimit - doc.y;
    }

    doc.font(font).fontSize(fontSize);
    const fullHeight = doc.heightOfString(remaining, { width, lineGap });

    if (fullHeight <= available) {
      doc.text(remaining, x, doc.y, { width, lineGap, align: options.align || 'left' });
      doc.x = marginLeft;
      return;
    }

    let splitAt = remaining.length;
    let lo = 1;
    let hi = remaining.length;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const chunk = remaining.slice(0, mid);
      const h = doc.heightOfString(chunk, { width, lineGap });
      if (h <= available) {
        splitAt = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    if (splitAt < remaining.length) {
      const wordBreak = remaining.lastIndexOf(' ', splitAt);
      if (wordBreak > Math.floor(splitAt * 0.55)) {
        splitAt = wordBreak + 1;
      }
    }
    if (splitAt <= 0) splitAt = Math.min(remaining.length, 80);

    const chunk = remaining.slice(0, splitAt).trimEnd();
    if (chunk) {
      doc.text(chunk, x, doc.y, { width, lineGap, align: options.align || 'left' });
    }
    remaining = remaining.slice(splitAt).trimStart();
    if (remaining.length) {
      addContentPage();
    }
  }
  doc.x = marginLeft;
}

function renderBulletList(doc, bullets, layout, options, addContentPage) {
  const { marginLeft, textWidth } = layout;
  const font = options.font || 'Helvetica';
  const fontSize = options.fontSize || 11;
  const lineGap = options.lineGap ?? 1.5;
  const bulletCol = marginLeft + 6;
  const textX = marginLeft + 20;
  const textWidthInner = Math.max(48, textWidth - 20);

  bullets.forEach((item) => {
    const { bottomLimit } = getPageLayout(doc, layout.marginRef || 28);
    if (doc.y + fontSize * 1.35 > bottomLimit) {
      addContentPage();
    }
    const bulletY = doc.y;
    doc.font(font).fontSize(fontSize).fillColor('#000000');
    doc.text('•', bulletCol, bulletY, { lineBreak: false });
    doc.y = bulletY;
    renderPaginatedBlock(
      doc,
      item.text,
      { ...layout, marginLeft: textX, textWidth: textWidthInner },
      { font, fontSize, lineGap, indent: 0 },
      addContentPage,
    );
    doc.moveDown(0.15);
  });
  doc.x = marginLeft;
}

function measureRowHeight(doc, cells, colWidths, font, fontSize, colCount) {
  doc.font(font).fontSize(fontSize);
  let maxH = TABLE_MIN_ROW_HEIGHT;
  for (let c = 0; c < colCount; c += 1) {
    const innerW = Math.max(8, colWidths[c] - TABLE_CELL_PAD_X * 2);
    const h = doc.heightOfString(plainLine(cells[c] || '-'), {
      width: innerW,
      lineGap: 1,
    });
    maxH = Math.max(maxH, h + TABLE_CELL_PAD_Y * 2);
  }
  return maxH;
}

function drawTableRow(doc, y, cells, colWidths, colOffsets, rowHeight, font, fontSize, colCount, margin) {
  doc.fillColor('#000000');
  for (let c = 0; c < colCount; c += 1) {
    const x = colOffsets[c];
    const w = colWidths[c];
    doc.rect(x, y, w, rowHeight).stroke('#000000');
    doc.font(font).fontSize(fontSize);
    const innerH = Math.max(8, rowHeight - TABLE_CELL_PAD_Y * 2);
    doc.text(plainLine(cells[c] || '-'), x + TABLE_CELL_PAD_X, y + TABLE_CELL_PAD_Y, {
      width: Math.max(8, w - TABLE_CELL_PAD_X * 2),
      height: innerH,
      lineGap: 1,
      align: 'left',
    });
  }
  doc.x = margin;
  doc.y = y + rowHeight;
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

    const unicodeBulletMatch = line.match(UNICODE_BULLET_PREFIX);
    if (unicodeBulletMatch) {
      blocks.push({ type: 'bullet', text: plainLine(unicodeBulletMatch[1]) });
      continue;
    }

    const bulletMatch = line.match(/^[-*+]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({ type: 'bullet', text: plainLine(bulletMatch[1]) });
      continue;
    }

    const assumptionsHeadingMatch = line.match(/^\*\*Assumptions:?\*\*\s*$/i);
    if (assumptionsHeadingMatch) {
      blocks.push({ type: 'heading', level: 3, text: 'Assumptions' });
      continue;
    }

    if (/^assumptions$/i.test(line)) {
      blocks.push({ type: 'heading', level: 3, text: 'Assumptions' });
      continue;
    }

    blocks.push({ type: 'paragraph', text: plainLine(line) });
  }

  while (blocks.length && blocks[blocks.length - 1]?.type === 'blank') {
    blocks.pop();
  }

  return mergeConsecutiveBullets(blocks);
}

function mergeConsecutiveBullets(blocks) {
  const merged = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (block.type !== 'bullet') {
      merged.push(block);
      continue;
    }
    const run = [block];
    while (i + 1 < blocks.length && blocks[i + 1].type === 'bullet') {
      i += 1;
      run.push(blocks[i]);
    }
    merged.push({ type: 'bulletList', items: run });
  }
  return merged;
}

function isEngineBannerHeading(text) {
  const t = String(text || '').trim();
  return (
    /^PETROLENS\b/i.test(t) ||
    /^WITH INTEGRATED/i.test(t) ||
    /^TECHNICAL BID/i.test(t) ||
    /^BID\s*\//i.test(t) ||
    /^PHASE\s+\d/i.test(t) ||
    (/REPORT ENGINE/i.test(t) && !/^section\s/i.test(t))
  );
}

function isReportMainTitle(text, reportKind) {
  const t = String(text || '').trim();
  if (reportKind === 'tbe_tq') return /^(?:\S+\s+)*TBE\s*(?:&|and)\s*TQ\s+Report$/i.test(t);
  if (reportKind === 'tbe') return /^(?:\S+\s+)*TBE\s+Report$/i.test(t);
  if (reportKind === 'tq') return /^(?:\S+\s+)*TQ\s+Report$/i.test(t);
  return /QA\/QC\s+Report$/i.test(t);
}

/** Pull leading engine banner + report title headings for centered PDF layout. */
function peelReportBannerBlocks(blocks, reportKind) {
  const rest = [...blocks];
  const banner = [];

  while (rest.length && rest[0].type === 'blank') {
    rest.shift();
  }

  while (rest[0]?.type === 'heading' && rest[0].level === 1) {
    const text = rest[0].text;
    if (/^section\s+\d+/i.test(text)) break;

    if (isReportMainTitle(text, reportKind)) {
      banner.push({ ...rest.shift(), bannerRole: 'title' });
      break;
    }
    if (isEngineBannerHeading(text)) {
      banner.push({ ...rest.shift(), bannerRole: 'engine' });
      continue;
    }
    break;
  }

  while (rest.length && rest[0].type === 'blank') {
    rest.shift();
  }

  return { banner, rest };
}

function fitSingleLineFontSize(doc, text, maxWidth, startSize, minSize, fontName) {
  let size = startSize;
  while (size >= minSize) {
    doc.font(fontName).fontSize(size);
    if (doc.widthOfString(text) <= maxWidth) return size;
    size -= 0.5;
  }
  return minSize;
}

function renderCenteredBanner(doc, bannerBlocks, margin, ensureHeight) {
  if (!bannerBlocks.length) return;

  const { marginLeft, marginRight, textWidth, pageWidth } = getPageLayout(doc, margin);
  const engineLines = bannerBlocks.filter((b) => b.bannerRole === 'engine');
  const titleBlock = bannerBlocks.find((b) => b.bannerRole === 'title');

  doc.moveDown(0.25);

  engineLines.forEach((line, index) => {
    const text = line.text;
    const maxSize = index === 0 ? 13 : 10.5;
    const minSize = index === 0 ? 11 : 8.5;
    const size = fitSingleLineFontSize(doc, text, textWidth, maxSize, minSize, 'Helvetica-Bold');
    doc.font('Helvetica-Bold').fontSize(size);
    const blockHeight = doc.heightOfString(text, { width: textWidth, align: 'center', lineGap: 2 });
    ensureHeight(blockHeight + 10);
    doc.text(text, marginLeft, doc.y, { width: textWidth, align: 'center', lineGap: 2 });
    doc.moveDown(index === 0 ? 0.45 : 0.35);
  });

  if (titleBlock) {
    doc.moveDown(0.35);
    const titleText = titleBlock.text;
    const titleSize = fitSingleLineFontSize(doc, titleText, textWidth, 15, 12, 'Helvetica-Bold');
    doc.font('Helvetica-Bold').fontSize(titleSize);
    const titleHeight = doc.heightOfString(titleText, { width: textWidth, align: 'center' });
    ensureHeight(titleHeight + 12);
    doc.text(titleText, marginLeft, doc.y, { width: textWidth, align: 'center' });
    doc.moveDown(0.55);
  }

  const ruleY = doc.y + 2;
  doc
    .moveTo(marginLeft, ruleY)
    .lineTo(pageWidth - marginRight, ruleY)
    .strokeColor('#999999')
    .lineWidth(0.5)
    .stroke();
  doc.strokeColor('#000000').lineWidth(1);
  doc.moveDown(0.65);
  doc.font('Helvetica').fontSize(11).fillColor('#000000');
  doc.x = marginLeft;
}

/**
 * Streams a PDF of the QC report markdown to an Express response.
 * @param {import('express').Response} res
 * @param {{ markdown: string; reportCategory: string; reportKind?: 'qaqc'|'tbe_tq'|'tbe'|'tq'; id: string; userDisplayName: string; generatedAt: Date|string }} opts
 */
function normalizePdfTitleCategory(reportCategory, reportKind) {
  const cat = String(reportCategory || '').trim();
  if (reportKind === 'tbe_tq' || reportKind === 'tbe' || reportKind === 'tq') return '';
  if (!cat || /^process$/i.test(cat)) return '';
  return cat;
}

function streamProcessReportPdf(res, opts) {
  let markdown = stripStructuredDataFromMarkdown(String(opts?.markdown || ''));
  markdown = markdown.replace(/^#\s*Process\s+(TBE\s*(?:&|and)\s*TQ\s+Report)\s*$/gim, '# $1');
  markdown = markdown.replace(/^#\s*Process\s+(TBE\s+Report)\s*$/gim, '# $1');
  markdown = markdown.replace(/^#\s*Process\s+(TQ\s+Report)\s*$/gim, '# $1');
  const reportCategory = normalizePdfTitleCategory(opts?.reportCategory, opts?.reportKind);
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
      ? 'TBE & TQ Report'
      : reportKind === 'tbe'
        ? 'TBE Report'
        : reportKind === 'tq'
          ? 'TQ Report'
          : reportCategory
            ? `${reportCategory} QA/QC Report`
            : 'QA/QC Report';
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
  const margins = pageMargins(margin);

  const doc = new PDFDocument({
    margins,
    size: 'LETTER',
    layout: 'portrait',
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
    const { marginLeft, marginRight, textWidth, pageWidth, footerY, footerRuleY } = getPageLayout(
      doc,
      margin,
    );
    const generatedLabel = formatGeneratedAt(generatedAt);
    const pageLabel = `Page ${currentPage}`;
    doc.save();
    doc
      .moveTo(marginLeft, footerRuleY)
      .lineTo(pageWidth - marginRight, footerRuleY)
      .strokeColor('#cccccc')
      .lineWidth(0.5)
      .stroke();
    doc.strokeColor('#000000').lineWidth(1);

    doc.font('Helvetica').fontSize(6).fillColor('#333333');
    doc.text(generatedLabel, marginLeft, HEADER_Y, { lineBreak: false });

    doc.font('Helvetica-Bold').fontSize(6).fillColor('#333333');
    const brandX = marginLeft + textWidth - doc.widthOfString(headerBrand);
    doc.text(headerBrand, brandX, HEADER_Y, { lineBreak: false });

    doc.font('Helvetica').fontSize(7).fillColor('#333333');
    doc.text(pageLabel, marginLeft, footerY, { lineBreak: false });

    doc.font('Helvetica').fontSize(7).fillColor('#333333');
    const copyrightX = marginLeft + textWidth - doc.widthOfString(copyrightText);
    doc.text(copyrightText, copyrightX, footerY, { lineBreak: false });

    doc.restore();
    isDrawingPageChrome = false;
  };

  doc.on('pageAdded', () => {
    if (isDrawingPageChrome) return;
    pageNumber += 1;
    drawPageChrome(pageNumber);
    doc.x = margins.left;
    doc.y = CONTENT_START_Y;
  });

  drawPageChrome(pageNumber);
  doc.x = margins.left;
  doc.y = CONTENT_START_Y;

  doc.fillColor('#000000').fontSize(11);

  let blocks = parseMarkdownBlocks(markdown);
  const { banner, rest } = peelReportBannerBlocks(blocks, reportKind);
  blocks = rest;
  const BASE_FONT_SIZE = 11;
  const resetCursorToLeft = () => {
    doc.x = margins.left;
  };

  const addContentPage = () => {
    doc.addPage({ size: 'LETTER', layout: 'portrait', margins });
    doc.x = margins.left;
    doc.y = CONTENT_START_Y;
  };

  const ensureHeight = (requiredHeight = 0) => {
    const { bottomLimit } = getPageLayout(doc, margin);
    if (doc.y + requiredHeight <= bottomLimit) return;
    addContentPage();
  };

  const layoutWithMarginRef = () => ({
    ...getPageLayout(doc, margin),
    marginRef: margin,
  });

  if (banner.length) {
    renderCenteredBanner(doc, banner, margin, ensureHeight);
  }

  for (const block of blocks) {
    resetCursorToLeft();

    if (block.type === 'blank') {
      ensureHeight(8);
      doc.moveDown(0.35);
      continue;
    }

    if (block.type === 'divider') {
      const { pageWidth, marginLeft, marginRight } = getPageLayout(doc, margin);
      const y = doc.y + 4;
      doc
        .moveTo(marginLeft, y)
        .lineTo(pageWidth - marginRight, y)
        .strokeColor('#cccccc')
        .lineWidth(0.5)
        .stroke();
      doc.strokeColor('#000000').lineWidth(1);
      doc.moveDown(0.75);
      continue;
    }

    if (block.type === 'heading') {
      const layout = layoutWithMarginRef();
      const isSectionHeading = /^section\s+\d+/i.test(block.text);
      if (isEngineBannerHeading(block.text) || isReportMainTitle(block.text, reportKind)) {
        continue;
      }
      const size = Math.max(12, 20 - block.level * 2);
      ensureHeight(size * 1.6);
      if (isSectionHeading) {
        doc.moveDown(1.0);
      }
      doc.moveDown(0.2);
      renderPaginatedBlock(doc, block.text, layout, {
        font: 'Helvetica-Bold',
        fontSize: size,
        lineGap: 2,
      }, addContentPage);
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

      ensurePortraitPage(doc, margins, addContentPage);
      const { marginLeft, textWidth, bottomLimit } = getPageLayout(doc, margin);
      const kvFontSize = 9;
      const [col1Width, col2Width] = computeKeyValueColumnWidths(
        doc,
        keyValueGroup,
        textWidth,
        kvFontSize,
      );
      const kvOffsets = [marginLeft, marginLeft + col1Width];
      const kvWidths = [col1Width, col2Width];

      let y = doc.y;
      const headerCells = ['Field', 'Value'];
      const headerHeight = measureRowHeight(doc, headerCells, kvWidths, 'Helvetica-Bold', kvFontSize, 2);
      ensureHeight(headerHeight + TABLE_MIN_ROW_HEIGHT);
      y = doc.y;
      drawTableRow(
        doc,
        y,
        headerCells,
        kvWidths,
        kvOffsets,
        headerHeight,
        'Helvetica-Bold',
        kvFontSize,
        2,
        marginLeft,
      );
      y = doc.y;

      for (const row of keyValueGroup) {
        const labelText = plainLine(row.label || '-');
        const valueText = plainLine(row.value || '-');
        doc.font('Helvetica-Bold').fontSize(kvFontSize);
        const labelH = doc.heightOfString(labelText, {
          width: kvWidths[0] - TABLE_CELL_PAD_X * 2,
          lineGap: 1,
        });
        doc.font('Helvetica').fontSize(kvFontSize);
        const valueH = doc.heightOfString(valueText, {
          width: kvWidths[1] - TABLE_CELL_PAD_X * 2,
          lineGap: 1,
        });
        const rowHeight = Math.max(TABLE_MIN_ROW_HEIGHT, labelH + TABLE_CELL_PAD_Y * 2, valueH + TABLE_CELL_PAD_Y * 2);

        if (y + rowHeight > bottomLimit) {
          addContentPage();
          y = doc.y;
        }

        doc.rect(kvOffsets[0], y, kvWidths[0], rowHeight).stroke('#000000');
        doc.rect(kvOffsets[1], y, kvWidths[1], rowHeight).stroke('#000000');
        doc.font('Helvetica-Bold').fontSize(kvFontSize).fillColor('#000000');
        const innerH = Math.max(8, rowHeight - TABLE_CELL_PAD_Y * 2);
        doc.text(labelText, kvOffsets[0] + TABLE_CELL_PAD_X, y + TABLE_CELL_PAD_Y, {
          width: kvWidths[0] - TABLE_CELL_PAD_X * 2,
          height: innerH,
          lineGap: 1,
        });
        doc.font('Helvetica').fontSize(kvFontSize);
        doc.text(valueText, kvOffsets[1] + TABLE_CELL_PAD_X, y + TABLE_CELL_PAD_Y, {
          width: kvWidths[1] - TABLE_CELL_PAD_X * 2,
          height: innerH,
          lineGap: 1,
        });
        y += rowHeight;
        doc.x = marginLeft;
        doc.y = y;
      }

      doc.y = y + 8;
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      continue;
    }

    if (block.type === 'ordered') {
      const layout = layoutWithMarginRef();
      ensureHeight(18);
      renderPaginatedBlock(
        doc,
        `${block.index}. ${block.text}`,
        layout,
        { indent: 8 },
        addContentPage,
      );
      continue;
    }

    if (block.type === 'bulletList') {
      const layout = layoutWithMarginRef();
      ensureHeight(18);
      renderBulletList(doc, block.items, layout, { lineGap: 1.5 }, addContentPage);
      doc.moveDown(0.1);
      continue;
    }

    if (block.type === 'code') {
      const layout = layoutWithMarginRef();
      doc.moveDown(0.2);
      for (const line of block.lines.length ? block.lines : ['']) {
        renderPaginatedBlock(
          doc,
          plainLine(line) || ' ',
          layout,
          { font: 'Courier', fontSize: 9 },
          addContentPage,
        );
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
      const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
      const normalizedHeaders = Array.from({ length: colCount }, (_, i) => headers[i] || '-');
      const normalizedRows = rows.map((row) =>
        Array.from({ length: colCount }, (_, i) => row[i] || '-'),
      );

      ensurePortraitPage(doc, margins, addContentPage);

      const buildTableMetrics = () => {
        const layout = getPageLayout(doc, margin);
        const weights = computeColumnWeights(normalizedHeaders, normalizedRows);
        const fontSize = tableFontSize(colCount, layout.textWidth);
        const colWidths = computeColumnWidths(weights, layout.textWidth, colCount);
        const colOff = columnOffsets(colWidths, layout.marginLeft);
        return { ...layout, fontSize, colWidths, colOff };
      };

      let metrics = buildTableMetrics();

      const drawHeaderRow = (startY, m) => {
        const headerHeight = measureRowHeight(
          doc,
          normalizedHeaders,
          m.colWidths,
          'Helvetica-Bold',
          m.fontSize,
          colCount,
        );
        drawTableRow(
          doc,
          startY,
          normalizedHeaders,
          m.colWidths,
          m.colOff,
          headerHeight,
          'Helvetica-Bold',
          m.fontSize,
          colCount,
          m.marginLeft,
        );
        return doc.y;
      };

      let y = doc.y;
      let firstHeaderHeight = measureRowHeight(
        doc,
        normalizedHeaders,
        metrics.colWidths,
        'Helvetica-Bold',
        metrics.fontSize,
        colCount,
      );
      if (y + firstHeaderHeight > metrics.bottomLimit) {
        addContentPage();
        metrics = buildTableMetrics();
        y = doc.y;
        firstHeaderHeight = measureRowHeight(
          doc,
          normalizedHeaders,
          metrics.colWidths,
          'Helvetica-Bold',
          metrics.fontSize,
          colCount,
        );
      }

      y = drawHeaderRow(y, metrics);

      for (const row of normalizedRows) {
        const rowHeight = measureRowHeight(
          doc,
          row,
          metrics.colWidths,
          'Helvetica',
          metrics.fontSize,
          colCount,
        );
        if (y + rowHeight > metrics.bottomLimit) {
          addContentPage();
          metrics = buildTableMetrics();
          y = doc.y;
          y = drawHeaderRow(y, metrics);
        }
        drawTableRow(
          doc,
          y,
          row,
          metrics.colWidths,
          metrics.colOff,
          rowHeight,
          'Helvetica',
          metrics.fontSize,
          colCount,
          metrics.marginLeft,
        );
        y = doc.y;
      }

      doc.y = y + 6;
      resetCursorToLeft();
      doc.font('Helvetica').fontSize(BASE_FONT_SIZE).fillColor('#000000');
      continue;
    }

    ensureHeight(18);
    resetCursorToLeft();
    const layout = layoutWithMarginRef();
    renderPaginatedBlock(doc, block.text, layout, { lineGap: 1.5 }, addContentPage);
  }

  doc.end();
}

module.exports = { streamProcessReportPdf };
