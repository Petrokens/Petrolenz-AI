const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const sharp = require('sharp');
const Tesseract = require('tesseract.js');

const { createWorker, OEM, PSM } = Tesseract;

/** Serialize OCR jobs — shared workers / CLI are not safe under concurrent recognize(). */
let ocrJobChain = Promise.resolve();

function enqueueOcrJob(fn) {
  const run = ocrJobChain.then(() => fn());
  ocrJobChain = run.catch(() => {});
  return run;
}

let workerPromise = null;
let activePsm = null;
let paddleAvailability = null; // null | true | false
let lastOcrEngineUsed = 'tesseract';

function resolveOcrEnginePreference() {
  const raw = String(process.env.OCR_ENGINE || 'auto').trim().toLowerCase();
  if (raw === 'paddle' || raw === 'paddleocr') return 'paddle';
  if (raw === 'tesseract' || raw === 'tess') return 'tesseract';
  return 'auto';
}

function resolvePythonBin() {
  const fromEnv = String(process.env.PADDLE_OCR_PYTHON || process.env.PYTHON || '').trim();
  if (fromEnv) return fromEnv;
  return process.platform === 'win32' ? 'python' : 'python3';
}

function resolveOcrPsm(profile = 'auto') {
  const envDefault = String(process.env.TESSERACT_PSM || '').trim();
  if (envDefault) return envDefault;

  const p = String(profile || 'auto').toLowerCase();
  // Sparse works better for P&IDs / title blocks / plot plans.
  if (p === 'drawing' || p === 'sparse' || p === 'plot' || p === 'layout') {
    return String(PSM.SPARSE_TEXT);
  }
  if (p === 'calculation' || p === 'document' || p === 'auto') return String(PSM.AUTO);
  return String(PSM.AUTO);
}

async function getSharedOcrWorker(profile = 'auto') {
  const targetPsm = resolveOcrPsm(profile);
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker('eng', OEM.LSTM_ONLY, {
        logger: process.env.TESSERACT_LOG === '1' ? (m) => console.log('[tesseract]', m) : () => {},
      });
      await worker.setParameters({
        tessedit_pageseg_mode: targetPsm,
        preserve_interword_spaces: '1',
      });
      activePsm = targetPsm;
      return worker;
    })();
  } else if (activePsm !== targetPsm) {
    const worker = await workerPromise;
    await worker.setParameters({
      tessedit_pageseg_mode: targetPsm,
      preserve_interword_spaces: '1',
    });
    activePsm = targetPsm;
  }
  return workerPromise;
}

/**
 * Improve OCR on scans / P&IDs / line-heavy drawings: normalize contrast, sharpen, sane resolution.
 * @param {Buffer} pngBuffer
 * @returns {Promise<Buffer>} PNG buffer for OCR engines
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

function cleanOcrText(text) {
  return String(text || '')
    .replace(/\s+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Detect empty / CJK-garbage OCR that should not suppress Tesseract fallback. */
function looksLikeWeakOcr(text) {
  const t = String(text || '').trim();
  if (!t) return true;
  if (t.length < 6) return true;
  const compact = t.replace(/\s+/g, '');
  const latin = (compact.match(/[A-Za-z0-9]/g) || []).length;
  const cjk = (compact.match(/[\u3040-\u30ff\u3400-\u9fff]/g) || []).length;
  // Any CJK mixed with sparse Latin is almost always a wrong-language Paddle hit on English drawings.
  if (cjk > 0 && latin < 12) return true;
  if (cjk > 0 && latin / (latin + cjk) < 0.75) return true;
  if (latin < 4) return true;
  if (compact.length >= 8 && latin / compact.length < 0.35) return true;
  // Short section-cut noise like "A-A" / "A" without real words
  const words = (t.match(/[A-Za-z]{3,}/g) || []).length;
  if (latin < 16 && words < 2 && /[\-–—]/.test(t)) return true;
  // Repeated punctuation / dashed noise common from failed drawing OCR
  if (/^[\-–—_=+|\\\/\sA]{4,}$/i.test(t) && latin < 8) return true;
  return false;
}

