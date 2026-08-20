import { useCallback, useEffect, useState } from 'react';
import { Eye, FileDiff, FileText, Loader2, Printer, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import { REVISION_IMPACT_DASHBOARD } from '@/lib/dashboardPaths';
import {
  deleteProcessReport,
  fetchProcessReport,
  fetchProcessReportPdfBlob,
  fetchRevisionImpactReportHistory,
  printProcessReportPdf,
} from '@/services/processReportService';
import {
  parseRevisionImpactChanges,
  parseRevisionImpactDeliverables,
} from '@/utils/revisionImpactReportParser';

function formatWhen(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function RevisionImpactReports() {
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
      const data = await fetchRevisionImpactReportHistory();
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
        title: entry.report_title || entry.file_name || 'Revision Impact Report',
        url,
      });
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Could not load PDF preview');
    } finally {
      setPdfPreviewLoadingId(null);
    }
  };

  const handlePrintPdf = async (id) => {
    try {
      await printProcessReportPdf(id);
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Could not open print dialog');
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
      if (activeReport?.id === pendingDeleteId) setActiveReport(null);
      toast.success('Report deleted.');
      setPendingDeleteId(null);
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const activeChanges = activeReport ? parseRevisionImpactChanges(activeReport.report_markdown) : [];
  const activeDeliverables = activeReport
    ? parseRevisionImpactDeliverables(activeReport.report_markdown)
    : [];

  return (
    <div className="mx-auto w-full max-w-[min(100%,72rem)] space-y-6 pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
          Stored revision impact analyses
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-zinc-400">
          Saved baseline vs updated comparisons reopen change registers, export PDF, or delete old runs.
        </p>
      </header>

      {error ? (
        <p className="rounded-lg border border-red-300/60 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Loading stored analyses…
        </div>
      ) : null}

      {!loading && !error && history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-indigo-300/80 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50/40 p-10 text-center dark:border-indigo-800 dark:from-indigo-950/20 dark:via-zinc-950 dark:to-slate-950/20">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-700 text-white shadow-sm dark:bg-indigo-600">
            <FileDiff className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-lg font-semibold text-neutral-900 dark:text-zinc-100">No stored analyses yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500 dark:text-zinc-500">
            Run a revision comparison from the workspace. Reports are saved automatically.
          </p>
          <Link
            to={REVISION_IMPACT_DASHBOARD}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-600 dark:bg-indigo-600"
          >
            <FileText className="h-4 w-4" aria-hidden />
            Go to workspace
          </Link>
        </div>
      ) : null}

      {!loading && history.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <table className="min-w-full divide-y divide-neutral-200 dark:divide-zinc-800">
            <thead className="bg-neutral-50 dark:bg-zinc-900/60">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Report</th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 sm:table-cell">Baseline</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Created</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-zinc-800">
              {history.map((entry) => (
                <tr key={entry.id} className="hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20">
                  <td className="px-4 py-3 text-sm font-medium text-neutral-900 dark:text-zinc-100">
                    {entry.report_title || 'Revision Impact Report'}
                  </td>
                  <td className="hidden max-w-[14rem] truncate px-4 py-3 text-sm text-neutral-600 dark:text-zinc-400 sm:table-cell">
                    {entry.file_name}
                  </td>
                  <td className="px-4 py-3 text-sm text-neutral-600 dark:text-zinc-400">{formatWhen(entry.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        title="Open report"
                        onClick={() => openReport(entry.id)}
                        className="rounded-lg p-2 text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
                      >
                        {openingId === entry.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="PDF preview"
                        onClick={() => openPdfPreview(entry)}
                        className="rounded-lg p-2 text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
                      >
                        {pdfPreviewLoadingId === entry.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Print PDF"
                        onClick={() => handlePrintPdf(entry.id)}
                        className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => handleDelete(entry.id)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {activeReport ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/50 p-4 sm:items-center">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-2xl dark:border-indigo-800 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-3 border-b border-indigo-100 px-5 py-4 dark:border-indigo-900">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-700 dark:text-indigo-400">
                  Revision impact analysis
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-neutral-900 dark:text-zinc-50">
                  {activeReport.report_title || 'Revision Impact Report'}
                </h2>
                {activeChanges.length > 0 || activeDeliverables.length > 0 ? (
                  <p className="mt-1 text-xs text-neutral-500">
                    {activeChanges.length} changes · {activeDeliverables.length} impacted deliverables
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="rounded-lg p-2 hover:bg-neutral-100 dark:hover:bg-zinc-800"
                aria-label="Close report"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ReportMarkdownView markdown={activeReport.report_markdown} />
            </div>
          </div>
        </div>
      ) : null}

      {pdfPreview ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-neutral-900/60 p-4">
          <div className="mb-2 flex items-center justify-between rounded-lg bg-white px-4 py-2 dark:bg-zinc-900">
            <p className="truncate text-sm font-semibold text-neutral-900 dark:text-zinc-100">{pdfPreview.title}</p>
            <button type="button" onClick={closePdfPreview} className="rounded-lg p-2 hover:bg-neutral-100 dark:hover:bg-zinc-800">
              <X className="h-5 w-5" />
            </button>
          </div>
          <iframe title="PDF preview" src={pdfPreview.url} className="min-h-0 flex-1 w-full rounded-lg border-0 bg-white" />
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete analysis?"
        message="Delete this revision impact analysis? This cannot be undone."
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
