import { validateEngineeringDocument } from './engineeringDocumentGuard.js';
import { TBE_PACKAGE_TYPE_KEYWORDS, packageTypeKeywordScore } from '../config/tbePackageTypeRules';

const SAMPLE_MAX = 14000;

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
 * Primary file: must look like an engineering package, and must align with the selected package type
 * better than any other listed type (keyword scores on filename + sample).
 */
export async function validateTbePrimaryDocument({ documentType, file, documentTypes }) {
  if (!file) return { ok: true };

  if (!documentType) {
    return {
      ok: false,
      message:
        'Select a package type first, then upload the primary document that matches that package.',
    };
  }

  if (!documentTypes?.includes(documentType)) {
    return { ok: false, message: 'Choose a valid package type from the list before uploading.' };
  }

  let sample = '';
  try {
    sample = await peekDocumentTextSample(file);
  } catch {
    sample = '';
  }

  const haystack = `${file.name} ${sample}`.toLowerCase();

  if (!validateEngineeringDocument(file.name, sample)) {
    return {
      ok: false,
      message:
        'This file does not look like an engineering or bid-technical document. Upload vendor proposals, MRs, datasheets, drawings, specifications, bid tabulations, or similar — not unrelated office or personal files.',
    };
  }

  if (!TBE_PACKAGE_TYPE_KEYWORDS[documentType]?.length) {
    return { ok: true };
  }

  const scores = documentTypes.map((t) => ({
    type: t,
    score: packageTypeKeywordScore(t, haystack),
  }));

  const selectedScore = packageTypeKeywordScore(documentType, haystack);
  const maxScore = Math.max(0, ...scores.map((s) => s.score));

  if (maxScore === 0) {
    return {
      ok: false,
      message: `This upload does not clearly match "${documentType}" (or any listed package type). Rename the file or use a document whose title or body mentions the right kind of content, or change the package type to match what you are uploading.`,
    };
  }

  if (selectedScore < maxScore) {
    const best = scores.find((s) => s.score === maxScore);
    const hint = best?.type || 'another package type';
    return {
      ok: false,
      message: `The file content lines up more closely with "${hint}" than with "${documentType}". Either change Package type to "${hint}" or upload the correct primary document for "${documentType}".`,
    };
  }

  return { ok: true };
}

const BUNDLE_SAMPLE_PER_FILE = 8000;

/**
 * Validate one primary file as the bid package: engineering-related; filename + text sample drive package-type scoring.
 */
export async function validateTbePrimaryDocumentBundle({ documentType, files, documentTypes }) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) {
    return { ok: true };
  }
  if (list.length > 1) {
    return {
      ok: false,
      message: 'Only one primary package file is allowed. Remove extra files and keep a single bid package upload.',
    };
  }

  if (!documentType) {
    return {
      ok: false,
      message:
        'Select a package type first, then upload the primary document that matches that package.',
    };
  }

  if (!documentTypes?.includes(documentType)) {
    return { ok: false, message: 'Choose a valid package type from the list before uploading.' };
  }

  for (const file of list) {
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
          'One or more files do not look like engineering or bid-technical documents. Upload vendor proposals, MRs, datasheets, drawings, specifications, bid tabulations, or similar — not unrelated office or personal files.',
      };
    }
  }

  let combined = '';
  for (const file of list) {
    let sample = '';
    try {
      sample = await peekDocumentTextSample(file);
    } catch {
      sample = '';
    }
    combined += `${file.name} ${sample.slice(0, BUNDLE_SAMPLE_PER_FILE)} `;
    if (combined.length > 48000) break;
  }
  const haystack = combined.toLowerCase();

  if (!TBE_PACKAGE_TYPE_KEYWORDS[documentType]?.length) {
    return { ok: true };
  }

  const scores = documentTypes.map((t) => ({
    type: t,
    score: packageTypeKeywordScore(t, haystack),
  }));

  const selectedScore = packageTypeKeywordScore(documentType, haystack);
  const maxScore = Math.max(0, ...scores.map((s) => s.score));

  if (maxScore === 0) {
    return {
      ok: false,
      message: `This upload does not clearly match "${documentType}" (or any listed package type). Rename the file or use a document whose title or body mentions the right kind of content, or change the package type.`,
    };
  }

  if (selectedScore < maxScore) {
    const best = scores.find((s) => s.score === maxScore);
    const hint = best?.type || 'another package type';
    return {
      ok: false,
      message: `The file aligns more closely with "${hint}" than with "${documentType}". Either change Package type to "${hint}" or upload the correct primary document for "${documentType}".`,
    };
  }

  return { ok: true };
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
