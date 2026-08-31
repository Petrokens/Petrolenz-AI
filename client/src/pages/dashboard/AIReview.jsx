import { useEffect, useMemo, useState } from 'react';
import {
  fetchProcessHistory,
  fetchProcessReport,
  printProcessReportPdf,
} from '@/services/processReportService';
import QaQcReportViewModal from '@/components/Common/QaQcReportViewModal';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

function truncateText(text, maxLen) {
  const value = String(text || '').trim();
  if (!value || value.length <= maxLen) return value;
  return `${value.slice(0, Math.max(1, maxLen - 1))}…`;
}

/** Short label for table cells; full list in tooltip when truncated or multi-file. */
function formatCheckedFileLabel(fileName) {
  const raw = String(fileName || '').trim();
  if (!raw || raw === '-') return { display: '', title: '' };

  const parts = raw.split(/\s*;\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length > 1) {
    const display = `${truncateText(parts[0], 36)} (+${parts.length - 1} more)`;
    return { display, title: parts.join('\n') };
  }

  const display = truncateText(raw, 52);
  return { display, title: raw.length > display.length ? raw : '' };
}

export default function AIReview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({ total: 0, departmentsCovered: 0, reviewedToday: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);
  const [previewCheckedBy, setPreviewCheckedBy] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProcessHistory({
          page,
          limit: pageSize,
          department: departmentFilter,
        });
        setHistory(data.history);
        setPagination(data.pagination);
        setStats(data.stats);
        setDepartments(data.departments);
      } catch (err) {
        setError(err?.response?.data?.error || err?.message || 'Failed to load AI QC inbox.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [page, pageSize, departmentFilter]);

  const rowOffset = (page - 1) * pageSize;

  const pageRangeLabel = useMemo(() => {
    if (!pagination.total) return '0 of 0';
    const start = rowOffset + 1;
    const end = Math.min(rowOffset + history.length, pagination.total);
    return `${start}–${end} of ${pagination.total}`;
  }, [history.length, pagination.total, rowOffset]);

  const handleView = async (row) => {
    try {
      setPreviewLoading(true);
      setPreviewOpen(true);
      setPreviewCheckedBy(row.checked_by || '');
      const report = await fetchProcessReport(row.id);
      setPreviewReport(report);
    } catch (err) {
      setPreviewReport(null);
      setError(err?.response?.data?.error || err?.message || 'Failed to load report preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewReport(null);
    setPreviewCheckedBy('');
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const handlePrintRow = async (id) => {
    try {
      await printProcessReportPdf(id);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Failed to open print dialog.');
    }
  };

  return (
    <div className="min-w-0 space-y-5 p-4 text-gray-800 dark:text-gray-100 md:p-6">
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-5 shadow-sm dark:border-blue-900/40 dark:from-[#121d46] dark:to-[#1d2155]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-blue-900 dark:text-blue-200">AI Review Inbox</h1>
            <p className="mt-1 text-sm text-blue-700/90 dark:text-blue-300/80">
              Review generated QA/QC reports, inspect markdown output, and print final PDFs.
            </p>
          </div>
          <div className="rounded-lg bg-white/70 px-3 py-2 text-xs text-blue-800 shadow-sm dark:bg-black/20 dark:text-blue-200">
            Last synced: {new Date().toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total Reports</p>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Departments Covered</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.departmentsCovered}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Reviewed Today</p>
          <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.reviewedToday}</p>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="min-w-0 rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Checked Files</h2>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 dark:text-gray-300">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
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
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-sm">
            <colgroup>
              <col className="w-12" />
              <col className="w-[11.5rem]" />
              <col />
              <col className="w-[6.5rem]" />
              <col className="w-[8.75rem]" />
              <col className="w-[9.25rem]" />
            </colgroup>
            <thead className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">S.No</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Department</th>
                <th className="px-4 py-3 text-left font-semibold">Checked File</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Checked By</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Checked At</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Actions</th>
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
              ) : history.length ? (
                history.map((row, index) => {
                  const checkedFile = formatCheckedFileLabel(row.file_name);
                  return (
                    <tr key={row.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/40">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-700 dark:text-gray-300">
                        {rowOffset + index + 1}
                      </td>
                      <td className="max-w-0 px-4 py-3">
                        <span
                          className="inline-block max-w-full truncate rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                          title={row.document_type || undefined}
                        >
                          {row.document_type || ''}
                        </span>
                      </td>
                      <td className="max-w-0 px-4 py-3">
                        <span
                          className="block truncate font-medium text-gray-900 dark:text-gray-100"
                          title={checkedFile.title || row.file_name || undefined}
                        >
                          {checkedFile.display}
                        </span>
                      </td>
                      <td className="max-w-0 truncate whitespace-nowrap px-4 py-3" title={row.checked_by || undefined}>
                        {row.checked_by || ''}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs sm:text-sm">{formatDateTime(row.created_at)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleView(row)}
                            className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 transition-colors"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintRow(row.id)}
                            className="rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                          >
                            Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing <span className="font-medium text-gray-800 dark:text-gray-200">{pageRangeLabel}</span> reports
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              Rows
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                disabled={loading}
                className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={loading || page <= 1}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              Previous
            </button>
            <span className="min-w-[5.5rem] text-center text-sm text-gray-700 dark:text-gray-300">
              Page {page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={loading || page >= pagination.totalPages}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <QaQcReportViewModal
        open={previewOpen}
        report={previewReport}
        loading={previewLoading}
        checkedBy={previewCheckedBy}
        onClose={closePreview}
        onPrint={handlePrintRow}
      />
    </div>
  );
}
