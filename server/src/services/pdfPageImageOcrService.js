const sharp = require('sharp');
const Tesseract = require('tesseract.js');

const { createWorker, OEM, PSM } = Tesseract;

/** Serialize OCR jobs — one shared worker is not safe under concurrent recognize(). */
let ocrJobChain = Promise.resolve();

function enqueueOcrJob(fn) {
  const run = ocrJobChain.then(() => fn());
  ocrJobChain = run.catch(() => {});
  return run;
}

let workerPromise = null;

async function getSharedOcrWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker('eng', OEM.LSTM_ONLY, {
        logger: process.env.TESSERACT_LOG === '1' ? (m) => console.log('[tesseract]', m) : () => {},
      });
      const psm = String(process.env.TESSERACT_PSM || PSM.SPARSE_TEXT).trim();
      await worker.setParameters({
        tessedit_pageseg_mode: psm,
        preserve_interword_spaces: '1',
      });
      return worker;
    })();
  }
  return workerPromise;
}

/**
 * Improve OCR on scans / P&IDs / line-heavy drawings: normalize contrast, sharpen, sane resolution.
 * @param {Buffer} pngBuffer
 * @returns {Promise<Buffer>} PNG buffer for Tesseract
 */
async function preprocessPngBufferForOcr(pngBuffer) {
  const minLongEdge = Number(process.env.OCR_PREPROCESS_MIN_LONG_EDGE || 2000);
  const maxLongEdge = Number(process.env.OCR_PREPROCESS_MAX_LONG_EDGE || 4800);
  const meta = await sharp(pngBuffer).metadata();
  const w = meta.width || 0;
  const h = meta.height || 0;
  if (!w || !h) return pngBuffer;

  let pipeline = sharp(pngBuffer).ensureAlpha().flatten({ background: { r: 255, g: 255, b: 255 } });

  const longEdge = Math.max(w, h);
  if (longEdge > maxLongEdge) {
    const scale = maxLongEdge / longEdge;
    pipeline = pipeline.resize(Math.round(w * scale), Math.round(h * scale), {
      fit: 'fill',
      kernel: sharp.kernel.lanczos3,
    });
  } else if (longEdge < minLongEdge) {
    const scale = Math.min(2.75, minLongEdge / longEdge);
    pipeline = pipeline.resize(Math.round(w * scale), Math.round(h * scale), {
      fit: 'fill',
      kernel: sharp.kernel.lanczos3,
    });
  }

  return pipeline
    .greyscale()
    .normalize({ lower: 1, upper: 99 })
    .sharpen({ sigma: 0.65, m1: 1, m2: 0.35 })
    .png({ compressionLevel: 4 })
    .toBuffer();
}

/**
 * High-level OCR entry: preprocess with sharp, then Tesseract with a reused worker (PSM tuned for sparse/drawing text).
 * @param {string} base64Png
 * @returns {Promise<string>} cleaned text
 */
async function runOcrOnPagePngBase64(base64Png) {
  const trimmed = String(base64Png || '').trim();
  if (!trimmed) return '';

  return enqueueOcrJob(async () => {
    const raw = Buffer.from(trimmed, 'base64');
    let imageForTess;
    try {
      imageForTess = await preprocessPngBufferForOcr(raw);
    } catch (_error) {
      imageForTess = raw;
    }

    const worker = await getSharedOcrWorker();
    const result = await worker.recognize(imageForTess);
    return String(result?.data?.text || '')
      .replace(/\s+\n/g, '\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  });
}

module.exports = {
  runOcrOnPagePngBase64,
  preprocessPngBufferForOcr,
};
