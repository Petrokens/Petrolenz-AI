import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import { deleteProcessReport, fetchProcessHistory } from '@/services/processReportService';

export default function History() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await fetchProcessHistory({ page: 1, limit: 500 });
        setHistory(data.history || []);
        setSelectedIds([]);
      } catch (err) {
        const message = err?.response?.data?.error || err?.message || 'Failed to load history';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const formatDateTime = (isoString) => {
    if (!isoString) return { date: '', time: '' };
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const selectedIdSet = new Set(selectedIds);
  const selectableIds = history.map((entry) => entry?.id).filter(Boolean);
  const allSelectableSelected =
    selectableIds.length > 0 && selectableIds.every((id) => selectedIdSet.has(id));

  const handleToggleSelectAll = () => {
    if (!selectableIds.length) return;

    // Toggle: if everything is selected, clear; otherwise select all.
    setSelectedIds(allSelectableSelected ? [] : selectableIds);
  };

  const toggleSelected = (id) => {
    if (!id) return;
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDeleteSelected = () => {
    if (!selectedIds.length) return;
    setConfirmOpen(true);
  };

  const confirmDeleteSelected = async () => {
    if (!selectedIds.length) return;

    setError('');
    setDeleting(true);
    try {
      await Promise.all(selectedIds.map((id) => deleteProcessReport(id)));

      const count = selectedIds.length;
      setHistory((prev) => prev.filter((entry) => !selectedIdSet.has(entry.id)));
      setSelectedIds([]);
      setConfirmOpen(false);
      toast.success(
        count === 1 ? 'Report deleted.' : `${count} reports deleted.`,
      );
    } catch (err) {
      const message = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to delete reports';
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const renderCard = (entry, index) => (
    <div
      key={entry?.id ?? index}
      className={`flex h-full flex-col rounded-lg border bg-white p-4 shadow transition hover:shadow-md dark:border-gray-700 dark:bg-gray-800 ${
        !loading && entry?.id && selectedIdSet.has(entry.id) ? 'ring-2 ring-blue-500' : ''
      }`}
    >
      {loading ? (
        <div className="flex h-full flex-col gap-3">
          <div className="h-4 w-2/3 rounded bg-gray-300 animate-pulse dark:bg-gray-700" />
          <div className="h-3 w-1/2 rounded bg-gray-200 animate-pulse dark:bg-gray-600" />
          <div className="h-3 w-2/3 rounded bg-gray-200 animate-pulse dark:bg-gray-600" />
          <div className="mt-auto h-4 w-1/3 rounded bg-gray-300 animate-pulse dark:bg-gray-700" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <input
              type="checkbox"
              aria-label={`Select report ${entry?.file_name || ''}`}
              checked={Boolean(entry?.id && selectedIdSet.has(entry.id))}
              onChange={() => toggleSelected(entry.id)}
              disabled={deleting}
              className="mt-0.5 h-4 w-4 shrink-0 accent-blue-600 disabled:opacity-50"
            />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDateTime(entry.created_at).date}
            </span>
          </div>

          <p className="mt-3 line-clamp-2 text-base font-semibold leading-snug text-gray-900 dark:text-white">
            {entry.file_name}
          </p>

          <div className="mt-2 space-y-1 text-sm text-gray-500 dark:text-gray-400">
            <p>
              Department: <span className="font-medium text-gray-700 dark:text-gray-300">{entry.document_type}</span>
            </p>
            <p>
              Checked by: <span className="font-medium text-gray-700 dark:text-gray-300">{entry.checked_by}</span>
            </p>
            <p>
              Status: <span className="font-medium text-gray-700 dark:text-gray-300">{entry.status}</span>
            </p>
          </div>

          <div className="mt-auto pt-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatDateTime(entry.created_at).time}
            </p>
            {entry.score != null ? (
              <p
                className={`mt-1 text-lg font-bold ${
                  (entry.score ?? 0) >= 90
                    ? 'text-green-500'
                    : (entry.score ?? 0) >= 75
                      ? 'text-yellow-500'
                      : 'text-red-500'
                }`}
              >
                {entry.score}%
              </p>
            ) : null}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-blue-800 dark:text-blue-400 mb-6">QC History</h1>

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Select reports to delete
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSelectAll}
            disabled={loading || deleting || selectableIds.length === 0}
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {allSelectableSelected ? 'Clear selection' : `Select all (${selectableIds.length})`}
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={loading || deleting || selectedIds.length === 0}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Delete selected ({selectedIds.length})
          </button>
        </div>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, index) => renderCard({}, index))
          : history.length
            ? history.map((entry, index) => renderCard(entry, index))
            : (
              <div className="col-span-full rounded-lg border bg-white p-6 text-sm text-gray-600 shadow dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                No report history found yet.
              </div>
            )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete reports?"
        message={`Delete ${selectedIds.length} report${selectedIds.length === 1 ? '' : 's'}? This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        loading={deleting}
        onConfirm={confirmDeleteSelected}
        onClose={() => {
          if (!deleting) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
