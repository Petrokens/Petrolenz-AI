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

export const TBE_BID_PACKAGE_DOCUMENT_TYPE = 'Document Upload';

/** Aligns with server multer limits: 15 main + 35 support slots. */
export const TBE_MAX_PACKAGE_FILES = 50;
