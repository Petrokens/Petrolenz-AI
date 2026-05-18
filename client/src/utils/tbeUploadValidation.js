import { validateEngineeringDocument } from './engineeringDocumentGuard.js';
import { TBE_BID_PACKAGE_DOCUMENT_TYPE } from '../config/tbeRequiredDocuments';

const SAMPLE_MAX = 14000;
const BUNDLE_SAMPLE_PER_FILE = 8000;

function configurePdfWorker(pdfjsLib) {
  if (!pdfjsLib?.GlobalWorkerOptions) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.4.168'}/build/pdf.worker.min.mjs`;
}

/**
 * Lightweight text sample for validation (first pages / head of file only).
 */
export async function peekDocumentTextSample(file) {
  if (!file?.name) return '';
  const name = file.name.toLowerCase();

  try {
    if (name.endsWith('.pdf') || file.type === 'application/pdf') {
      const pdfjsLib = await import('pdfjs-dist');
      configurePdfWorker(pdfjsLib);
      const data = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const pages = Math.min(pdf.numPages || 1, 2);
      let out = '';
      for (let i = 1; i <= pages; i += 1) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        out += textContent.items.map((item) => item.str).join(' ') + '\n';
        if (out.length >= SAMPLE_MAX) break;
      }
      return out.slice(0, SAMPLE_MAX);
    }

    if (name.endsWith('.docx') || file.type?.includes('wordprocessingml')) {
      return file.name;
    }

    if (
      name.endsWith('.txt') ||
      name.endsWith('.md') ||
      name.endsWith('.csv') ||
      file.type === 'text/plain' ||
      file.type === 'text/csv' ||
      file.type === 'text/markdown'
    ) {
      const t = await file.text();
      return t.slice(0, SAMPLE_MAX);
    }
  } catch {
    /* fall through */
  }

  return file.name;
}

/**
 * Validate bid package uploads: engineering-related content across the combined bundle.
 */
export async function validateTbePrimaryDocumentBundle({ files }) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) {
    return { ok: true };
  }

  let engineeringHits = 0;
  let combined = '';

  for (const file of list) {
    let sample = '';
    try {
      sample = await peekDocumentTextSample(file);
    } catch {
      sample = '';
    }
    if (validateEngineeringDocument(file.name, sample)) {
      engineeringHits += 1;
    }
    combined += `${file.name} ${sample.slice(0, BUNDLE_SAMPLE_PER_FILE)} `;
    if (combined.length > 48000) break;
  }

  if (engineeringHits === 0) {
    return {
      ok: false,
      message:
        'These files do not look like an engineering or bid package (MR, proposals, datasheets, drawings, specs, AVL, commercial terms, deviations, etc.). Check the folder and try again.',
    };
  }

  return { ok: true };
}

/** @deprecated Use validateTbePrimaryDocumentBundle — kept for any legacy callers. */
export async function validateTbePrimaryDocument({ file, documentType, documentTypes }) {
  return validateTbePrimaryDocumentBundle({
    files: file ? [file] : [],
    documentType: documentType || TBE_BID_PACKAGE_DOCUMENT_TYPE,
    documentTypes,
  });
}

/** Optional reference: still require engineering-related content. */
export async function validateTbeReferenceEngineering(file) {
  if (!file) return { ok: true };
  let sample = '';
  try {
    sample = await peekDocumentTextSample(file);
  } catch {
    sample = '';
  }
  if (!validateEngineeringDocument(file.name, sample)) {
    return {
      ok: false,
      message:
        'The reference file still needs to be engineering or bid-related (specs, drawings, correspondence, etc.). Choose a different file or skip reference.',
    };
  }
  return { ok: true };
}
