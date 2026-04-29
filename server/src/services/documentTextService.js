const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const textract = require('textract');
const { createCanvas } = require('canvas');
const Tesseract = require('tesseract.js');
const OpenAI = require('openai');

const MIN_NATIVE_TEXT_CHARS_FOR_OCR_SKIP = 120;
const MAX_PAGES_FOR_OCR = Number(process.env.PDF_OCR_MAX_PAGES || 20);
const MAX_PAGES_FOR_IMAGE_ANALYSIS = Number(process.env.PDF_IMAGE_ANALYSIS_MAX_PAGES || 8);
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

async function extractPdfPagesWithPdfJs(buffer) {
  const pdfJs = await getPdfJs();
  const loadingTask = pdfJs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    isEvalSupported: false,
  });

  const pdf = await loadingTask.promise;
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

async function renderPdfPageToPngBase64(buffer, pageNumber, scale = 2) {
  const pdfJs = await getPdfJs();
  const loadingTask = pdfJs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    isEvalSupported: false,
  });
  const pdf = await loadingTask.promise;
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

async function runOcrOnPageImage(base64Png) {
  const result = await Tesseract.recognize(Buffer.from(base64Png, 'base64'), 'eng');
  return String(result?.data?.text || '').replace(/\s+\n/g, '\n').trim();
}

function getVisionClient() {
  const apiKey = String(process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

async function analyzeDrawingPageWithVision(base64Png, pageNumber) {
  const client = getVisionClient();
  if (!client) return '';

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
            { type: 'input_image', image_url: `data:image/png;base64,${base64Png}` },
          ],
        },
      ],
      temperature: 0,
    });

    return String(response?.output_text || '').trim();
  } catch (_error) {
    return '';
  }
}

async function extractPdfTextPageWise(buffer, onProgress) {
  const emit = (line) => {
    if (typeof onProgress === 'function') onProgress(line);
  };

  let pages = [];

  try {
    pages = await extractPdfPagesWithPdfJs(buffer);
    emit(`PDF opened successfully. Total pages detected: ${pages.length}.`);
  } catch (_error) {
    // Fallback to old parser if pdf.js fails for malformed/encrypted inputs.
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
      page.pageNumber <= MAX_PAGES_FOR_OCR && nativeText.length < MIN_NATIVE_TEXT_CHARS_FOR_OCR_SKIP;

    if (shouldOcr) {
      emit(`Page ${page.pageNumber}: native text low, running OCR...`);
      try {
        pageImageBase64 = await renderPdfPageToPngBase64(buffer, page.pageNumber, 2);
        ocrText = await runOcrOnPageImage(pageImageBase64);
      } catch (_error) {
        ocrText = '';
      }
      if (ocrText) {
        lines.push(`OCR text: ${ocrText}`);
        emit(`Page ${page.pageNumber}: OCR extracted (${ocrText.length} chars).`);
      } else {
        emit(`Page ${page.pageNumber}: OCR returned no text.`);
      }
    }

    const shouldAnalyzeDrawing =
      page.pageNumber <= MAX_PAGES_FOR_IMAGE_ANALYSIS && (!nativeText || nativeText.length < 400);

    if (shouldAnalyzeDrawing) {
      emit(`Page ${page.pageNumber}: running drawing image analysis...`);
      try {
        if (!pageImageBase64) {
          pageImageBase64 = await renderPdfPageToPngBase64(buffer, page.pageNumber, 2);
        }
        visionText = await analyzeDrawingPageWithVision(pageImageBase64, page.pageNumber);
      } catch (_error) {
        visionText = '';
      }
      if (visionText) {
        lines.push(`Drawing analysis: ${visionText}`);
        emit(`Page ${page.pageNumber}: drawing analysis completed.`);
      } else {
        emit(`Page ${page.pageNumber}: drawing analysis skipped/empty.`);
      }
    }

    pageBlocks.push(lines.join('\n'));
  }

  const finalText = pageBlocks.join('\n\n');
  emit(`PDF extraction completed. Final extracted payload size: ${finalText.length} chars.`);
  return finalText;
}

async function extractTextFromFile(file, onProgress) {
  if (!file?.buffer) return '';

  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (mime.includes('pdf') || ext === '.pdf') {
    const pdfText = await extractPdfTextPageWise(file.buffer, onProgress);
    if (pdfText) return pdfText;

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

module.exports = { extractTextFromFile };
