const MAIN_SLOT_MAX = 15;
const SUPPORT_SLOT_MAX = 35;

/**
 * Split a vendor package into main + support uploads for the process-report API.
 * PDFs and larger files are prioritized for main-document slots.
 */
export function partitionPackageUpload(files) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) {
    return { mainDocument: [], supportDocuments: [] };
  }

  const sorted = [...list].sort((a, b) => {
    const aPdf = a.name?.toLowerCase().endsWith('.pdf') ? 1 : 0;
    const bPdf = b.name?.toLowerCase().endsWith('.pdf') ? 1 : 0;
    if (bPdf !== aPdf) return bPdf - aPdf;
    return (b.size || 0) - (a.size || 0);
  });

  return {
    mainDocument: sorted.slice(0, MAIN_SLOT_MAX),
    supportDocuments: sorted.slice(MAIN_SLOT_MAX, MAIN_SLOT_MAX + SUPPORT_SLOT_MAX),
  };
}
