import { useCallback, useEffect, useState } from 'react';
import { Eye, FileText, Loader2, Printer, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteProcessReport,
  fetchCrossDocReportHistory,
  fetchProcessReport,
  fetchProcessReportPdfBlob,
  printProcessReportPdf,
} from '@/services/processReportService';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import ConfirmDialog from '@/components/Common/ConfirmDialog';

function formatWhen(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function CrossDocReports() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [openingId, setOpeningId] = useState(null);
  const [activeReport, setActiveReport] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [pdfPreviewLoadingId, setPdfPreviewLoadingId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCrossDocReportHistory();
      setHistory(data);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openReport = async (id) => {
    setOpeningId(id);
    try {
      const report = await fetchProcessReport(id);
      setActiveReport(report);
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Could not open report');
    } finally {
      setOpeningId(null);
    }
  };

  const closePdfPreview = useCallback(() => {
    setPdfPreview((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
  }, []);

  const openPdfPreview = async (entry) => {
    setPdfPreviewLoadingId(entry.id);
    try {
      const blob = await fetchProcessReportPdfBlob(entry.id);
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      setPdfPreview({
        id: entry.id,
        title: entry.report_title || entry.file_name || 'Cross-Document Intelligence Report',
        url,
      });
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Could not load PDF preview');
    } finally {
      setPdfPreviewLoadingId(null);
    }
  };

  const handleDelete = (id) => {
    setPendingDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await deleteProcessReport(pendingDeleteId);
      toast.success('Report deleted');
      if (activeReport?.id === pendingDeleteId) setActiveReport(null);
      setPendingDeleteId(null);
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Stored coordination reports
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400">
          Cross-Document Intelligence runs saved to your workspace.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-stone-600 dark:text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          Loading…
        </div>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}

      {!loading && !error && history.length === 0 ? (
        <p className="text-sm text-stone-600 dark:text-zinc-400">No stored reports yet. Run an analysis from the workspace.</p>
      ) : null}

      {!loading && history.length > 0 ? (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-zinc-800 dark:border-zinc-700 dark:bg-zinc-950">
          {history.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-semibold text-stone-900 dark:text-stone-100">
                  {entry.report_title || entry.file_name}
                </p>
                <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-zinc-500">
                  {entry.document_type} · {formatWhen(entry.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openReport(entry.id)}
                  disabled={openingId === entry.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {openingId === entry.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden />
                  )}
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => openPdfPreview(entry)}
                  disabled={pdfPreviewLoadingId === entry.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {activeReport ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-black/70"
          role="dialog"
          aria-modal="true"
        >
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-950">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-5 w-5 shrink-0 text-violet-700 dark:text-violet-400" aria-hidden />
                <h2 className="truncate text-lg font-semibold text-stone-900 dark:text-stone-50">
                  {activeReport.report_title || 'Cross-Document Intelligence Report'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => printProcessReportPdf(activeReport.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold dark:border-zinc-600"
                >
                  <Printer className="h-4 w-4" aria-hidden />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-600"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              <ReportMarkdownView markdown={activeReport.report_markdown} />
            </div>
          </div>
        </div>
      ) : null}

      {pdfPreview ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b px-4 py-3 dark:border-zinc-800">
              <p className="truncate text-sm font-semibold">{pdfPreview.title}</p>
              <button type="button" onClick={closePdfPreview} className="rounded-lg p-2 hover:bg-stone-100 dark:hover:bg-zinc-800" aria-label="Close PDF">
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe title="PDF preview" src={pdfPreview.url} className="min-h-0 flex-1 w-full border-0" />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete report?"
        message="Delete this stored report?"
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deleting) setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
