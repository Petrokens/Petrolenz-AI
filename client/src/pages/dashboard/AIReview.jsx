import { useEffect, useMemo, useState } from 'react';
import { fetchProcessHistory, fetchProcessReport, getProcessReportDownloadUrl } from '@/services/processReportService';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';

export default function AIReview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProcessHistory();
        setHistory(data);
      } catch (err) {
        setError(err?.response?.data?.error || err?.message || 'Failed to load AI QC inbox.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const departments = useMemo(() => {
    const unique = [...new Set(history.map((item) => item.document_type).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [history]);

  const filteredRows = useMemo(() => {
    if (departmentFilter === 'all') return history;
    return history.filter((item) => item.document_type === departmentFilter);
  }, [history, departmentFilter]);

  const handleView = async (id) => {
    try {
      setPreviewLoading(true);
      setPreviewOpen(true);
      const report = await fetchProcessReport(id);
      setPreviewReport(report);
    } catch (err) {
      setPreviewReport(null);
      setError(err?.response?.data?.error || err?.message || 'Failed to load report preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-blue-800 dark:text-blue-400">AI QC Inbox</h1>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-300">Department</label>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-md border dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Department</th>
                <th className="text-left px-4 py-3 font-semibold">Checked File</th>
                <th className="text-left px-4 py-3 font-semibold">Checked By</th>
                <th className="text-left px-4 py-3 font-semibold">Checked At</th>
                <th className="text-left px-4 py-3 font-semibold">Score</th>
                <th className="text-left px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={`skeleton-${idx}`} className="border-t dark:border-gray-700">
                    {Array.from({ length: 6 }).map((__, cIdx) => (
                      <td key={`sk-${idx}-${cIdx}`} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filteredRows.length ? (
                filteredRows.map((row) => (
                  <tr key={row.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-4 py-3">{row.document_type || '-'}</td>
                    <td className="px-4 py-3">{row.file_name || '-'}</td>
                    <td className="px-4 py-3">{row.checked_by || '-'}</td>
                    <td className="px-4 py-3">{formatDateTime(row.created_at)}</td>
                    <td className="px-4 py-3">{row.score != null ? `${row.score}%` : 'N/A'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleView(row.id)}
                          className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
                        >
                          View
                        </button>
                        <a
                          href={getProcessReportDownloadUrl(row.id)}
                          className="rounded-md border border-gray-300 dark:border-gray-600 px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Download
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No checked files found for the selected department.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {previewOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close preview"
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setPreviewOpen(false);
              setPreviewReport(null);
            }}
          />
          <div className="relative w-full max-w-4xl bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-700 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Report Preview</h2>
              <button
                type="button"
                onClick={() => {
                  setPreviewOpen(false);
                  setPreviewReport(null);
                }}
                className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-auto">
              {previewLoading ? (
                <div className="text-sm text-gray-500 dark:text-gray-400">Loading preview...</div>
              ) : previewReport ? (
                <div className="bg-gray-50 dark:bg-gray-950 border dark:border-gray-700 rounded-lg p-4">
                  <ReportMarkdownView markdown={previewReport.report_markdown} />
                </div>
              ) : (
                <div className="text-sm text-gray-500 dark:text-gray-400">Preview unavailable.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
