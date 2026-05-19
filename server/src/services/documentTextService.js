const path = require('path');
const sharp = require('sharp');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const textract = require('textract');
const OpenAI = require('openai');
const { extractTextFromResponse } = require('./openaiService');
const { runOcrOnPagePngBase64 } = require('./pdfPageImageOcrService');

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

async function analyzeDrawingPageWithVision(base64Png, pageNumber) {
  const client = getVisionClient();
  if (!client) return '';

  let imageB64 = String(base64Png || '').trim();
  try {
    imageB64 = await preparePdfPagePngBase64ForVision(imageB64);
  } catch (_error) {
    /* keep raw canvas PNG if sharp fails */
  }
  if (!imageB64) return '';

  const prompt =
    `Analyze this engineering drawing page ${pageNumber}. ` +
    'Return concise plain text with: title block data, drawing type, symbols/legends, dimensions, callouts, formulas/equations, standards/codes, notes, revisions, and key warnings. ' +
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
      console.warn('[documentTextService] drawing vision analysis failed:', message);
    }
    return '';
  }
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

    const shouldAnalyzeDrawing =
      !limits.skipVision &&
      limits.maxVisionPages > 0 &&
      page.pageNumber <= limits.maxVisionPages &&
      (!nativeText || nativeText.length < 400);

    /** OCR the canvas raster for drawing-style pages too (native text can be partial / junk). */
    const ocrWithDrawing = String(process.env.PDF_OCR_WITH_DRAWING || '1') !== '0';
    const runOcrOnRaster = shouldOcr || (shouldAnalyzeDrawing && ocrWithDrawing);

    const needCanvasRaster = shouldOcr || shouldAnalyzeDrawing;

    let rasterScale = PDF_PAGE_RENDER_SCALE;
    if (runOcrOnRaster && shouldAnalyzeDrawing) {
      rasterScale = Math.max(PDF_OCR_RENDER_SCALE, PDF_PAGE_RENDER_SCALE);
    } else if (runOcrOnRaster) {
      rasterScale = PDF_OCR_RENDER_SCALE;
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
      if (shouldOcr) {
        emit(`Page ${page.pageNumber}: native text low, running OCR on raster...`);
      } else {
        emit(`Page ${page.pageNumber}: running OCR on drawing raster...`);
      }
      try {
        ocrText = await runOcrOnPagePngBase64(pageImageBase64);
      } catch (error) {
        const msg = error?.message || String(error);
        emit(`Page ${page.pageNumber}: OCR failed: ${msg}`);
        ocrText = '';
      }
      if (ocrText) {
        lines.push(`OCR text: ${ocrText}`);
        emit(`Page ${page.pageNumber}: OCR extracted (${ocrText.length} chars).`);
      } else {
        emit(`Page ${page.pageNumber}: OCR returned no text.`);
      }
    }

    if (shouldAnalyzeDrawing) {
      emit(`Page ${page.pageNumber}: running drawing image analysis...`);
      if (!pageImageBase64) {
        emit(`Page ${page.pageNumber}: drawing analysis skipped (no page image — fix canvas raster above).`);
      } else {
        try {
          visionText = await analyzeDrawingPageWithVision(pageImageBase64, page.pageNumber);
        } catch (error) {
          const msg = error?.message || String(error);
          emit(`Page ${page.pageNumber}: drawing vision request failed: ${msg}`);
          visionText = '';
        }
        if (visionText) {
          lines.push(`Drawing analysis: ${visionText}`);
          emit(`Page ${page.pageNumber}: drawing analysis completed.`);
        } else {
          emit(
            `Page ${page.pageNumber}: drawing analysis empty (check OPENAI_API_KEY / OPENAI_VISION_MODEL, or set LOG_VISION_ERRORS=1).`,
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
      });
      if (light) return light;
    } else {
      const pdfText = await extractPdfTextPageWise(file.buffer, onProgress);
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