function runPaddleCliOnce(imagePath) {
  const scriptPath = path.join(__dirname, '..', '..', 'scripts', 'paddle_ocr_cli.py');
  const pythonBin = resolvePythonBin();
  const timeoutMs = Number(process.env.PADDLE_OCR_TIMEOUT_MS || 120000);

  return new Promise((resolve, reject) => {
    const child = spawn(pythonBin, [scriptPath, imagePath], {
      windowsHide: true,
      env: {
        ...process.env,
        PYTHONUNBUFFERED: '1',
        // Stabilize PaddleOCR on Windows CPU builds (OneDNN / PIR issues).
        FLAGS_use_mkldnn: process.env.FLAGS_use_mkldnn || '0',
        FLAGS_onednn: process.env.FLAGS_onednn || '0',
        PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK: process.env.PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK || '1',
      },
    });

    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`PaddleOCR timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const lines = String(stdout || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const jsonLine = [...lines].reverse().find((l) => l.startsWith('{'));
      if (!jsonLine) {
        reject(new Error(stderr.trim() || `PaddleOCR exited ${code} with no JSON`));
        return;
      }
      try {
        const parsed = JSON.parse(jsonLine);
        if (!parsed?.ok) {
          reject(new Error(parsed?.error || 'PaddleOCR failed'));
          return;
        }
        resolve(cleanOcrText(parsed.text));
      } catch (err) {
        reject(err);
      }
    });
  });
}

async function runPaddleOcrOnPngBuffer(pngBuffer) {
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'petrolenz-ocr-'));
  const imagePath = path.join(tmpDir, 'page.png');
  try {
    await fs.promises.writeFile(imagePath, pngBuffer);
    return await runPaddleCliOnce(imagePath);
  } finally {
    await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function runTesseractOnPngBuffer(pngBuffer, profile = 'auto') {
  const worker = await getSharedOcrWorker(profile);
  const result = await worker.recognize(pngBuffer);
  return cleanOcrText(result?.data?.text);
}

/**
 * High-level OCR entry: preprocess with sharp, then PaddleOCR (preferred) or Tesseract.
 * profile: 'auto' | 'drawing' | 'calculation' | 'document' — tunes Tesseract page segmentation.
 * @param {string} base64Png
 * @param {{ profile?: string }} [options]
 * @returns {Promise<string>} cleaned text
 */
async function runOcrOnPagePngBase64(base64Png, options = {}) {
  const trimmed = String(base64Png || '').trim();
  if (!trimmed) return '';
  const profile = options.profile || 'auto';
  const preference = resolveOcrEnginePreference();

  return enqueueOcrJob(async () => {
    const raw = Buffer.from(trimmed, 'base64');
    let imageForOcr;
    try {
      imageForOcr = await preprocessPngBufferForOcr(raw);
    } catch (_error) {
      imageForOcr = raw;
    }

    // English plot plans / drawings: Tesseract first (Paddle often returns CJK garbage on Latin labels).
    const drawingFirst =
      preference === 'auto' &&
      /^(drawing|sparse|plot|layout)$/i.test(String(profile || ''));

    if (drawingFirst) {
      const tessText = await runTesseractOnPngBuffer(imageForOcr, profile);
      if (tessText && !looksLikeWeakOcr(tessText)) {
        lastOcrEngineUsed = 'tesseract';
        return tessText;
      }
      if (process.env.OCR_LOG === '1' || process.env.NODE_ENV !== 'production') {
        console.warn(
          '[ocr] Drawing-profile Tesseract weak; trying PaddleOCR:',
          JSON.stringify(String(tessText || '').slice(0, 80)),
        );
      }
    }

    const tryPaddle = preference === 'paddle' || (preference === 'auto' && paddleAvailability !== false);
    if (tryPaddle) {
      try {
        const paddleText = await runPaddleOcrOnPngBuffer(imageForOcr);
        paddleAvailability = true;
        if (paddleText && !looksLikeWeakOcr(paddleText)) {
          lastOcrEngineUsed = 'paddleocr';
          return paddleText;
        }
        if (preference === 'paddle') {
          lastOcrEngineUsed = 'paddleocr';
          return paddleText || '';
        }
        if (process.env.OCR_LOG === '1' || process.env.NODE_ENV !== 'production') {
          console.warn(
            '[ocr] PaddleOCR returned weak/garbled text; falling back to Tesseract:',
            JSON.stringify(String(paddleText || '').slice(0, 80)),
          );
        }
      } catch (error) {
        paddleAvailability = false;
        if (preference === 'paddle') {
          throw error;
        }
        if (process.env.OCR_LOG === '1' || process.env.NODE_ENV !== 'production') {
          console.warn('[ocr] PaddleOCR unavailable, falling back to Tesseract:', error?.message || error);
        }
      }
    }

    lastOcrEngineUsed = 'tesseract';
    return runTesseractOnPngBuffer(imageForOcr, profile);
  });
}

function getLastOcrEngineUsed() {
  return lastOcrEngineUsed;
}

module.exports = {
  runOcrOnPagePngBase64,
  preprocessPngBufferForOcr,
  getLastOcrEngineUsed,
  resolveOcrEnginePreference,
};
