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

function fileExtension(file) {
  const name = String(file?.name || file?.originalname || '').trim();
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return '';
  return name.slice(dot).toLowerCase();
}

/**
 * Human-readable file-type summary for a bid package (e.g. "PDF, Excel, Word").
 * @param {Array<{ name?: string, originalname?: string }>} files
 */
export function inferPackageFileTypesLabel(files) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) return '';

  const labels = [];
  const seen = new Set();

  for (const file of list) {
    const ext = fileExtension(file);
    const label = EXTENSION_LABELS[ext] || (ext ? ext.slice(1).toUpperCase() : 'File');
    if (seen.has(label)) continue;
    seen.add(label);
    labels.push(label);
  }

  return labels.join(', ');
}
