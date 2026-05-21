import { useEffect, useState } from 'react';
import { deleteProcessReport, fetchProcessHistory } from '@/services/processReportService';

export default function History() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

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
    if (!isoString) return { date: '-', time: '-' };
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

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) return;

    const confirmed = window.confirm(
      `Delete ${selectedIds.length} report${selectedIds.length === 1 ? '' : 's'}? This cannot be undone.`
    );
    if (!confirmed) return;

    setError('');
    setDeleting(true);
    try {
      // Delete in parallel; if one fails, Promise rejects and we show the error.
      await Promise.all(selectedIds.map((id) => deleteProcessReport(id)));

      setHistory((prev) => prev.filter((entry) => !selectedIdSet.has(entry.id)));
      setSelectedIds([]);
    } catch (err) {
      const message = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to delete reports';
      setError(message);
    } finally {
      setDeleting(false);
    }
  };

  const renderCard = (entry, index) => (
    <div
      key={index}
      className={`bg-white dark:bg-gray-800 p-4 rounded-lg shadow border dark:border-gray-700 hover:shadow-md transition ${
        !loading && entry?.id && selectedIdSet.has(entry.id) ? 'ring-2 ring-blue-500' : ''
      }`}
    >
      <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-2 md:space-y-0">
        {loading ? (
          <>
            <div className="space-y-2 w-full">
              <div className="h-4 w-2/3 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-3 w-1/3 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
            </div>
            <div className="flex flex-col space-y-1 md:items-end">
              <div className="h-3 w-32 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
              <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                aria-label={`Select report ${entry?.file_name || ''}`}
                checked={Boolean(entry?.id && selectedIdSet.has(entry.id))}
                onChange={() => toggleSelected(entry.id)}
                disabled={deleting}
                className="mt-1 h-4 w-4 accent-blue-600 disabled:opacity-50"
              />
              <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">{entry.file_name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Department: <span className="font-medium">{entry.document_type}</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Checked by: <span className="font-medium">{entry.checked_by}</span>
              </p>
              </div>
            </div>
            <div className="flex flex-col md:items-end">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Date: {formatDateTime(entry.created_at).date} — {formatDateTime(entry.created_at).time}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status: {entry.status}</span>
              <span
                className={`text-sm font-bold ${
                  (entry.score ?? 0) >= 90
                    ? 'text-green-500'
                    : (entry.score ?? 0) >= 75
                    ? 'text-yellow-500'
                    : 'text-red-500'
                }`}
              >
                {entry.score != null ? (
                  <>
                    Score: {entry.score}%
                  </>
                ) : null}
              </span>
            </div>
          </>
        )}
      </div>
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

      <div className="space-y-4">
        {loading
          ? Array.from({ length: 5 }).map((_, index) => renderCard({}, index))
          : history.length
          ? history.map((entry, index) => renderCard(entry, index))
          : (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300">
              No report history found yet.
            </div>
          )}
      </div>
    </div>
  );
}
