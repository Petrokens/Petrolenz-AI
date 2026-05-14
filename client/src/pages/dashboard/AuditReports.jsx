import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarRange,
  CheckCircle2,
  Download,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Filter,
  History,
  Loader2,
  RefreshCw,
  Search,
  Shield,
} from 'lucide-react';
import { listAuditReports } from '@/services/auditReportsService';
import { MAIN_AUDIT_LOG } from '@/lib/dashboardPaths';

const REPORT_TYPES = [
  { value: '', label: 'All types' },
  { value: 'security', label: 'Security summary' },
  { value: 'user_activity', label: 'User activity' },
  { value: 'access_control', label: 'Access & roles' },
  { value: 'compliance', label: 'Compliance pack' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'ready', label: 'Ready' },
  { value: 'generating', label: 'Generating' },
  { value: 'failed', label: 'Failed' },
];

function formatWhen(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function typeLabel(value) {
  const row = REPORT_TYPES.find((t) => t.value === value);
  return row?.label ?? value;
}

function statusBadge(status) {
  if (status === 'ready') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900 ring-1 ring-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-900/50">
        <CheckCircle2 className="h-3 w-3" aria-hidden />
        Ready
      </span>
    );
  }
  if (status === 'generating') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 ring-1 ring-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900/50">
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
        Generating
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-900 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900/50">
        <AlertCircle className="h-3 w-3" aria-hidden />
        Failed
      </span>
    );
  }
  return <span className="text-xs text-gray-500">{status}</span>;
}

function formatIcon(fmt) {
  return fmt === 'CSV' ? FileSpreadsheet : FileText;
}

