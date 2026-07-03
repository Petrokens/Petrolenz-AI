const path = require('path');

const EXTENSION_LABELS = {
  '.pdf': 'PDF',
  '.doc': 'Word',
  '.docx': 'Word',
  '.xls': 'Excel',
  '.xlsx': 'Excel',
  '.csv': 'CSV',
  '.txt': 'Text',
  '.md': 'Markdown',
  '.rtf': 'RTF',
  '.dwg': 'CAD',
  '.dxf': 'CAD',
  '.png': 'Image',
  '.jpg': 'Image',
  '.jpeg': 'Image',
  '.webp': 'Image',
  '.tif': 'Image',
  '.tiff': 'Image',
};

/**
 * @param {Array<{ originalname?: string, name?: string }>} files
 * @returns {string}
 */
function inferPackageFileTypesLabel(files) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) return '';

  const labels = [];
  const seen = new Set();

  for (const file of list) {
    const ext = path.extname(String(file.originalname || file.name || '')).toLowerCase();
    const label = EXTENSION_LABELS[ext] || (ext ? ext.slice(1).toUpperCase() : 'File');
    if (seen.has(label)) continue;
    seen.add(label);
    labels.push(label);
  }

  return labels.join(', ');
}

const TBE_WORKFLOWS = new Set(['tbe_tq', 'tbe', 'tq', 'tgi_tbr']);
const CROSS_DOC_WORKFLOWS = new Set(['cross_doc', 'crossdoc', 'cross_document']);
const CONSTRUCTABILITY_WORKFLOWS = new Set(['constructability', 'cri', 'constructability_review']);
const REVISION_IMPACT_WORKFLOWS = new Set(['revision_impact', 'rii', 'revision_impact_analyzer']);

/**
 * Stored document_type: file formats (PDF, Excel, …), not a generic "Document Upload".
 * @param {string} bodyDocumentType
 * @param {Array} mainFiles
 * @param {Array} supportFiles
 * @param {string} workflow
 */
function resolveProcessDocumentType(bodyDocumentType, mainFiles, supportFiles, workflow) {
  const wf = String(workflow || '')
    .trim()
    .toLowerCase()
    .replace(/-/g, '_');
  const fromFiles = inferPackageFileTypesLabel([
    ...(Array.isArray(mainFiles) ? mainFiles : []),
    ...(Array.isArray(supportFiles) ? supportFiles : []),
  ]);
  const raw = String(bodyDocumentType || '').trim();
  const isLegacyUpload = /^document upload$/i.test(raw);

  if (CROSS_DOC_WORKFLOWS.has(wf)) {
    if (fromFiles) return fromFiles;
    if (raw && !isLegacyUpload) return raw;
    return 'Cross-Document Intelligence';
  }

  if (CONSTRUCTABILITY_WORKFLOWS.has(wf)) {
    if (fromFiles) return fromFiles;
    if (raw && !isLegacyUpload) return raw;
    return 'Constructability Review';
  }

  if (REVISION_IMPACT_WORKFLOWS.has(wf)) {
    if (fromFiles) return fromFiles;
    if (raw && !isLegacyUpload) return raw;
    return 'Revision Impact';
  }

  if (TBE_WORKFLOWS.has(wf)) {
    if (fromFiles) return fromFiles;
    if (raw && !isLegacyUpload) return raw;
    return 'TBE / TQ';
  }

  if (raw && !isLegacyUpload) return raw;
  if (fromFiles) return fromFiles;
  return raw || 'Process Document';
}

module.exports = {
  inferPackageFileTypesLabel,
  resolveProcessDocumentType,
};
