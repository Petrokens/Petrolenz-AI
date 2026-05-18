import { useCallback, useEffect, useState } from 'react';
import { FileText, Loader2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { deleteProcessReport, fetchProcessReport, fetchTbeReportHistory } from '@/services/processReportService';
import TbeTqReportModal from '@/components/TbeTq/TbeTqReportModal';

function formatWhen(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function TbeTqReports() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [openingId, setOpeningId] = useState(null);
  const [activeReport, setActiveReport] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTbeReportHistory();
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

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this report? This cannot be undone.')) return;
    try {
      await deleteProcessReport(id);
      setHistory((prev) => prev.filter((h) => h.id !== id));
      if (activeReport?.id === id) setActiveReport(null);
      toast.success('Report deleted.');
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Delete failed');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[min(100%,72rem)] space-y-6 pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 sm:text-3xl">
          Stored TBE / TQ Reports
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600 dark:text-zinc-400">
          Open any saved evaluation package, edit tables, and save changes. Each section can be exported to Excel.
        </p>
      </header>

      {error ? (
        <p className="rounded-lg border border-red-300/60 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-stone-500 dark:text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Loading reports…
        </div>
      ) : history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center dark:border-zinc-600">
          <FileText className="mx-auto h-10 w-10 text-stone-400 dark:text-zinc-500" aria-hidden />
          <p className="mt-3 text-sm font-medium text-stone-700 dark:text-zinc-300">No reports yet</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-500">
            Run a bid package evaluation from Workspace to create your first report.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {history.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-stone-900 dark:text-stone-50">
                  {entry.report_title || entry.project || entry.file_name}
                </p>
                <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-zinc-400">
                  {entry.package ? `${entry.package} · ` : ''}
                  {entry.file_name}
                </p>
                <p className="mt-1 text-[11px] text-stone-400 dark:text-zinc-500">
                  {formatWhen(entry.updated_at || entry.created_at)} · {entry.checked_by}
                  {!entry.has_structured ? ' · Legacy (markdown only)' : ''}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  disabled={openingId === entry.id}
                  onClick={() => openReport(entry.id)}
                  className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50 dark:bg-amber-600"
                >
                  {openingId === entry.id ? 'Opening…' : 'Open & edit'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="inline-flex items-center justify-center rounded-lg border border-stone-300 p-2 text-stone-600 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {activeReport ? (
        <TbeTqReportModal
          report={activeReport}
          onClose={() => setActiveReport(null)}
          onSaved={(updated) => {
            setActiveReport(updated);
            load();
          }}
        />
      ) : null}
    </div>
  );
}
