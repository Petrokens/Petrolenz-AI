const PDFDocument = require('pdfkit');
const { stripStructuredDataFromMarkdown, normalizeDocumentListsInMarkdown } = require('../utils/tbeReportStructured');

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
/** Evaluation header lines: "Evaluation date: 2026-05-21" (not URLs or markdown headings). */
const PLAIN_KEY_VALUE_LINE = /^\s*([A-Za-z][A-Za-z0-9\s/&.'-]{2,80}):\s+(.+)\s*$/;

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

const TABLE_CELL_PAD_X = 7;
const TABLE_CELL_PAD_Y = 7;
const TABLE_CELL_LINE_GAP = 3;
const TABLE_MIN_ROW_HEIGHT = 20;
const TABLE_FONT_FLOOR = 8;
const FOOTER_FONT_SIZE = 7;
const FOOTER_BOTTOM_PAD = 4;
const FOOTER_TEXT_BAND = 8;
const FOOTER_RULE_GAP_ABOVE_TEXT = 4;
const FOOTER_CONTENT_GAP = 4;
const FOOTER_RESERVE =
  FOOTER_CONTENT_GAP + FOOTER_RULE_GAP_ABOVE_TEXT + FOOTER_TEXT_BAND + FOOTER_BOTTOM_PAD;
const CONTENT_START_Y = 58;
const HEADER_Y = 16;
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
  const footerY = pageHeight - FOOTER_BOTTOM_PAD - FOOTER_TEXT_BAND;
  const footerRuleY = footerY - FOOTER_RULE_GAP_ABOVE_TEXT;
  return {
    pageWidth,
    pageHeight,
    marginLeft: left,
    marginRight: right,
    textWidth: pageWidth - left - right,
    bottomLimit: pageHeight - bottom,
    footerY,
    footerRuleY,
  };
}

/** Portrait table font — larger base size; only modest shrink for very wide tables. */
function tableFontSize(colCount, textWidth) {
  const density = colCount / Math.max(textWidth / 72, 1);
  // Landscape (constructability findings) has more width — keep readable sizes for 7-col tables.
  const widePage = textWidth >= 680;
  let size = widePage ? 10 : 11;
  if (colCount >= 12 || density > 0.28) size = widePage ? 8 : 8.5;
  else if (colCount >= 10) size = widePage ? 8.5 : 9;
  else if (colCount >= 8) size = widePage ? 9 : 9.5;
  else if (colCount >= 7) size = widePage ? 9.5 : 10;
  else if (colCount >= 6) size = widePage ? 9.5 : 10;
  else if (colCount >= 5) size = widePage ? 10 : 10.5;
  else if (colCount >= 4) size = 10.5;
  return Math.max(TABLE_FONT_FLOOR, size);
}

function computeColumnWeights(headers, rows, doc = null, fontSize = 10) {
  const colCount = Math.max(1, headers.length);
  const weights = new Array(colCount).fill(12);
  const bump = (cells, bold = false) => {
    cells.forEach((cell, i) => {
      if (i >= colCount) return;
      const text = plainLine(cell || '');
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      const chars = Math.min(text.length, 200);
      let score = Math.sqrt(chars) * 3.2 + Math.min(wordCount, 12) * 3.5;
      if (doc) {
        doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(fontSize);
        score = Math.max(score, doc.widthOfString(text) * 0.85);
      }
      weights[i] = Math.max(weights[i], score);
    });
  };
  bump(headers, true);
  rows.forEach((row) => bump(row, false));
  if (colCount > 2) weights[0] *= 1.45;
  if (colCount >= 6) {
    weights[0] *= 1.1;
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

function ensurePortraitPage(doc, margins, addContentPage, preferredLayout = 'portrait') {
  if (preferredLayout === 'landscape') {
    if (doc.page.height > doc.page.width) {
      addContentPage();
    }
    return;
  }
  if (doc.page.width > doc.page.height) {
    addContentPage();
  }
}

const COMPLIANCE_STATUS_RE =
  /^(compliant|partial|not\s+compliant|not\s+stated|n\/a|hold|recommended|not\s+recommended)$/i;

function longestTokenWidth(doc, text, font, fontSize) {
  doc.font(font).fontSize(fontSize);
  const tokens = plainLine(text)
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return 0;
  return Math.max(...tokens.map((token) => doc.widthOfString(token)));
}

function classifyTableColumn(header) {
  const h = plainLine(header || '').toLowerCase();
  if (/compliance/i.test(h)) return 'compliance';
  if (/recommended\s*action|^action$/i.test(h.trim())) return 'action';
  if (/remark|detail/i.test(h)) return 'remarks';
  if (/finding\s*id|^id$/i.test(h.trim()) || /^cri-/i.test(h.trim())) return 'findingId';
  if (/^no\.?$|^#|^sr\.?$|^\d+$/.test(h.trim())) return 'index';
  if (/severity/i.test(h)) return 'severity';
  if (/^category$/i.test(h.trim()) || /\bcategory\b/i.test(h)) return 'category';
  if (/^location$/i.test(h.trim()) || /\blocation\b/i.test(h)) return 'location';
  if (/^title$/i.test(h.trim())) return 'title';
  if (/priority/i.test(h)) return 'priority';
  if (/^tq\s*ref\b|tq\s*reference/i.test(h)) return 'tqRef';
  if (/^topic$/i.test(h.trim()) || (/\btopic\b/i.test(h) && !/commercial/i.test(h))) return 'cqTopic';
  if (/reference/i.test(h)) return 'reference';
  if (/commercial\s*query/i.test(h)) return 'query';
  if (/vendor\s*reply|reply\s*summary/i.test(h)) return 'query';
  if (/technical\s*query|^query$/i.test(h)) return 'query';
  return 'flex';
}

const NARROW_COLUMN_MAX_WIDTH = {
  tqRef: 68,
  cqTopic: 96,
  findingId: 72,
  severity: 70,
  category: 88,
  location: 110,
  title: 130,
};

function measureColumnMinWidths(doc, headers, rows, textWidth, fontSize) {
  const colCount = Math.max(1, headers.length);
  const colTypes = headers.map((h) => classifyTableColumn(h));
  const mins = new Array(colCount).fill(40);
  const pad = TABLE_CELL_PAD_X * 2 + 12;

  doc.font('Helvetica-Bold').fontSize(fontSize);
  const compliantW = doc.widthOfString('Compliant') + pad;
  const notCompliantW = doc.widthOfString('Not Compliant') + pad;
  doc.font('Helvetica').fontSize(fontSize);
  const importantW = doc.widthOfString('Important') + pad;
  const criticalW = doc.widthOfString('Critical') + pad;

  for (let i = 0; i < colCount; i += 1) {
    const header = plainLine(headers[i] || '');
    const type = colTypes[i];

    doc.font('Helvetica-Bold').fontSize(fontSize);
    const headerWords = longestTokenWidth(doc, header, 'Helvetica-Bold', fontSize) + pad;
    const headerLine = doc.widthOfString(header) + pad;

    if (type === 'compliance') {
      mins[i] = Math.max(mins[i], compliantW, notCompliantW, headerWords, 76);
    } else if (type === 'remarks' || type === 'action') {
      mins[i] = Math.max(mins[i], headerWords, type === 'action' ? 100 : 92);
    } else if (type === 'index' || type === 'findingId') {
      mins[i] = Math.max(mins[i], headerWords, type === 'findingId' ? 48 : 34);
    } else if (type === 'priority' || type === 'severity') {
      mins[i] = Math.max(mins[i], headerWords, importantW, criticalW, type === 'severity' ? 70 : 88);
    } else if (type === 'category') {
      mins[i] = Math.max(mins[i], headerWords, 72);
    } else if (type === 'location') {
      mins[i] = Math.max(mins[i], headerWords, 84);
    } else if (type === 'title') {
      mins[i] = Math.max(mins[i], headerWords, 96);
    } else if (type === 'tqRef' || type === 'cqTopic') {
      doc.font('Helvetica').fontSize(fontSize);
      const sampleW =
        type === 'tqRef'
          ? doc.widthOfString('TQ-000') + pad
          : doc.widthOfString('Delivery schedule') + pad;
      const cap = NARROW_COLUMN_MAX_WIDTH[type];
      mins[i] = Math.min(Math.max(mins[i], sampleW, headerWords, 44), cap);
    } else if (type === 'reference') {
      mins[i] = Math.max(mins[i], headerWords, 96, Math.min(headerLine, textWidth * 0.3));
    } else if (type === 'query') {
      mins[i] = Math.max(mins[i], headerWords, textWidth * 0.2);
    } else {
      mins[i] = Math.max(mins[i], headerWords, 52);
    }
  }

  for (const row of rows) {
    for (let i = 0; i < colCount; i += 1) {
      const cell = plainLine(row[i] || '-');
      const tokenW = longestTokenWidth(doc, cell, 'Helvetica', fontSize) + pad;
      mins[i] = Math.max(mins[i], tokenW);
      if (COMPLIANCE_STATUS_RE.test(cell.trim())) {
        doc.font('Helvetica').fontSize(fontSize);
        mins[i] = Math.max(mins[i], doc.widthOfString(cell.trim()) + pad);
      }
      if (colTypes[i] === 'priority' || colTypes[i] === 'severity') {
        doc.font('Helvetica').fontSize(fontSize);
        mins[i] = Math.max(mins[i], doc.widthOfString(cell.trim()) + pad, importantW, criticalW);
      }
      const narrowCap = NARROW_COLUMN_MAX_WIDTH[colTypes[i]];
      if (narrowCap) {
        mins[i] = Math.min(mins[i], narrowCap);
      }
    }
  }

  return { mins, colTypes };
}

function applyNarrowColumnCaps(widths, colTypes, textWidth, primaryIdx) {
  const out = [...widths];
  let reclaimed = 0;
  for (let i = 0; i < out.length; i += 1) {
    const cap = NARROW_COLUMN_MAX_WIDTH[colTypes[i]];
    if (cap && out[i] > cap) {
      reclaimed += out[i] - cap;
      out[i] = cap;
    }
  }
  if (reclaimed > 0.5 && primaryIdx >= 0 && primaryIdx < out.length) {
    out[primaryIdx] += reclaimed;
  }
  const sum = out.reduce((s, w) => s + w, 0);
  if (Math.abs(sum - textWidth) > 0.5 && primaryIdx >= 0 && primaryIdx < out.length) {
    out[primaryIdx] += textWidth - sum;
  }
  return out;
}

function findPrimaryFlexColumnIndex(headers, colTypes) {
  let idx = colTypes.findIndex((t) => t === 'remarks' || t === 'action' || t === 'query' || t === 'flex');
  if (idx >= 0) {
    const remarksIdx = colTypes.findIndex((t) => t === 'remarks');
    if (remarksIdx >= 0) return remarksIdx;
    return idx;
  }
  let best = 0;
  let bestLen = -1;
  headers.forEach((h, i) => {
    if (
      colTypes[i] === 'index' ||
      colTypes[i] === 'findingId' ||
      colTypes[i] === 'severity' ||
      colTypes[i] === 'category' ||
      colTypes[i] === 'priority' ||
      colTypes[i] === 'tqRef' ||
      colTypes[i] === 'cqTopic'
    ) {
      return;
    }
    const len = plainLine(h).length;
    if (len > bestLen) {
      bestLen = len;
      best = i;
    }
  });
  return best;
}

/** Allocate column widths: fixed cols keep mins, primary column absorbs remaining page width. */
function layoutFlexibleTableColumns(headers, mins, colTypes, textWidth) {
  const floors = [...mins];
  const primary = findPrimaryFlexColumnIndex(headers, colTypes);

  let widths = [...floors];
  const fixedSum = widths.reduce((sum, w, i) => (i === primary ? sum : sum + w), 0);
  widths[primary] = Math.max(floors[primary] * 0.5, textWidth - fixedSum);

  let sum = widths.reduce((s, w) => s + w, 0);
  if (sum > textWidth + 0.5) {
    let overflow = sum - textWidth;
    const shrinkOrder = widths
      .map((w, i) => ({ i, w, type: colTypes[i], slack: w - floors[i] }))
      .filter((c) => c.i !== primary && c.slack > 0.5)
      .sort((a, b) => {
        const pri = {
          flex: 0,
          remarks: 0,
          action: 1,
          query: 1,
          title: 2,
          location: 2,
          reference: 3,
          category: 4,
          compliance: 4,
          index: 5,
          findingId: 5,
          tqRef: 5,
          cqTopic: 5,
          severity: 6,
          priority: 6,
        };
        return (pri[a.type] ?? 2) - (pri[b.type] ?? 2) || b.slack - a.slack;
      });

    for (const col of shrinkOrder) {
      if (overflow <= 0.5) break;
      const cut = Math.min(col.slack, overflow);
      widths[col.i] -= cut;
      overflow -= cut;
    }
    if (overflow > 0.5) {
      widths[primary] = Math.max(floors[primary] * 0.75, widths[primary] - overflow);
    }
  }

  sum = widths.reduce((s, w) => s + w, 0);
  if (sum < textWidth - 0.5) {
    widths[primary] += textWidth - sum;
  } else if (sum > textWidth + 0.5) {
    const scale = textWidth / sum;
    widths = widths.map((w, i) => w * scale);
  }

  widths = normalizeWidthsToPage(widths, textWidth);
  return applyNarrowColumnCaps(widths, colTypes, textWidth, primary);
}

function normalizeWidthsToPage(widths, textWidth) {
  const rounded = widths.map((w) => Math.max(8, w));
  let sum = rounded.reduce((s, w) => s + w, 0);
  if (sum <= 0) return [textWidth];
  if (Math.abs(sum - textWidth) > 0.5) {
    const scale = textWidth / sum;
    const scaled = rounded.map((w) => w * scale);
    const drift = textWidth - scaled.reduce((s, w) => s + w, 0);
    scaled[scaled.length - 1] += drift;
    return scaled;
  }
  return rounded;
}

function textWidthCapEstimate(text, fontSize) {
  const len = String(text || '').length;
  return Math.sqrt(Math.max(len, 1)) * fontSize * 0.62 + TABLE_CELL_PAD_X * 2 + 14;
}

function distributeExtraColumnWidth(widths, textWidth, contentMins, weights) {
  const sum = widths.reduce((s, w) => s + w, 0);
  const extra = textWidth - sum;
  if (extra <= 0.5) return widths;
  const flex = widths.map((w, i) => Math.max(w, (contentMins?.[i] ?? 0) * 0.5 + (weights[i] ?? 1)));
  const flexTotal = flex.reduce((s, v) => s + v, 0) || 1;
  return widths.map((w, i) => w + (flex[i] / flexTotal) * extra);
}

function computeColumnWidths(weights, textWidth, colCount = weights.length, contentMins = null) {
  const floors = Array.isArray(contentMins) ? contentMins : new Array(colCount).fill(0);
  const total = weights.reduce((sum, w) => sum + w, 0) || 1;

  let widths = weights.map((w, i) => {
    const weightShare = (w / total) * textWidth;
    return Math.max(floors[i] || 0, weightShare);
  });

  let sum = widths.reduce((s, w) => s + w, 0);
  if (sum > textWidth) {
    const scale = textWidth / sum;
    widths = widths.map((w, i) => Math.max(floors[i] || 0, w * scale));
    sum = widths.reduce((s, w) => s + w, 0);
  }

  if (sum < textWidth) {
    return distributeExtraColumnWidth(widths, textWidth, floors, weights);
  }
  return widths;
}

function computeFlexibleColumnWidths(doc, headers, rows, textWidth, fontSize) {
  const { mins, colTypes } = measureColumnMinWidths(doc, headers, rows, textWidth, fontSize);
  return layoutFlexibleTableColumns(headers, mins, colTypes, textWidth);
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

function findNextNonBlankBlock(blocks, fromIndex) {
  for (let i = fromIndex + 1; i < blocks.length; i += 1) {
    if (blocks[i].type !== 'blank') return blocks[i];
  }
  return null;
}

function findKeyValueStartIndex(blocks, fromIndex) {
  for (let i = fromIndex + 1; i < blocks.length; i += 1) {
    if (blocks[i]?.type === 'keyValue') return i;
    if (blocks[i]?.type !== 'blank' && blocks[i]?.type !== 'paragraph') return -1;
  }
  return -1;
}

function collectKeyValueGroupFromBlocks(blocks, startIndex) {
  const group = [];
  let i = startIndex;
  while (i < blocks.length && blocks[i]?.type === 'keyValue') {
    group.push(blocks[i]);
    i += 1;
  }
  return group;
}

function measureKeyValueRowHeight(doc, row, kvWidths, kvFontSize) {
  const labelText = plainLine(row.label || '-');
  const valueText = plainLine(row.value || '-');
  const labelH = measureCellTextHeight(
    doc,
    labelText,
    kvWidths[0] - TABLE_CELL_PAD_X * 2,
    'Helvetica-Bold',
    kvFontSize,
    'left',
  );
  const valueH = measureCellTextHeight(
    doc,
    valueText,
    kvWidths[1] - TABLE_CELL_PAD_X * 2,
    'Helvetica',
    kvFontSize,
    'left',
  );
  return Math.max(
    TABLE_MIN_ROW_HEIGHT,
    labelH + TABLE_CELL_PAD_Y * 2,
    valueH + TABLE_CELL_PAD_Y * 2,
  );
}

/** Total height for a Field/Value table — used to avoid splitting across pages. */
function measureKeyValueGroupTotalHeight(doc, keyValueGroup, textWidth, kvFontSize = 11) {
  if (!keyValueGroup.length) return 0;
  const [col1Width, col2Width] = computeKeyValueColumnWidths(
    doc,
    keyValueGroup,
    textWidth,
    kvFontSize,
  );
  const kvWidths = [col1Width, col2Width];
  const headerHeight = measureRowHeight(
    doc,
    ['Field', 'Value'],
    kvWidths,
    'Helvetica-Bold',
    kvFontSize,
    2,
  );
  let total = headerHeight;
  for (const row of keyValueGroup) {
    total += measureKeyValueRowHeight(doc, row, kvWidths, kvFontSize);
  }
  return total + 10;
}

function normalizeTableBlock(tableLines) {
  const headers = splitTableCells(tableLines[0] || '');
  const hasDivider = MARKDOWN_TABLE_DIVIDER.test(tableLines[1] || '');
  const rowLines = hasDivider ? tableLines.slice(2) : tableLines.slice(1);
  const rows = rowLines.map(splitTableCells);
  const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
  const normalizedHeaders = Array.from({ length: colCount }, (_, i) => headers[i] || '-');
  const normalizedRows = rows.map((row) =>
    Array.from({ length: colCount }, (_, i) => row[i] || '-'),
  );
  return { normalizedHeaders, normalizedRows, colCount };
}

/** Header + first data row height — used to avoid orphan table headers above the footer. */
function measureTableLeadIn(doc, tableBlock, margin) {
  const { normalizedHeaders, normalizedRows, colCount } = normalizeTableBlock(tableBlock.lines || []);
  const layout = getPageLayout(doc, margin);
  const fontSize = tableFontSize(colCount, layout.textWidth);
  const colWidths = computeFlexibleColumnWidths(
    doc,
    normalizedHeaders,
    normalizedRows,
    layout.textWidth,
    fontSize,
  );
  const columnAligns = inferColumnAlignments(normalizedHeaders, normalizedRows);
  const headerHeight = measureRowHeight(
    doc,
    normalizedHeaders,
    colWidths,
    'Helvetica-Bold',
    fontSize,
    colCount,
    columnAligns,
  );
  const firstRowHeight = normalizedRows.length
    ? measureRowHeight(doc, normalizedRows[0], colWidths, 'Helvetica', fontSize, colCount, columnAligns)
    : TABLE_MIN_ROW_HEIGHT;
  return headerHeight + firstRowHeight;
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

function measureRowHeight(doc, cells, colWidths, font, fontSize, colCount, columnAligns = null) {
  doc.font(font).fontSize(fontSize);
  let maxH = TABLE_MIN_ROW_HEIGHT;
  for (let c = 0; c < colCount; c += 1) {
    const innerW = Math.max(8, colWidths[c] - TABLE_CELL_PAD_X * 2);
    const h = doc.heightOfString(plainLine(cells[c] || '-'), {
      width: innerW,
      lineGap: TABLE_CELL_LINE_GAP,
      align: columnAligns?.[c] || 'left',
    });
    maxH = Math.max(maxH, h + TABLE_CELL_PAD_Y * 2);
  }
  return maxH;
}

const CENTER_HEADER_RE =
  /^(no\.?|#|s\.?\s*no\.?|sr\.?|item|ref\.?|priority|status|rank|id|verdict|yes\/no|action|severity|category|finding\s*id)$/i;

function isNumericTableCell(text) {
  const t = String(text || '').trim();
  if (!t || t === '-' || /^n\/?a$/i.test(t)) return false;
  if (!/\d/.test(t)) return false;
  const stripped = t.replace(/[,$€£%+\-–—\s]/g, '');
  return stripped.length > 0 && /^[\d.]+$/.test(stripped);
}

/** Per-column horizontal alignment from header labels and cell content. */
function inferColumnAlignments(headers, rows) {
  const colCount = Math.max(1, headers.length);
  const aligns = [];
  const colTypes = headers.map((h) => classifyTableColumn(h));

  for (let c = 0; c < colCount; c += 1) {
    const header = plainLine(headers[c] || '').trim();
    const headerKey = header.toLowerCase();
    const type = colTypes[c];

    if (type === 'findingId' || type === 'index' || type === 'severity' || type === 'category') {
      aligns.push('center');
      continue;
    }

    if (/^no\.?$/i.test(headerKey.trim()) || CENTER_HEADER_RE.test(headerKey)) {
      aligns.push('center');
      continue;
    }

    if (/^tq\s*ref\b/i.test(headerKey)) {
      aligns.push('center');
      continue;
    }

    if (/^topic$/i.test(headerKey.trim())) {
      aligns.push('center');
      continue;
    }

    if (/priority/i.test(headerKey)) {
      aligns.push('left');
      continue;
    }

    if (/compliance/i.test(headerKey)) {
      aligns.push('center');
      continue;
    }

    if (
      type === 'remarks' ||
      type === 'action' ||
      type === 'title' ||
      type === 'location' ||
      /^(remark|comment|description|requirement|criteria|query|reference|vendor|deviation|topic|mitigation|document|project|package|prepared|mr\s|location|title|detail|recommended)/i.test(
        header,
      ) ||
      /remark|comment|description|requirement|criteria|query|reference|detail|action/i.test(headerKey)
    ) {
      aligns.push('left');
      continue;
    }

    const samples = rows
      .slice(0, 16)
      .map((row) => plainLine(row[c] || '').trim())
      .filter((s) => s && s !== '-');
    const numericCount = samples.filter(isNumericTableCell).length;
    if (samples.length >= 2 && numericCount / samples.length >= 0.6) {
      aligns.push('right');
      continue;
    }

    const shortCount = samples.filter((s) => s.length <= 14).length;
    if (samples.length >= 2 && shortCount / samples.length >= 0.7 && c > 0) {
      aligns.push('center');
      continue;
    }

    aligns.push('left');
  }

  return aligns;
}

function measureCellTextHeight(doc, text, innerW, font, fontSize, align) {
  doc.font(font).fontSize(fontSize);
  return doc.heightOfString(text, {
    width: innerW,
    lineGap: TABLE_CELL_LINE_GAP,
    align: align || 'left',
  });
}

function drawTableCell(doc, opts) {
  const {
    x,
    y,
    w,
    rowHeight,
    text,
    font,
    fontSize,
    align = 'left',
    valign = 'top',
  } = opts;
  const innerW = Math.max(8, w - TABLE_CELL_PAD_X * 2);
  const innerH = Math.max(8, rowHeight - TABLE_CELL_PAD_Y * 2);
  const content = plainLine(text || '-');

  doc.font(font).fontSize(fontSize).fillColor('#000000');
  const textH = measureCellTextHeight(doc, content, innerW, font, fontSize, align);

  let textY = y + TABLE_CELL_PAD_Y;
  if (valign === 'middle' && textH < innerH - 1) {
    textY = y + TABLE_CELL_PAD_Y + (innerH - textH) / 2;
  }

  doc.text(content, x + TABLE_CELL_PAD_X, textY, {
    width: innerW,
    lineGap: TABLE_CELL_LINE_GAP,
    align,
  });
}

function drawTableRow(
  doc,
  y,
  cells,
  colWidths,
  colOffsets,
  rowHeight,
  font,
  fontSize,
  colCount,
  margin,
  columnAligns = null,
  { headerRow = false } = {},
) {
  doc.fillColor('#000000');
  for (let c = 0; c < colCount; c += 1) {
    const x = colOffsets[c];
    const w = colWidths[c];
    doc.rect(x, y, w, rowHeight).stroke('#000000');

    const headerText = plainLine(cells[c] || '');
    const align = headerRow
      ? headerText.includes(' ') && headerText.length > 10
        ? 'left'
        : 'center'
      : columnAligns?.[c] || 'left';
    const innerW = Math.max(8, w - TABLE_CELL_PAD_X * 2);
    const content = plainLine(cells[c] || '-');
    doc.font(font).fontSize(fontSize);
    const textH = measureCellTextHeight(doc, content, innerW, font, fontSize, align);
    const innerH = Math.max(8, rowHeight - TABLE_CELL_PAD_Y * 2);
    const isShortCell = textH < innerH * 0.65;
    const valign = headerRow || isShortCell ? 'middle' : 'top';

    drawTableCell(doc, {
      x,
      y,
      w,
      rowHeight,
      text: cells[c],
      font,
      fontSize,
      align,
      valign,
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
      const label = plainLine(keyValueMatch[1]);
      let value = plainLine(keyValueMatch[2]);
      const isDocList = /^(main|support)\s+document/i.test(label);
      if (isDocList) {
        const numbered = [];
        while (i + 1 < lines.length) {
          const next = (lines[i + 1] || '').trim();
          const numberedMatch = next.match(/^(\d+)\.\s+(.+)$/);
          if (!numberedMatch) break;
          numbered.push(plainLine(numberedMatch[2]));
          i += 1;
        }
        if (numbered.length) {
          value = numbered.map((name, idx) => `${idx + 1}. ${name}`).join('\n');
        } else if (value.includes(';')) {
          value = value
            .split(';')
            .map((part) => part.trim())
            .filter(Boolean)
            .map((name, idx) => `${idx + 1}. ${name}`)
            .join('\n');
        }
      }
      blocks.push({ type: 'keyValue', label, value });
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

    const plainKeyValueMatch = line.match(PLAIN_KEY_VALUE_LINE);
    if (plainKeyValueMatch) {
      blocks.push({
        type: 'keyValue',
        label: plainLine(plainKeyValueMatch[1].trim()),
        value: plainLine(plainKeyValueMatch[2].trim()),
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
  let doc;
  try {
  let markdown = normalizeDocumentListsInMarkdown(
    stripStructuredDataFromMarkdown(String(opts?.markdown || '')),
  );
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
  if (explicit === 'tbe' || explicit === 'tq' || explicit === 'tbe_tq' || explicit === 'constructability') {
    reportKind = explicit === 'tbe_tq' ? 'tbe_tq' : explicit;
  } else if (/TBE\s*(?:&|and)\s*TQ\s+Report/i.test(md) || /TGI\/TBR\s+Report/i.test(md)) {
    reportKind = 'tbe_tq';
  } else if (/#\s*.+?\s+TBE\s+Report\b/im.test(md)) {
    reportKind = 'tbe';
  } else if (/#\s*.+?\s+TQ\s+Report\b/im.test(md)) {
    reportKind = 'tq';
  } else if (
    /PETROLENS CONSTRUCTABILITY/i.test(md) ||
    /constructability\s+review/i.test(String(opts?.reportCategory || '')) ||
    /#\s*SECTION\s+1:\s*CONSTRUCTABILITY/i.test(md)
  ) {
    reportKind = 'constructability';
  }
  const pageLayout = reportKind === 'constructability' ? 'landscape' : 'portrait';
  const toolName =
    reportKind === 'tbe_tq'
      ? 'Petrolenz TBE & TQ Report Engine'
      : reportKind === 'tbe'
        ? 'Petrolenz TBE Report Engine'
        : reportKind === 'tq'
          ? 'Petrolenz TQ Report Engine'
          : reportKind === 'constructability'
            ? 'Petrolenz Constructability Review Engine'
            : 'Petrolenz QA/QC Report Engine';
  const userToolLabel = `User: ${userDisplayName} | Tool: ${toolName}`;
  const headerBrand =
    reportKind === 'tbe_tq'
      ? 'Petrolenz TBE / TQ System'
      : reportKind === 'constructability'
        ? 'Petrolenz Constructability System'
        : userToolLabel;
  const legalCompanyName = 'Petrokens Engineering and Services Pvt Ltd';
  const copyrightText = `Copyright © ${new Date().getFullYear()} ${legalCompanyName}`;

  const pdfTitle =
    reportKind === 'tbe_tq'
      ? 'TBE & TQ Report'
      : reportKind === 'tbe'
        ? 'TBE Report'
        : reportKind === 'tq'
          ? 'TQ Report'
          : reportKind === 'constructability'
            ? 'Constructability Review Report'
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
          : reportKind === 'constructability'
            ? `${safeFilenamePart(id)}-constructability-report.pdf`
            : `${safeFilenamePart(id)}-qa-qc-report.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const margin = reportKind === 'constructability' ? 24 : 28;
  const margins = pageMargins(margin);

  doc = new PDFDocument({
    margins,
    size: 'LETTER',
    layout: pageLayout,
    info: {
      Title: pdfTitle,
      Author: userDisplayName,
      CreationDate: generatedAt instanceof Date ? generatedAt : new Date(generatedAt),
    },
  });

  doc.on('error', (err) => {
    console.error('[processReportPdf] PDF stream error:', err);
    if (!res.writableEnded) res.end();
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

    doc.font('Helvetica').fontSize(FOOTER_FONT_SIZE).fillColor('#333333');
    doc.text(pageLabel, marginLeft, footerY, { lineBreak: false });

    doc.font('Helvetica').fontSize(FOOTER_FONT_SIZE).fillColor('#333333');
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
    doc.addPage({ size: 'LETTER', layout: pageLayout, margins });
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
      const blockIndex = blocks.indexOf(block);
      const nextBlock = findNextNonBlankBlock(blocks, blockIndex);
      const sectionFollowedByTable = isSectionHeading && nextBlock?.type === 'table';
      const kvStartIdx = isSectionHeading ? findKeyValueStartIndex(blocks, blockIndex) : -1;
      const sectionFollowedByKeyTable = kvStartIdx >= 0;
      const headingHeight = size * 1.6;
      if (sectionFollowedByTable) {
        ensureHeight(headingHeight + measureTableLeadIn(doc, nextBlock, margin) + 6);
      } else if (sectionFollowedByKeyTable) {
        const layout = layoutWithMarginRef();
        let bundleHeight = headingHeight + 0.8;
        for (let i = blockIndex + 1; i < kvStartIdx; i += 1) {
          const b = blocks[i];
          if (b?.type === 'paragraph') {
            doc.font('Helvetica').fontSize(BASE_FONT_SIZE);
            bundleHeight +=
              doc.heightOfString(b.text, { width: layout.textWidth, lineGap: 1.5 }) + 10;
          }
        }
        const kvGroup = collectKeyValueGroupFromBlocks(blocks, kvStartIdx);
        bundleHeight += measureKeyValueGroupTotalHeight(doc, kvGroup, layout.textWidth, 11);
        ensureHeight(bundleHeight + 6);
      } else {
        ensureHeight(headingHeight);
      }
      if (isSectionHeading) {
        doc.moveDown(sectionFollowedByTable || sectionFollowedByKeyTable ? 0.45 : 1.0);
      }
      doc.moveDown(0.2);
      renderPaginatedBlock(doc, block.text, layout, {
        font: 'Helvetica-Bold',
        fontSize: size,
        lineGap: 2,
      }, addContentPage);
      if (isSectionHeading) {
        doc.moveDown(sectionFollowedByTable || sectionFollowedByKeyTable ? 0.3 : 0.8);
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

      ensurePortraitPage(doc, margins, addContentPage, pageLayout);
      const { marginLeft, textWidth, bottomLimit } = getPageLayout(doc, margin);
      const kvFontSize = 11;
      const [col1Width, col2Width] = computeKeyValueColumnWidths(
        doc,
        keyValueGroup,
        textWidth,
        kvFontSize,
      );
      const kvOffsets = [marginLeft, marginLeft + col1Width];
      const kvWidths = [col1Width, col2Width];

      const kvGroupHeight = measureKeyValueGroupTotalHeight(doc, keyValueGroup, textWidth, kvFontSize);
      ensureHeight(kvGroupHeight);

      let y = doc.y;
      const headerCells = ['Field', 'Value'];
      const headerHeight = measureRowHeight(doc, headerCells, kvWidths, 'Helvetica-Bold', kvFontSize, 2);
      y = doc.y;
      const kvAligns = ['left', 'left'];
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
        kvAligns,
        { headerRow: true },
      );
      y = doc.y;

      for (const row of keyValueGroup) {
        const labelText = plainLine(row.label || '-');
        const valueText = plainLine(row.value || '-');
        const rowHeight = measureKeyValueRowHeight(doc, row, kvWidths, kvFontSize);

        doc.rect(kvOffsets[0], y, kvWidths[0], rowHeight).stroke('#000000');
        doc.rect(kvOffsets[1], y, kvWidths[1], rowHeight).stroke('#000000');
        drawTableCell(doc, {
          x: kvOffsets[0],
          y,
          w: kvWidths[0],
          rowHeight,
          text: labelText,
          font: 'Helvetica-Bold',
          fontSize: kvFontSize,
          align: 'left',
          valign: 'top',
        });
        drawTableCell(doc, {
          x: kvOffsets[1],
          y,
          w: kvWidths[1],
          rowHeight,
          text: valueText,
          font: 'Helvetica',
          fontSize: kvFontSize,
          align: 'left',
          valign: 'top',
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
      const { normalizedHeaders, normalizedRows, colCount } = normalizeTableBlock(tableLines);

      ensurePortraitPage(doc, margins, addContentPage, pageLayout);

      const buildTableMetrics = () => {
        const layout = getPageLayout(doc, margin);
        const fontSize = tableFontSize(colCount, layout.textWidth);
        const colWidths = computeFlexibleColumnWidths(
          doc,
          normalizedHeaders,
          normalizedRows,
          layout.textWidth,
          fontSize,
        );
        const colOff = columnOffsets(colWidths, layout.marginLeft);
        const columnAligns = inferColumnAlignments(normalizedHeaders, normalizedRows);
        return { ...layout, fontSize, colWidths, colOff, columnAligns };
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
          m.columnAligns,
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
          m.columnAligns,
          { headerRow: true },
        );
        return doc.y;
      };

      let y = doc.y;
      const firstRowHeight = normalizedRows.length
        ? measureRowHeight(
            doc,
            normalizedRows[0],
            metrics.colWidths,
            'Helvetica',
            metrics.fontSize,
            colCount,
            metrics.columnAligns,
          )
        : TABLE_MIN_ROW_HEIGHT;
      let firstHeaderHeight = measureRowHeight(
        doc,
        normalizedHeaders,
        metrics.colWidths,
        'Helvetica-Bold',
        metrics.fontSize,
        colCount,
        metrics.columnAligns,
      );
      const tableLeadIn = firstHeaderHeight + firstRowHeight;
      if (y + tableLeadIn > metrics.bottomLimit) {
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
          metrics.columnAligns,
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
          metrics.columnAligns,
        );
        if (y + rowHeight > metrics.bottomLimit) {
          addContentPage();
          metrics = buildTableMetrics();
          y = doc.y;
          const repeatHeaderHeight = measureRowHeight(
            doc,
            normalizedHeaders,
            metrics.colWidths,
            'Helvetica-Bold',
            metrics.fontSize,
            colCount,
            metrics.columnAligns,
          );
          if (y + repeatHeaderHeight + rowHeight <= metrics.bottomLimit) {
            y = drawHeaderRow(y, metrics);
          }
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
          metrics.columnAligns,
        );
        y = doc.y;
      }

      doc.y = y + 8;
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
  } catch (err) {
    console.error('[processReportPdf] PDF generation failed:', err);
    try {
      if (doc) doc.destroy();
    } catch (_destroyErr) {
      /* ignore */
    }
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Failed to generate PDF report.',
        details: err.message,
      });
      return;
    }
    if (!res.writableEnded) res.end();
  }
}

module.exports = { streamProcessReportPdf };
