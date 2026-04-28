import { useEffect, useState } from 'react';
import { fetchProcessHistory } from '@/services/processReportService';

export default function History() {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await fetchProcessHistory();
        setHistory(data);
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

  const renderCard = (entry, index) => (
    <div
      key={index}
      className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border dark:border-gray-700 hover:shadow-md transition"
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
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">{entry.file_name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Department: <span className="font-medium">{entry.document_type}</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Checked by: <span className="font-medium">{entry.checked_by}</span>
              </p>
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
                Score: {entry.score ?? 'N/A'}{entry.score != null ? '%' : ''}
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
