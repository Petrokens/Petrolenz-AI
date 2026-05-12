import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  ScanLine,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

function configurePdfWorker(pdfjsLib) {
  if (pdfjsLib?.GlobalWorkerOptions) {
    const v = pdfjsLib.version || '5.7.284';
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${v}/build/pdf.worker.min.mjs`;
  }
}

/**
 * Page for trace linking. Prefer the engine prefix "Reading page X/Y" in the head of the line only.
 * Long OCR / drawing lines often contain sheet footers like "Page 17/83" — a global /Page (\d+)\// match
 * would hijack sync and freeze the preview on the wrong page.
 */
function extractPageNumber(text) {
  const s = String(text || '').trim();
  if (!s) return null;

  const head = s.slice(0, 220);
  const reading = head.match(/[Rr]eading page (\d+)\s*\/\s*\d+/i);
  if (reading) return parseInt(reading[1], 10);

  if (s.length <= 220) {
    const m = s.match(/[Pp]age (\d+)\s*:/i) || s.match(/[Pp]age (\d+)\s*\//i);
    return m ? parseInt(m[1], 10) : null;
  }

  return null;
}

function buildLiveEvents(logs) {
  const out = [];
  for (const raw of logs) {
    const line = String(raw || '').trim();
    if (!line) continue;
    const cleaned = line.replace(/^\[main\]\s*/i, '').trim();
    if (
      !/OCR|raster|canvas|Drawing|drawing|vision|extracted|PDF opened|Total pages|Reading page|pipeline|Page \d+/i.test(
        cleaned,
      )
    ) {
      continue;
    }
    let category = 'meta';
    if (/reading page/i.test(cleaned)) category = 'reading';
    else if (/OCR/i.test(cleaned)) category = 'ocr';
    else if (/drawing|vision|Drawing analysis/i.test(cleaned)) category = 'drawing';
    else if (/raster|canvas/i.test(cleaned)) category = 'raster';

    out.push({
      text: cleaned,
      category,
      page: extractPageNumber(cleaned),
    });
  }
  return out;
}

const categoryStyles = {
  reading: {
    border: 'border-l-cyan-500',
    iconWrap: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    Icon: Eye,
  },
  ocr: {
    border: 'border-l-emerald-500',
    iconWrap: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    Icon: ScanLine,
  },
  drawing: {
    border: 'border-l-violet-500',
    iconWrap: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    Icon: Sparkles,
  },
  raster: {
    border: 'border-l-amber-500',
    iconWrap: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    Icon: Layers,
  },
  meta: {
    border: 'border-l-slate-400',
    iconWrap: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
    Icon: Activity,
  },
};

/**
 * Split view: PDF page + live OCR / drawing / raster trace with icons and motion.
 */
export default function DocumentImageReaderSection({
  mainDocument,
  logs = [],
  isGenerating = false,
  workflow = 'qaqc',
}) {
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [renderError, setRenderError] = useState('');
  const [liveFollow, setLiveFollow] = useState(true);
  const [linkPageFromLogs, setLinkPageFromLogs] = useState(true);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const timelineRef = useRef(null);

  const isPdf = Boolean(mainDocument?.name?.toLowerCase().endsWith('.pdf'));
  const liveEvents = useMemo(() => buildLiveEvents(logs), [logs]);
  const lastLiveLine = liveEvents.length ? liveEvents[liveEvents.length - 1] : null;

  /** Server finished reading the file (PDF OCR path or other parsers). LLM report may still be running. */
  const textExtractionDone = useMemo(
    () =>
      logs.some((l) => {
        const s = String(l || '');
        return (
          /PDF extraction completed\.|Fallback extraction complete/i.test(s) ||
          /Main document parsed \(\d+ chars\)\./i.test(s)
        );
      }),
    [logs],
  );
  const showPdfLiveScan = isGenerating && !textExtractionDone;
  const latestTracePage = useMemo(() => {
    for (let i = liveEvents.length - 1; i >= 0; i -= 1) {
      const p = liveEvents[i]?.page;
      if (p != null && Number.isFinite(p)) return p;
    }
    return null;
  }, [liveEvents]);

  useEffect(() => {
    if (!linkPageFromLogs || !numPages) return;
    const raw = latestTracePage ?? lastLiveLine?.page;
    if (raw == null || !Number.isFinite(raw)) return;
    const p = Math.min(Math.max(1, raw), numPages);
    setPageNum(p);
  }, [linkPageFromLogs, numPages, latestTracePage, lastLiveLine?.page, lastLiveLine?.text]);

  useEffect(() => {
    if (!liveFollow || !timelineRef.current) return;
    timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
  }, [liveEvents.length, liveFollow]);

  useEffect(() => {
    if (!isPdf || !mainDocument) {
      setPdfDoc((prev) => {
        prev?.destroy?.().catch(() => {});
        return null;
      });
      setNumPages(0);
      setPageNum(1);
      setPdfError('');
      return undefined;
    }

    let cancelled = false;
    setPdfLoading(true);
    setPdfError('');

    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        configurePdfWorker(pdfjs);
        const data = await mainDocument.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data }).promise;
        if (cancelled) {
          await pdf.destroy?.().catch(() => {});
          return;
        }
        setPdfDoc((prev) => {
          prev?.destroy?.().catch(() => {});
          return pdf;
        });
        setNumPages(pdf.numPages || 0);
        setPageNum(1);
      } catch (e) {
        if (!cancelled) {
          setPdfError(e?.message || 'Could not open PDF');
          setPdfDoc((prev) => {
            prev?.destroy?.().catch(() => {});
            return null;
          });
          setNumPages(0);
        }
      } finally {
        if (!cancelled) setPdfLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mainDocument, isPdf]);

  const safePage = Math.min(Math.max(1, pageNum), Math.max(1, numPages));

  useLayoutEffect(() => {
    if (!pdfDoc || !isPdf || pdfLoading) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let cancelled = false;
    setRenderError('');

    const cancelActiveRender = () => {
      try {
        renderTaskRef.current?.cancel?.();
      } catch {
        /* ignore */
      }
      renderTaskRef.current = null;
    };

    cancelActiveRender();

    (async () => {
      let localRenderTask = null;
      try {
        const page = await pdfDoc.getPage(safePage);
        if (cancelled || canvasRef.current !== canvas) return;

        const viewport = page.getViewport({ scale });
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        cancelActiveRender();
        localRenderTask = page.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = localRenderTask;

        await localRenderTask.promise;
      } catch (e) {
        const name = e?.name || '';
        const msg = String(e?.message || e || '');
        if (cancelled || name === 'RenderingCancelledException' || /cancel/i.test(msg)) return;
        if (!cancelled) setRenderError(msg || 'Page render failed');
      } finally {
        if (localRenderTask && renderTaskRef.current === localRenderTask) {
          renderTaskRef.current = null;
        }
      }
    })();

    return () => {
      cancelled = true;
      cancelActiveRender();
    };
  }, [pdfDoc, isPdf, safePage, scale, pdfLoading]);

  useEffect(() => {
    setPageNum((p) => {
      if (!numPages) return 1;
      return Math.min(Math.max(1, p), numPages);
    });
  }, [numPages]);

  return (
    <section className="rounded-2xl border border-[#c4d2f0] bg-white p-4 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431] md:p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0f1d44] dark:text-[#e9edff] md:text-lg">
            Image reading &amp; extractor analysis
          </h2>
          <p className="mt-0.5 text-xs text-[#5d6f9d] dark:text-[#9aa8d6] md:text-sm">
            Page preview stays in sync with the live trace: each line is OCR, raster, or drawing analysis as the engine
            runs. Use zoom icons to inspect the sheet; click a line to jump to that page.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Page / canvas */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[#d5e0f5] bg-[#f6f9ff] dark:border-[#2a3460] dark:bg-[#080d22]">
            {!isPdf ? (
              <div className="p-8 text-center text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
                Upload a <strong className="text-[#2d4f8f] dark:text-[#c9d4f8]">PDF</strong> to mirror pages with the
                extraction trace. Other formats are still processed on the server.
              </div>
            ) : pdfLoading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
                <Loader2 className="animate-spin" size={18} />
                Loading document…
              </div>
            ) : pdfError ? (
              <div className="p-6 text-center text-sm text-red-600 dark:text-red-300">{pdfError}</div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d5e0f5] px-2 py-2 dark:border-[#2a3460] sm:px-3">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                      className="rounded-lg p-2 text-[#35508a] hover:bg-white/80 disabled:opacity-40 dark:text-[#c9d4f8] dark:hover:bg-[#121a3d]"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <span className="min-w-[6.5rem] text-center text-xs font-semibold text-[#35508a] dark:text-[#d2d9f8]">
                      Page {safePage} / {numPages || '—'}
                    </span>
                    <button
                      type="button"
                      disabled={!numPages || safePage >= numPages}
                      onClick={() => setPageNum((p) => Math.min(numPages || p, p + 1))}
                      className="rounded-lg p-2 text-[#35508a] hover:bg-white/80 disabled:opacity-40 dark:text-[#c9d4f8] dark:hover:bg-[#121a3d]"
                      aria-label="Next page"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-[#c4d2f0] bg-white/80 px-1 dark:border-[#2f3d6d] dark:bg-[#0d1431]/80">
                    <button
                      type="button"
                      onClick={() => setScale((s) => Math.max(0.75, Math.round((s - 0.12) * 100) / 100))}
                      className="rounded-md p-2 text-[#35508a] hover:bg-[#e8f0ff] dark:text-[#c9d4f8] dark:hover:bg-[#182553]"
                      aria-label="Zoom out"
                      title="Zoom out"
                    >
                      <ZoomOut size={18} />
                    </button>
                    <span className="min-w-[3rem] text-center text-[11px] font-medium tabular-nums text-[#627ab1] dark:text-[#93a2d2]">
                      {Math.round(scale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setScale((s) => Math.min(2.5, Math.round((s + 0.12) * 100) / 100))}
                      className="rounded-md p-2 text-[#35508a] hover:bg-[#e8f0ff] dark:text-[#c9d4f8] dark:hover:bg-[#182553]"
                      aria-label="Zoom in"
                      title="Zoom in"
                    >
                      <ZoomIn size={18} />
                    </button>
                  </div>
                </div>
                <div className="relative max-h-[min(62vh,520px)] overflow-auto p-2 sm:p-3 md:p-4">
                  {renderError ? (
                    <p className="text-center text-sm text-red-600 dark:text-red-300">{renderError}</p>
                  ) : (
                    <div className="relative mx-auto inline-block max-w-full rounded-lg border border-[#c4d2f0] bg-white shadow-inner dark:border-[#2a3460] dark:bg-[#0a1028]">
                      <canvas ref={canvasRef} className="mx-auto block max-w-full" />
                      {showPdfLiveScan ? (
                        <div
                          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
                          aria-hidden
                        >
                          <div
                            className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-blue-400/25 via-cyan-400/15 to-transparent"
                            style={{ animation: 'live-scan 2.6s ease-in-out infinite' }}
                          />
                          <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-blue-500/20 motion-safe:animate-pulse" />
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Live trace */}
        <div className="flex min-h-0 flex-col lg:col-span-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#627ab1] dark:text-[#93a2d2]">
              <Eye size={14} className="text-blue-600 dark:text-blue-400" aria-hidden />
              Live extraction trace
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLiveFollow((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                  liveFollow
                    ? 'border-blue-500/60 bg-blue-500/10 text-blue-800 dark:text-blue-200'
                    : 'border-[#c3d1ee] text-[#627ab1] hover:bg-[#f0f4ff] dark:border-[#3d4d86] dark:text-[#9aa8d6] dark:hover:bg-[#182553]'
                }`}
                title="Auto-scroll to newest line"
              >
                {liveFollow ? <Eye size={13} /> : <EyeOff size={13} />}
                Follow
              </button>
              <button
                type="button"
                onClick={() => setLinkPageFromLogs((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                  linkPageFromLogs
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                    : 'border-[#c3d1ee] text-[#627ab1] hover:bg-[#f0f4ff] dark:border-[#3d4d86] dark:text-[#9aa8d6] dark:hover:bg-[#182553]'
                }`}
                title="Jump the preview to the page mentioned in the latest log line"
              >
                Link page
              </button>
            </div>
          </div>

          <div
            ref={timelineRef}
            className="min-h-[220px] flex-1 overflow-y-auto rounded-xl border border-[#d5e0f5] bg-[#f6f9ff] dark:border-[#2a3460] dark:bg-[#080d22]"
            style={{ maxHeight: 'min(62vh, 520px)' }}
          >
            {liveEvents.length === 0 ? (
              <div className="p-4 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
                {isGenerating && !textExtractionDone ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} />
                    Waiting for OCR / raster / drawing lines from the engine…
                  </span>
                ) : isGenerating && textExtractionDone ? (
                  workflow === 'tgi_tbr'
                    ? 'Document text extracted. Finishing TGI/TBR report…'
                    : 'Document text extracted. Finishing QA/QC report…'
                ) : workflow === 'tgi_tbr' ? (
                  'Run TGI/TBR analysis to stream line-by-line extraction activity here.'
                ) : (
                  'Run QA/QC analysis to stream line-by-line extraction activity here.'
                )}
              </div>
            ) : (
              <ul className="divide-y divide-[#dce6f7] dark:divide-[#1f2a4d]">
                <AnimatePresence initial={false}>
                  {liveEvents.map((ev, idx) => {
                    const cfg = categoryStyles[ev.category] || categoryStyles.meta;
                    const Icon = cfg.Icon;
                    const isLatest = idx === liveEvents.length - 1;
                    return (
                      <motion.li
                        key={`trace-${idx}-${ev.text.slice(0, 40)}`}
                        layout
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={`border-l-4 ${cfg.border} ${isLatest && showPdfLiveScan ? 'bg-blue-500/[0.06]' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => ev.page && setPageNum(Math.min(Math.max(1, ev.page), numPages || 1))}
                          disabled={!ev.page}
                          className={`flex w-full gap-2 px-2 py-2.5 text-left transition sm:px-3 ${
                            ev.page ? 'cursor-pointer hover:bg-white/70 dark:hover:bg-[#0d1431]/90' : 'cursor-default'
                          }`}
                          title={ev.page ? `Go to page ${ev.page}` : undefined}
                        >
                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.iconWrap}`}
                          >
                            <Icon size={16} strokeWidth={2} />
                          </span>
                          <span className="min-w-0 flex-1 pt-0.5 text-[11px] leading-snug text-[#1f3569] dark:text-[#d6defe] sm:text-xs">
                            {ev.text}
                          </span>
                          {ev.page ? (
                            <span
                              className="shrink-0 self-center rounded-md bg-[#e8f0ff] px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-[#1a2550] dark:text-blue-200"
                              title="Page reference"
                            >
                              <Eye size={11} className="mr-0.5 inline opacity-70" aria-hidden />
                              P{ev.page}
                            </span>
                          ) : null}
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes live-scan {
          0% { transform: translateY(-30%); opacity: 0.35; }
          50% { opacity: 0.85; }
          100% { transform: translateY(220%); opacity: 0.35; }
        }
      `}</style>
    </section>
  );
}
