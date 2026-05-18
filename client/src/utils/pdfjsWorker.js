/**
 * Configure pdf.js to use the same worker build as the installed pdfjs-dist package.
 * Avoids CDN version skew (e.g. lib 5.7 + worker 4.4) and reduces worker warnings.
 */
let configured = false;

export async function configurePdfWorker(pdfjsLib) {
  if (!pdfjsLib?.GlobalWorkerOptions || configured) return;
  const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
  configured = true;
}

export async function loadPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  await configurePdfWorker(pdfjsLib);
  return pdfjsLib;
}
