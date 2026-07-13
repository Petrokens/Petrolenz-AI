const path = require('path');
const sharp = require('sharp');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const textract = require('textract');
const OpenAI = require('openai');
const { extractTextFromResponse } = require('./openaiService');
const { runOcrOnPagePngBase64, getLastOcrEngineUsed } = require('./pdfPageImageOcrService');

function resolveOcrProfile(documentTypeHint = '') {
  const hint = String(documentTypeHint || '').toLowerCase();
  if (
    /p&id|pid|drawing|sld|isometric|ga\b|plot[\s_-]?plan|equipment[\s_-]?layout|site[\s_-]?layout|layout[\s_-]?drawing|constructability|crane[\s_-]?access|schematic/.test(
      hint,
    )
  ) {
    return 'drawing';
  }
  if (/calc|sizing|hydraulic|stress|heat.?balance|simulation/.test(hint)) {
    return 'calculation';
  }
  return 'document';
}

function isPlotLayoutHint(documentTypeHint = '') {
  const hint = String(documentTypeHint || '').toLowerCase();
  return /plot[\s_-]?plan|equipment[\s_-]?layout|site[\s_-]?layout|layout[\s_-]?drawing|constructability|crane[\s_-]?access|laydown|lift[\s_-]?zone/.test(
    hint,
  );
}

function ocrEngineLabel() {
  const engine = getLastOcrEngineUsed();
  if (engine === 'paddleocr') return 'PaddleOCR';
  return 'Tesseract';
}

/**
 * Lazy-load canvas for pdf.js rasterization.
 * pdf.js 5+ uses @napi-rs/canvas internally (NodeCanvasFactory). Using Automattic `canvas` for the
 * viewport breaks drawImage when inline images are composited ("Image or Canvas expected").
 */
let resolvedCreateCanvas;
function getCreateCanvas() {
  if (resolvedCreateCanvas === null) return null;
  if (typeof resolvedCreateCanvas === 'function') return resolvedCreateCanvas;
  try {
    resolvedCreateCanvas = require('@napi-rs/canvas/node-canvas').createCanvas;
    return resolvedCreateCanvas;
  } catch (_napiError) {
    try {
      resolvedCreateCanvas = require('canvas').createCanvas;
      console.warn(
        '[documentTextService] @napi-rs/canvas failed to load; using node-canvas. ' +
          'Install @napi-rs/canvas for reliable pdf.js 5 rendering (avoids Image/Canvas drawImage errors).',
      );
    } catch (_error) {
      resolvedCreateCanvas = null;
    }
  }
  return resolvedCreateCanvas;
}

const MIN_NATIVE_TEXT_CHARS_FOR_OCR_SKIP = 120;
const MAX_PAGES_FOR_OCR = Number(process.env.PDF_OCR_MAX_PAGES || 20);
const TBE_FAST_PDF_PARSE_MIN_CHARS = Number(process.env.TBE_FAST_PDF_PARSE_MIN_CHARS || 600);
const TBE_FAST_OCR_MAX_PAGES = Number(process.env.TBE_FAST_OCR_MAX_PAGES || 8);
/** Same ceiling as OCR by default so mid-document drawing pages are not skipped. */
const MAX_PAGES_FOR_IMAGE_ANALYSIS = Number(
  process.env.PDF_IMAGE_ANALYSIS_MAX_PAGES || process.env.PDF_OCR_MAX_PAGES || 20,
);
const PDF_PAGE_RENDER_SCALE = Number(process.env.PDF_PAGE_RENDER_SCALE || 2.5);
const PDF_OCR_RENDER_SCALE = Number(process.env.PDF_OCR_RENDER_SCALE || PDF_PAGE_RENDER_SCALE || 2.5);
let cachedPdfJs = null;

async function getPdfJs() {
  if (cachedPdfJs) return cachedPdfJs;
  cachedPdfJs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  return cachedPdfJs;
}

function extractWithTextract(fileName, buffer) {
  return new Promise((resolve) => {
    textract.fromBufferWithName(fileName, buffer, (error, text) => {
      if (error) {
        return resolve('');
      }
      return resolve(String(text || '').trim());
    });
  });
}

