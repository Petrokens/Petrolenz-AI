import { TBE_DEFAULT_WORKFLOW_DOCUMENT_TYPE } from './tbeRequiredDocuments';

/**
 * Keywords (lowercase) used to detect engineering / bid content in uploads.
 */
export const TBE_PACKAGE_TYPE_KEYWORDS = {
  [TBE_DEFAULT_WORKFLOW_DOCUMENT_TYPE]: [
    'material requisition',
    'mr-',
    ' mr ',
    'vendor proposal',
    'bid submission',
    'technical proposal',
    'commercial proposal',
    'datasheet',
    'data sheet',
    'project specification',
    'client specification',
    'p&id',
    'piping and instrumentation',
    'general arrangement',
    ' g.a ',
    'approved vendor',
    ' avl ',
    'commercial terms',
    'incoterm',
    'payment terms',
    'deviation',
    'deviation list',
    'deviation matrix',
    'technical deviation',
    'bid tabulation',
    'technical query',
    'tq register',
  ],
};

export function packageTypeKeywordScore(packageType, haystackLower) {
  const keywords = TBE_PACKAGE_TYPE_KEYWORDS[packageType];
  if (!keywords?.length) return 0;
  let score = 0;
  for (const kw of keywords) {
    if (haystackLower.includes(kw)) score += 1;
  }
  return score;
}
