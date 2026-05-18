/**
 * Match uploaded package files to TBE required-document sections using path + filename.
 * Returns the index into `requiredDocuments`, or -1 when no rule matches.
 */
const CATEGORY_RULES = [
  {
    // 1. Material Requisition (MR)
    patterns: [
      /\bmaterial\s*requisition\b/,
      /\brequisition\b/,
      /\bmr[\s._-]/,
      /[\s/_-]mr[\s._-]/,
      /\bmto\b/,
      /\bbom\b/,
    ],
  },
  {
    // 2. Vendor Proposal / Bid Submission
    patterns: [
      /\bvendor\s*proposal\b/,
      /\bbid\s*submission\b/,
      /\btechnical\s*complian/,
      /\bproposal\b/,
      /\bbid\b/,
      /\bsubmission\b/,
      /\boffer\b/,
      /attachment\s*[-_]?\s*1(?!\s*&\s*2)/,
      /technical\s*complia/,
    ],
  },
  {
    // 3. Equipment Datasheet
    patterns: [
      /\bdatasheet\b/,
      /\bdata\s*sheet\b/,
      /\bds[\s._-]tech\b/,
      /\bds[\s._-]spec\b/,
      /\bequipment\s*data\b/,
      /\bformat\s+hv\s+motor\b/,
    ],
  },
  {
    // 4. Project Specifications
    patterns: [
      /\bspecification\b/,
      /\bspec[\s._-]for\b/,
      /\bspec[\s._-]/,
      /\bitp\b/,
      /specifications[\s._-]itp/,
      /\bproject\s*spec\b/,
    ],
  },
  {
    // 5. P&ID Drawings
    patterns: [
      /\bp\s*&\s*i\s*d\b/,
      /\bp&id\b/,
      /\bpid\b/,
      /\bp[\s._-]id\b/,
      /\bpiping\s*(and|&)\s*instrument/,
    ],
  },
  {
    // 6. GA Drawings
    patterns: [
      /\bga\s*drawing\b/,
      /\bgeneral\s*arrangement\b/,
      /\bga[\s._-]draw/,
      /[\s/_-]ga[\s._-]/,
      /\bga\b/,
    ],
  },
  {
    // 7. Approved Vendor List (AVL)
    patterns: [
      /\bapproved\s*vendor\b/,
      /\bavl\b/,
      /\bvendor\s*list\b/,
    ],
  },
  {
    // 8. Commercial Terms
    patterns: [
      /\bcommercial\s*term/,
      /\bcommercial\b/,
      /\bpricing\b/,
      /\bprice\s*schedule\b/,
      /\bterms\s*and\s*condition/,
    ],
  },
  {
    // 9. Deviation List
    patterns: [
      /\bdeviation\b/,
      /\bexception\b/,
      /\bderogation\b/,
      /attachment\s*[-_]?\s*2/,
      /exceptions?\s*list/,
    ],
  },
];

// Prefer deviation over vendor when both attachment paths match
const DEVIATION_INDEX = 8;
const VENDOR_INDEX = 1;

function filePathKey(file) {
  return `${file.webkitRelativePath || ''} ${file.name || ''}`.toLowerCase().replace(/\\/g, '/');
}

/**
 * @param {File} file
 * @returns {number} index into CATEGORY_RULES / requiredDocuments, or -1
 */
export function classifyTbePackageFile(file) {
  const key = filePathKey(file);
  if (!key.trim()) return -1;

  let bestIdx = -1;
  let bestScore = 0;

  for (let i = 0; i < CATEGORY_RULES.length; i += 1) {
    let score = 0;
    for (const pattern of CATEGORY_RULES[i].patterns) {
      if (pattern.test(key)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestScore > 0) {
    const deviationScore = CATEGORY_RULES[DEVIATION_INDEX].patterns.filter((p) => p.test(key)).length;
    const vendorScore = CATEGORY_RULES[VENDOR_INDEX].patterns.filter((p) => p.test(key)).length;
    if (deviationScore > 0 && deviationScore >= vendorScore) return DEVIATION_INDEX;
    return bestIdx;
  }

  return -1;
}

/**
 * @param {File[]} files
 * @param {string[]} requiredDocuments
 * @returns {{ title: string, index: number, files: { file: File, docIndex: number }[] }[]}
 */
export function groupFilesByRequiredDocument(files, requiredDocuments) {
  const titles =
    Array.isArray(requiredDocuments) && requiredDocuments.length > 0
      ? requiredDocuments
      : CATEGORY_RULES.map((_, i) => `Category ${i + 1}`);

  const groups = titles.map((title, index) => ({ title, index, files: [] }));
  const fallbackIdx = Math.min(1, groups.length - 1); // Vendor proposal

  const list = Array.isArray(files) ? files : [];
  list.forEach((file, docIndex) => {
    let categoryIdx = classifyTbePackageFile(file);
    if (categoryIdx < 0 || categoryIdx >= groups.length) {
      categoryIdx = fallbackIdx;
    }
    groups[categoryIdx].files.push({ file, docIndex });
  });

  return groups;
}