async function extractPdfText(buffer) {
  // Some PDFs emit noisy TrueType warnings (e.g. "TT: undefined function: 32").
  // Silence only that known warning pattern during parsing.
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const message = args.map((arg) => String(arg)).join(' ');
    if (message.includes('TT: undefined function')) return;
    originalWarn(...args);
  };

  try {
    const parsed = await pdfParse(buffer);
    return String(parsed?.text || '').trim();
  } finally {
    console.warn = originalWarn;
  }
}

async function loadPdfDocument(buffer) {
  const pdfJs = await getPdfJs();
  const loadingTask = pdfJs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    isEvalSupported: false,
  });
  return loadingTask.promise;
}

async function extractPdfPagesFromDocument(pdf) {
  const pages = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const textItems = Array.isArray(textContent?.items) ? textContent.items : [];
    const nativeText = textItems
      .map((item) => String(item?.str || '').trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    pages.push({
      pageNumber: pageNum,
      nativeText,
      hasNativeText: nativeText.length > 0,
    });
  }
  return pages;
}

async function extractPdfPagesWithPdfJs(buffer) {
  const pdf = await loadPdfDocument(buffer);
  return extractPdfPagesFromDocument(pdf);
}

async function renderPdfPageToPngBase64FromDocument(pdf, pageNumber, scale = 2) {
  const createCanvas = getCreateCanvas();
  if (!createCanvas) {
    throw new Error('canvas is not installed or failed to load');
  }
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const context = canvas.getContext('2d');

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas.toBuffer('image/png').toString('base64');
}

async function renderPdfPageToPngBase64(buffer, pageNumber, scale = 2) {
  const pdf = await loadPdfDocument(buffer);
  return renderPdfPageToPngBase64FromDocument(pdf, pageNumber, scale);
}

/**
 * Downscale large PDF page PNGs before vision API (size limits / latency).
 * @param {string} base64Png
 * @returns {Promise<string>}
 */
async function preparePdfPagePngBase64ForVision(base64Png) {
  const trimmed = String(base64Png || '').trim();
  if (!trimmed) return '';

  const maxLongEdge = Number(process.env.PDF_VISION_MAX_LONG_EDGE || 2048);
  const buf = Buffer.from(trimmed, 'base64');
  const meta = await sharp(buf).metadata();
  const w = meta.width || 0;
  const h = meta.height || 0;
  if (!w || !h) return trimmed;

  const longEdge = Math.max(w, h);
  if (longEdge <= maxLongEdge) return trimmed;

  const scale = maxLongEdge / longEdge;
  const nw = Math.max(1, Math.round(w * scale));
  const nh = Math.max(1, Math.round(h * scale));

  const out = await sharp(buf)
    .resize(nw, nh, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 6 })
    .toBuffer();

  return out.toString('base64');
}

