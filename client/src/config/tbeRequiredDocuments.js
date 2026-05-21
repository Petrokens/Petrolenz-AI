/** Required bid-package documents shown on the TBE / TQ workspace (12-col grid, 3 per row). */
export const TBE_REQUIRED_DOCUMENTS = [
  'Material Requisition (MR)',
  'Vendor Proposal / Bid Submission',
  'Equipment Datasheet',
  'Project Specifications',
  'P&ID Drawings',
  'GA Drawings',
  'Approved Vendor List (AVL)',
  'Commercial Terms',
  'Deviation List',
];

/** Upload zone title (not stored as document_type). */
export const TBE_BID_PACKAGE_UPLOAD_LABEL = 'Bid package';

/** Fallback when no files are attached yet (workflow is identified separately). */
export const TBE_DEFAULT_WORKFLOW_DOCUMENT_TYPE = 'TBE / TQ';

/** @deprecated Use TBE_BID_PACKAGE_UPLOAD_LABEL + inferPackageFileTypesLabel — kept for imports. */
export const TBE_BID_PACKAGE_DOCUMENT_TYPE = TBE_BID_PACKAGE_UPLOAD_LABEL;

/** Aligns with server multer limits: 15 main + 35 support slots. */
export const TBE_MAX_PACKAGE_FILES = 50;
