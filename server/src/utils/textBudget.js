/**
 * Cap extracted document text before LLM calls (large bid packages).
 */

const DEFAULT_TBE_MAX_TOTAL_CHARS = Number(process.env.TBE_MAX_INPUT_CHARS || 140000);
const DEFAULT_TBE_MAX_PER_FILE_CHARS = Number(process.env.TBE_MAX_PER_FILE_CHARS || 28000);

function scoreFileName(name) {
  const n = String(name || '').toLowerCase();
  let score = 0;
  if (/\bmr\b|material.?requisition|requisition/.test(n)) score += 100;
  if (/datasheet|\bds[\W_]/.test(n)) score += 90;
  if (/specification|\bspec\b/.test(n)) score += 80;
  if (/vendor|bid|proposal|offer|quotation/.test(n)) score += 70;
  if (/commercial|price|cost/.test(n)) score += 60;
  if (/deviation/.test(n)) score += 50;
  if (/avl|approved.?vendor/.test(n)) score += 45;
  if (/drawing|p&id|p&id|pid|isometric|ga[\W_]/.test(n)) score += 15;
  return score;
}

function truncateText(text, maxChars) {
  const t = String(text || '');
  if (maxChars <= 0 || t.length <= maxChars) {
    return { text: t, truncated: false, removed: 0 };
  }
  const omitted = t.length - maxChars;
  const head = Math.floor(maxChars * 0.68);
  const tail = Math.max(0, maxChars - head - 72);
  const body = `${t.slice(0, head)}\n\n[... ${omitted} characters omitted for performance ...]\n\n${t.slice(-tail)}`;
  return { text: body, truncated: true, removed: omitted };
}

/**
 * @param {{ name: string, text: string, role?: string }[]} parts
 * @param {{ maxTotalChars?: number, maxPerFileChars?: number, onProgress?: (line: string) => void }} opts
 */
function applyDocumentTextBudget(parts, opts = {}) {
  const maxTotal = Number(opts.maxTotalChars ?? DEFAULT_TBE_MAX_TOTAL_CHARS);
  const maxPerFile = Number(opts.maxPerFileChars ?? DEFAULT_TBE_MAX_PER_FILE_CHARS);
  const emit = typeof opts.onProgress === 'function' ? opts.onProgress : () => {};

  const sorted = [...parts].sort((a, b) => scoreFileName(b.name) - scoreFileName(a.name));
  const out = [];
  let total = 0;
  let truncatedFiles = 0;
  let totalRemoved = 0;

  for (const part of sorted) {
    const name = String(part.name || 'document');
    let text = String(part.text || '');
    const perFile = truncateText(text, maxPerFile);
    if (perFile.truncated) {
      truncatedFiles += 1;
      totalRemoved += perFile.removed;
      text = perFile.text;
    }

    const remaining = maxTotal - total;
    if (remaining <= 0) {
      emit(`Skipping low-priority file (budget full): ${name}`);
      continue;
    }

    if (text.length > remaining) {
      const slice = truncateText(text, remaining);
      text = slice.text;
      truncatedFiles += 1;
      totalRemoved += slice.removed;
    }

    total += text.length;
    out.push({ ...part, name, text });
  }

  if (truncatedFiles > 0) {
    emit(
      `Document text budget applied: ${truncatedFiles} file(s) trimmed (~${totalRemoved.toLocaleString()} chars) to stay within model limits.`,
    );
  }

  return {
    parts: out,
    stats: { totalChars: total, truncatedFiles, totalRemoved },
  };
}

function extractionModeForWorkflow(workflow) {
  const w = String(workflow || '').toLowerCase().replace(/-/g, '_');
  // Full page OCR + OpenAI vision for TBE/TQ and constructability (datasheets, drawings, scanned bids).
  // tbe_fast skips vision and often skips OCR when native PDF text looks "enough" — not suitable for real bid packages.
  if (
    w === 'tbe_tq' ||
    w === 'tbe' ||
    w === 'tq' ||
    w === 'tgi_tbr' ||
    w === 'constructability' ||
    w === 'cri' ||
    w === 'constructability_review'
  ) {
    return 'full';
  }
  // Cross-doc / revision can stay on the lighter path for large multi-file packages.
  if (w === 'cross_doc' || w === 'crossdoc' || w === 'revision_impact' || w === 'rii') {
    return 'tbe_fast';
  }
  return 'full';
}

module.exports = {
  applyDocumentTextBudget,
  extractionModeForWorkflow,
  scoreFileName,
  truncateText,
  DEFAULT_TBE_MAX_TOTAL_CHARS,
  DEFAULT_TBE_MAX_PER_FILE_CHARS,
};