function getVisionClient() {
  const apiKey = String(process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

/**
 * Classify + extract engineering content from a rasterized page / image.
 * Covers scanned document images, 2D drawings, 3D design views/exports, and calculation sheets.
 */
async function analyzeEngineeringPageWithVision(base64Png, pageNumber, options = {}) {
  const client = getVisionClient();
  if (!client) return '';

  let imageB64 = String(base64Png || '').trim();
  try {
    imageB64 = await preparePdfPagePngBase64ForVision(imageB64);
  } catch (_error) {
    /* keep raw canvas PNG if sharp fails */
  }
  if (!imageB64) return '';

  const hint = String(options.documentTypeHint || '').trim();
  const hintLine = hint ? ` User selected document type hint: "${hint}".` : '';
  const plotLayoutMode = isPlotLayoutHint(hint);

  const plotLayoutExtra = plotLayoutMode
    ? '\nPLOT PLAN / SITE LAYOUT FOCUS (mandatory when page is a plot/layout):\n' +
      '- Identify: plot boundary, roads, crane pads, laydown areas, equipment tags, pipe racks, buildings, north arrow, scale\n' +
      '- Spatial notes: access roads width/clearance, crane swing/radius conflicts, congested corridors, brownfield tie-in zones\n' +
      '- Clearances: equipment-to-equipment, rack-to-equipment, maintenance pull zones, firefighting access if shown\n' +
      '- Call out missing constructability info (no crane pad, no access road, blocked removal path)\n'
    : '';

  const prompt =
    `You are an EPC engineering document OCR/vision analyst. Analyze page/image ${pageNumber}.${hintLine}\n` +
    'First classify the page as exactly one of: DOCUMENT_IMAGE | DRAWING | 3D_DESIGN | CALCULATION | TEXT_PAGE.\n' +
    'Then return concise plain text using these labeled sections:\n' +
    'Page class: <class>\n' +
    'Summary: <1-2 sentences>\n' +
    'Title block / identity: document no, title, rev, discipline, date, sheet (if visible)\n' +
    'If DOCUMENT_IMAGE: extract readable body text, stamps, signatures, handwritten notes, scan quality issues\n' +
    'If DRAWING: drawing type (P&ID/GA/iso/SLD/plot plan/layout/etc), symbols/legends, dimensions, callouts, notes, standards/codes, revisions, warnings\n' +
    'If 3D_DESIGN: view type (isometric/perspective/section/plan from model), equipment/piping tags visible, clash or clearance callouts, north/elevation references, model export notes\n' +
    'If CALCULATION: software/tool if shown, design basis inputs, formulas/equations, units, results/tables, code references, assumptions, acceptance criteria\n' +
    'If TEXT_PAGE: key headings and critical numeric/spec values\n' +
    plotLayoutExtra +
    'Key values: list important numbers, tags, sizes, pressures, temperatures, materials, clearances, crane radii\n' +
    'Warnings: unclear regions, cut-off text, low-contrast scan, missing title block\n' +
    'Do not invent values. If unsure, state unclear.';

  try {
    const response = await client.responses.create({
      model: String(process.env.OPENAI_VISION_MODEL || process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
      input: [
        {
          role: 'user',
          content: [
            { type: 'input_text', text: prompt },
            { type: 'input_image', image_url: `data:image/png;base64,${imageB64}` },
          ],
        },
      ],
      temperature: 0,
    });

    return extractTextFromResponse(response);
  } catch (error) {
    const message = error?.message || String(error);
    if (process.env.NODE_ENV !== 'production' || process.env.LOG_VISION_ERRORS === '1') {
      console.warn('[documentTextService] engineering vision analysis failed:', message);
    }
    return '';
  }
}

/** @deprecated use analyzeEngineeringPageWithVision */
async function analyzeDrawingPageWithVision(base64Png, pageNumber) {
  return analyzeEngineeringPageWithVision(base64Png, pageNumber);
}

function classifyVisionPageClass(visionText) {
  const head = String(visionText || '').slice(0, 400).toUpperCase();
  if (/\b3D[_\s-]?DESIGN\b|\b3D MODEL\b|\bISOMETRIC VIEW\b|\bPERSPECTIVE VIEW\b/.test(head)) {
    return '3d_design';
  }
  if (/\bCALCULATION\b|\bCALC SHEET\b|\bDESIGN CALC\b/.test(head)) return 'calculation';
  if (/\bDOCUMENT[_\s-]?IMAGE\b|\bSCANNED\b|\bPHOTOCOPY\b/.test(head)) return 'document_image';
  if (/\bDRAWING\b|\bP&ID\b|\bGA DRAWING\b/.test(head)) return 'drawing';
  if (/\bTEXT[_\s-]?PAGE\b/.test(head)) return 'text_page';
  return 'drawing';
}

function emitVisionCategoryProgress(emit, pageNumber, pageClass, visionText) {
  const chars = String(visionText || '').length;
  if (pageClass === '3d_design') {
    emit(`Page ${pageNumber}: 3D design analysis completed (${chars} chars).`);
  } else if (pageClass === 'calculation') {
    emit(`Page ${pageNumber}: calculation sheet analysis completed (${chars} chars).`);
  } else if (pageClass === 'document_image') {
    emit(`Page ${pageNumber}: document image analysis completed (${chars} chars).`);
  } else if (pageClass === 'text_page') {
    emit(`Page ${pageNumber}: text-page vision analysis completed (${chars} chars).`);
  } else {
    emit(`Page ${pageNumber}: drawing analysis completed (${chars} chars).`);
  }
}

async function bufferToPngBase64ForOcr(buffer, mimeHint = '') {
  const mime = String(mimeHint || '').toLowerCase();
  const needsConvert =
    mime.includes('jpeg') ||
    mime.includes('jpg') ||
    mime.includes('webp') ||
    mime.includes('tiff') ||
    mime.includes('tif') ||
    mime.includes('gif') ||
    mime.includes('bmp');

  if (!needsConvert) {
    // Assume PNG already, or let sharp normalize.
  }

  try {
    const out = await sharp(buffer).rotate().png({ compressionLevel: 6 }).toBuffer();
    return out.toString('base64');
  } catch (_error) {
    return Buffer.from(buffer).toString('base64');
  }
}

async function extractImageFileText(file, onProgress, options = {}) {
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };
  const name = file.originalname || 'image';
  emit(`Image package opened: ${name}. Running engineering OCR + vision (document image / 3D / calculation).`);

  let pageImageBase64 = '';
  try {
    pageImageBase64 = await bufferToPngBase64ForOcr(file.buffer, file.mimetype);
  } catch (error) {
    emit(`Image raster failed: ${error?.message || String(error)}`);
    return '';
  }

  const lines = ['[PAGE 1]', '[SOURCE: standalone image]'];
  let ocrText = '';
  let visionText = '';

  const ocrProfile = resolveOcrProfile(options.documentTypeHint);
  emit('Reading page 1/1 (image)...');
  emit(`Page 1: running OCR scanner on document image raster (${ocrProfile} profile)...`);
  try {
    ocrText = await runOcrOnPagePngBase64(pageImageBase64, { profile: ocrProfile });
  } catch (error) {
    emit(`Page 1: OCR failed: ${error?.message || String(error)}`);
  }
  if (ocrText) {
    lines.push(`OCR text: ${ocrText}`);
    emit(`Page 1: OCR extracted via ${ocrEngineLabel()} (${ocrText.length} chars).`);
  } else {
    emit('Page 1: OCR returned no text.');
  }

  const skipVision = Boolean(options.skipVision);
  if (!skipVision) {
    emit('Page 1: running engineering package image analysis...');
    try {
      visionText = await analyzeEngineeringPageWithVision(pageImageBase64, 1, {
        documentTypeHint: options.documentTypeHint,
      });
    } catch (error) {
      emit(`Page 1: vision analysis failed: ${error?.message || String(error)}`);
    }
    if (visionText) {
      const pageClass = classifyVisionPageClass(visionText);
      lines.push(`Page class: ${pageClass}`);
      lines.push(`Engineering analysis: ${visionText}`);
      emitVisionCategoryProgress(emit, 1, pageClass, visionText);
    } else {
      emit(
        'Page 1: engineering analysis empty (check OPENAI_API_KEY / OPENAI_VISION_MODEL, or set LOG_VISION_ERRORS=1).',
      );
    }
  }

  const finalText = lines.join('\n');
  emit(`PDF extraction completed. Final extracted payload size: ${finalText.length} chars.`);
  return finalText;
}

function resolvePageWiseLimits(options = {}) {
  const skipVision = Boolean(options.skipVision);
  return {
    maxOcrPages: Number(options.maxOcrPages ?? MAX_PAGES_FOR_OCR),
    maxVisionPages: skipVision
      ? 0
      : Number(options.maxVisionPages ?? MAX_PAGES_FOR_IMAGE_ANALYSIS),
    skipVision,
  };
}

async function extractPdfTextPageWise(buffer, onProgress, options = {}) {
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };
  const limits = resolvePageWiseLimits(options);

  let pdf = null;
  let pages = [];

  try {
    pdf = await loadPdfDocument(buffer);
    pages = await extractPdfPagesFromDocument(pdf);
    emit(`PDF opened successfully. Total pages detected: ${pages.length}.`);
  } catch (_error) {
    emit('Page-wise parser failed, falling back to basic PDF text extraction...');
    const fallbackText = await extractPdfText(buffer);
    emit(`Fallback extraction complete (${fallbackText.length} chars).`);
    return fallbackText;
  }

  if (!pages.length) return '';

  const pageBlocks = [];
  for (const page of pages) {
    const lines = [];
    const nativeText = String(page.nativeText || '').trim();
    let ocrText = '';
    let visionText = '';
    let pageImageBase64 = '';

    emit(`Reading page ${page.pageNumber}/${pages.length}...`);
    lines.push(`[PAGE ${page.pageNumber}]`);
    if (nativeText) {
      lines.push(`Native text: ${nativeText}`);
    }

    const shouldOcr =
      page.pageNumber <= limits.maxOcrPages && nativeText.length < MIN_NATIVE_TEXT_CHARS_FOR_OCR_SKIP;

    const forceDrawingScan = isPlotLayoutHint(options.documentTypeHint);
    const shouldAnalyzeDrawing =
      !limits.skipVision &&
      limits.maxVisionPages > 0 &&
      page.pageNumber <= limits.maxVisionPages &&
      (forceDrawingScan || !nativeText || nativeText.length < 400);

    /** OCR the canvas raster for drawing-style pages too (native text can be partial / junk). */
    const ocrWithDrawing = String(process.env.PDF_OCR_WITH_DRAWING || '1') !== '0';
    const runOcrOnRaster =
      shouldOcr || ((shouldAnalyzeDrawing || forceDrawingScan) && ocrWithDrawing);

    const needCanvasRaster = shouldOcr || shouldAnalyzeDrawing;

    let rasterScale = PDF_PAGE_RENDER_SCALE;
    if (runOcrOnRaster && shouldAnalyzeDrawing) {
      rasterScale = Math.max(
        PDF_OCR_RENDER_SCALE,
        PDF_PAGE_RENDER_SCALE,
        forceDrawingScan ? 3 : 0,
      );
    } else if (runOcrOnRaster) {
      rasterScale = forceDrawingScan
        ? Math.max(PDF_OCR_RENDER_SCALE, 3)
        : PDF_OCR_RENDER_SCALE;
    }

    if (forceDrawingScan && page.pageNumber === 1) {
      emit(
        `Page ${page.pageNumber}: plot plan / layout scanner enabled (drawing OCR + vision, scale ${rasterScale}).`,
      );
    }

    if (needCanvasRaster) {
      if (!getCreateCanvas()) {
        emit(
          `Page ${page.pageNumber}: @napi-rs/canvas (or node-canvas) not available — install @napi-rs/canvas to rasterize PDF pages for OCR/vision.`,
        );
      } else {
        try {
          pageImageBase64 = await renderPdfPageToPngBase64FromDocument(pdf, page.pageNumber, rasterScale);
        } catch (error) {
          const msg = error?.message || String(error);
          emit(`Page ${page.pageNumber}: PDF page raster (canvas) failed: ${msg}`);
        }
      }
    }

    if (runOcrOnRaster && pageImageBase64) {
      const ocrProfile = shouldAnalyzeDrawing
        ? resolveOcrProfile(options.documentTypeHint || 'drawing')
        : resolveOcrProfile(options.documentTypeHint);
      if (shouldOcr) {
        emit(
          `Page ${page.pageNumber}: native text low, running OCR scanner on raster (${ocrProfile})...`,
        );
      } else {
        emit(
          `Page ${page.pageNumber}: running OCR on drawing / calculation raster (${ocrProfile})...`,
        );
      }
      try {
        ocrText = await runOcrOnPagePngBase64(pageImageBase64, { profile: ocrProfile });
      } catch (error) {
        const msg = error?.message || String(error);
        emit(`Page ${page.pageNumber}: OCR failed: ${msg}`);
        ocrText = '';
      }
      if (ocrText) {
        lines.push(`OCR text: ${ocrText}`);
        emit(
          `Page ${page.pageNumber}: OCR extracted via ${ocrEngineLabel()} (${ocrText.length} chars).`,
        );
      } else {
        emit(`Page ${page.pageNumber}: OCR returned no text.`);
      }
    }

    if (shouldAnalyzeDrawing) {
      emit(
        `Page ${page.pageNumber}: running engineering package analysis (document image / drawing / 3D design / calculation)...`,
      );
      if (!pageImageBase64) {
        emit(`Page ${page.pageNumber}: engineering analysis skipped (no page image — fix canvas raster above).`);
      } else {
        try {
          visionText = await analyzeEngineeringPageWithVision(pageImageBase64, page.pageNumber, {
            documentTypeHint: options.documentTypeHint,
          });
        } catch (error) {
          const msg = error?.message || String(error);
          emit(`Page ${page.pageNumber}: engineering vision request failed: ${msg}`);
          visionText = '';
        }
        if (visionText) {
          const pageClass = classifyVisionPageClass(visionText);
          lines.push(`Page class: ${pageClass}`);
          lines.push(`Engineering analysis: ${visionText}`);
          emitVisionCategoryProgress(emit, page.pageNumber, pageClass, visionText);
        } else {
          emit(
            `Page ${page.pageNumber}: engineering analysis empty (check OPENAI_API_KEY / OPENAI_VISION_MODEL, or set LOG_VISION_ERRORS=1).`,
          );
        }
      }
    }

    pageBlocks.push(lines.join('\n'));
  }

  const finalText = pageBlocks.join('\n\n');
  emit(`PDF extraction completed. Final extracted payload size: ${finalText.length} chars.`);
  return finalText;
}

async function extractTextFromFile(file, onProgress, options = {}) {
  if (!file?.buffer) return '';

  const mode = String(options.mode || 'full').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  const isRasterImage =
    mime.startsWith('image/') ||
    ['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff', '.gif', '.bmp'].includes(ext);

  if (isRasterImage) {
    const imageText = await extractImageFileText(file, onProgress, {
      skipVision: Boolean(options.skipVision) || mode === 'tbe_fast',
      documentTypeHint: options.documentTypeHint,
    });
    if (imageText) return imageText;
    const fallbackImage = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
    return fallbackImage;
  }

  if (mime.includes('pdf') || ext === '.pdf') {
    if (mode === 'tbe_fast') {
      const quick = await extractPdfText(file.buffer);
      if (quick.length >= TBE_FAST_PDF_PARSE_MIN_CHARS) {
        if (typeof onProgress === 'function') {
          onProgress(
            `Fast PDF extraction (${quick.length} chars) — skipping slow per-page OCR/vision for ${file.originalname}.`,
          );
        }
        return quick;
      }
      if (typeof onProgress === 'function') {
        onProgress(
          `Light PDF extraction for ${file.originalname} (pdf-parse ${quick.length} chars; OCR on first ${TBE_FAST_OCR_MAX_PAGES} pages only).`,
        );
      }
      const light = await extractPdfTextPageWise(file.buffer, onProgress, {
        maxOcrPages: TBE_FAST_OCR_MAX_PAGES,
        skipVision: true,
        documentTypeHint: options.documentTypeHint,
      });
      if (light) return light;
    } else {
      const pdfText = await extractPdfTextPageWise(file.buffer, onProgress, {
        documentTypeHint: options.documentTypeHint,
      });
      if (pdfText) return pdfText;
    }

    const fallbackText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
    return fallbackText;
  }

  if (
    mime.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document') ||
    ext === '.docx'
  ) {
    const docx = await mammoth.extractRawText({ buffer: file.buffer });
    const docxText = String(docx?.value || '').trim();
    if (docxText) return docxText;

    const fallbackText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
    return fallbackText;
  }

  const textractText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
  return textractText;
}

module.exports = {
  extractTextFromFile,
  extractPdfTextPageWise,
  extractPdfText,
};