export default function AuditReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [generateType, setGenerateType] = useState('security');
  const [generateFormat, setGenerateFormat] = useState('PDF');
  const [generateLabel, setGenerateLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { reports: list } = await listAuditReports();
      setReports(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || 'Could not load reports.');
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const ready = reports.filter((r) => r.status === 'ready').length;
    const failed = reports.filter((r) => r.status === 'failed').length;
    const generating = reports.filter((r) => r.status === 'generating').length;
    const lastReady = reports
      .filter((r) => r.status === 'ready' && r.createdAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    return { total: reports.length, ready, failed, generating, lastReady };
  }, [reports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter && r.type !== typeFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${r.name} ${r.periodLabel} ${r.createdBy}`.toLowerCase();
      return hay.includes(q);
    });
  }, [reports, query, typeFilter, statusFilter]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const label =
      generateLabel.trim() ||
      `${typeLabel(generateType)} — ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    const id = `rpt-local-${Date.now()}`;
    const newRow = {
      id,
      name: label,
      type: generateType,
      periodLabel: 'On demand',
      format: generateFormat,
      status: 'generating',
      createdBy: 'You',
      createdAt: new Date().toISOString(),
      sizeLabel: '—',
    };
    setSubmitting(true);
    setReports((prev) => [newRow, ...prev]);
    window.setTimeout(() => {
      setReports((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'ready',
                sizeLabel: generateFormat === 'CSV' ? '~120 KB' : '~800 KB',
              }
            : r
        )
      );
      setSubmitting(false);
    }, 1800);
  };

  const handleDownload = (row) => {
    if (row.status !== 'ready') return;
    // Placeholder until files are served from the API
    const blob = new Blob(
      [`Petrolenz — ${row.name}\nType: ${typeLabel(row.type)}\nPeriod: ${row.periodLabel}\nFormat: ${row.format}\n\n(This is a placeholder export. Wire your audit store to return real files.)`],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${row.id}-audit-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <header className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5874aa] dark:text-blue-200/80">
            Compliance & security
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#0B4D99] dark:text-blue-300">Audit reports</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-300">
            Browse generated exports, filter by type, and queue new summaries for security, access control, and
            compliance. Live session detail stays on{' '}
            <Link
              to={MAIN_AUDIT_LOG}
              className="font-medium text-[#0B4D99] underline decoration-[#bfd4fb] underline-offset-2 hover:text-[#093d80] dark:text-blue-300 dark:hover:text-blue-200"
            >
              Audit log
            </Link>
            .
          </p>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B4D99] bg-[#0B4D99] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#093d80] disabled:opacity-60 dark:border-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
            Refresh
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-100 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/25 dark:text-amber-100">
        <span className="font-medium">Demo data:</span> the table below uses sample rows from{' '}
        <code className="rounded bg-white/60 px-1 py-0.5 text-xs dark:bg-black/20">auditReportsService</code>. Swap{' '}
        <code className="rounded bg-white/60 px-1 py-0.5 text-xs dark:bg-black/20">listAuditReports</code> for your API
        when exports are stored server-side.
      </div>

      {/* Summary */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">In catalog</p>
          <div className="mt-2 flex items-baseline gap-2">
            <FileSearch className="h-5 w-5 text-[#0B4D99] dark:text-blue-300" aria-hidden />
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.total}</span>
            <span className="text-sm text-gray-500">reports</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Ready to export</p>
          <div className="mt-2 flex items-baseline gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.ready}</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">In progress</p>
          <div className="mt-2 flex items-baseline gap-2">
            <Loader2 className={`h-5 w-5 text-amber-600 dark:text-amber-400 ${stats.generating ? 'animate-spin' : ''}`} aria-hidden />
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.generating}</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Last completed</p>
          <p className="mt-2 truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {stats.lastReady ? stats.lastReady.name : '—'}
          </p>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {stats.lastReady ? formatWhen(stats.lastReady.createdAt) : 'No ready reports yet'}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(260px,320px)]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-[#DCEBFF] bg-[#FAFBFF] p-4 dark:border-[#2a2b4f] dark:bg-[#16172a] sm:flex-row sm:flex-wrap sm:items-end">
            <label className="min-w-[12rem] flex-1">
              <span className="mb-1 flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                <Search className="h-3.5 w-3.5" aria-hidden />
                Search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, period, author…"
                className="w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-[#0B4D99] focus:outline-none focus:ring-2 focus:ring-[#0B4D99]/20 dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-gray-100"
              />
            </label>
            <label className="min-w-[10rem]">
              <span className="mb-1 flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                <Filter className="h-3.5 w-3.5" aria-hidden />
                Type
              </span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm text-[#0B4D99] shadow-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200"
              >
                {REPORT_TYPES.map((t) => (
                  <option key={t.value || 'all'} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-[9rem]">
              <span className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm text-[#0B4D99] shadow-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value || 'all-s'} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
              {error}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-xl border border-[#DCEBFF] bg-white shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a]">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E8F0FF] dark:divide-gray-700">
                <thead className="bg-[#F7FAFF] dark:bg-[#1a1c2e]">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Report
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Period
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Format
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Created
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8F0FF] dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                          Loading reports…
                        </span>
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                        No reports match your filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => {
                      const FIcon = formatIcon(row.format);
                      return (
                        <tr key={row.id} className="hover:bg-[#f8fbff]/80 dark:hover:bg-[#1d1f32]/80">
                          <td className="px-4 py-3">
                            <div className="flex items-start gap-2">
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1FF] text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
                                <FIcon className="h-4 w-4" aria-hidden />
                              </span>
                              <div className="min-w-0">
                                <p className="font-medium text-gray-900 dark:text-gray-100">{row.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {row.createdBy} · {row.sizeLabel}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{typeLabel(row.type)}</td>
                          <td className="max-w-[10rem] truncate px-4 py-3 text-sm text-gray-600 dark:text-gray-400" title={row.periodLabel}>
                            {row.periodLabel}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-gray-200">{row.format}</td>
                          <td className="px-4 py-3">{statusBadge(row.status)}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {formatWhen(row.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDownload(row)}
                              disabled={row.status !== 'ready'}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#bfd4fb] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B4D99] shadow-sm transition hover:bg-[#f0f6ff] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200 dark:hover:bg-[#252740]"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden />
                              Download
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#DCEBFF] bg-gradient-to-b from-white to-[#f8fbff] p-5 shadow-sm dark:border-[#2a2b4f] dark:from-[#15162a] dark:to-[#1a1c2e]">
            <div className="flex items-center gap-2 text-[#0B4D99] dark:text-blue-300">
              <CalendarRange className="h-5 w-5" aria-hidden />
              <h2 className="text-sm font-semibold">Generate report</h2>
            </div>
            <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
              Queues a new export in this UI (simulated). Connect the submit handler to your job API when ready.
            </p>
            <form onSubmit={handleGenerate} className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Title (optional)</span>
                <input
                  type="text"
                  value={generateLabel}
                  onChange={(e) => setGenerateLabel(e.target.value)}
                  placeholder="e.g. May access review"
                  className="mt-1 w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-gray-100"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Report type</span>
                <select
                  value={generateType}
                  onChange={(e) => setGenerateType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm text-[#0B4D99] dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200"
                >
                  {REPORT_TYPES.filter((t) => t.value).map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Format</span>
                <select
                  value={generateFormat}
                  onChange={(e) => setGenerateFormat(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-gray-100"
                >
                  <option value="PDF">PDF</option>
                  <option value="CSV">CSV</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B4D99] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#093d80] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Queuing…
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" aria-hidden />
                    Generate
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-[#DCEBFF] bg-white p-4 text-sm text-gray-600 shadow-sm dark:border-[#2a2b4f] dark:bg-[#15162a] dark:text-gray-300">
            <div className="flex items-center gap-2 font-medium text-[#0B4D99] dark:text-blue-300">
              <History className="h-4 w-4" aria-hidden />
              Related
            </div>
            <ul className="mt-3 list-inside list-disc space-y-1 text-xs">
              <li>
                <Link to={MAIN_AUDIT_LOG} className="text-[#0B4D99] underline dark:text-blue-300">
                  Audit log — active sessions
                </Link>
              </li>
              <li>Retention and signed URLs should be enforced server-side.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
