import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  GitBranch,
  Layers,
  Link2,
  Loader2,
  ScanSearch,
  Upload,
} from 'lucide-react';
import { CROSS_DOC_REQUIRED_DOCUMENTS } from '@/config/crossDocRequiredDocuments';
import { CROSS_DOC_UPLOAD } from '@/lib/dashboardPaths';

const WORKFLOW_STEPS = [
  { key: 'upload', label: 'Package upload', Icon: Upload },
  { key: 'extract', label: 'Entity extract', Icon: Layers },
  { key: 'graph', label: 'Link graph', Icon: Link2 },
  { key: 'validate', label: 'Consistency', Icon: ScanSearch },
  { key: 'issues', label: 'Issue rank', Icon: AlertTriangle },
  { key: 'report', label: 'Report', Icon: FileText },
];

const NAV_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'documents', label: 'Disciplines' },
  { id: 'graph', label: 'Graph' },
  { id: 'issues', label: 'Issues' },
  { id: 'revisions', label: 'Revisions' },
  { id: 'actions', label: 'Actions' },
  { id: 'activity', label: 'Activity' },
];

export function DashboardSubNav({ hasData }) {
  if (!hasData) return null;
  return (
    <nav
      className="flex gap-1 overflow-x-auto rounded-xl border border-[#e5eaf2] bg-[#f8fafc] p-1 dark:border-zinc-800 dark:bg-zinc-900/50"
      aria-label="Dashboard sections"
    >
      {NAV_SECTIONS.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#5a6b7d] transition hover:bg-white hover:text-[#1a47b8] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-300"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

function parseCoordinationScore(executive) {
  if (!executive || typeof executive !== 'object') return null;
  const raw =
    executive['overall coordination score (0–100%)'] ||
    executive['overall coordination score'] ||
    executive['coordination score'] ||
    '';
  const m = String(raw).match(/(\d{1,3})/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : null;
}

export function ExecutiveHero({ executive, scanStatus, kpis }) {
  const score = parseCoordinationScore(executive);
  const verdict =
    executive?.['verdict (acceptable / needs idc / high rework risk)'] ||
    executive?.verdict ||
    scanStatus?.label ||
    '—';

  const scoreTone =
    score == null
      ? 'text-[#7a8794]'
      : score >= 80
        ? 'text-emerald-600'
        : score >= 60
          ? 'text-amber-600'
          : 'text-red-600';

  return (
    <section
      id="overview"
      className="overflow-hidden rounded-2xl border border-[#dbe4f0] bg-gradient-to-br from-[#f0f5ff] via-white to-[#eef6ff] shadow-sm dark:border-zinc-800 dark:from-indigo-950/30 dark:via-zinc-950 dark:to-zinc-950"
    >
      <div className="grid gap-4 p-5 sm:grid-cols-12 sm:p-6">
        <div className="sm:col-span-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a8794] dark:text-zinc-500">
            Coordination score
          </p>
          <div className="mt-2 flex items-end gap-2">
            <span className={`text-4xl font-black tabular-nums ${scoreTone}`}>{score != null ? score : '—'}</span>
            {score != null ? <span className="pb-1 text-lg font-semibold text-[#7a8794]">%</span> : null}
          </div>
          {score != null ? (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e5eaf2] dark:bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all ${
                  score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
          ) : null}
        </div>
        <div className="sm:col-span-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a8794] dark:text-zinc-500">Verdict</p>
          <p className="mt-2 text-lg font-bold capitalize text-[#0c2340] dark:text-zinc-50">{verdict}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: 'Critical', value: kpis?.criticalCount, tone: 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300' },
              { label: 'Major', value: kpis?.majorCount, tone: 'bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300' },
              { label: 'Minor', value: kpis?.minorCount, tone: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
            ].map((item) => (
              <span key={item.label} className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${item.tone}`}>
                {item.label}: {item.value ?? 0}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2 sm:col-span-3">
          <Link
            to={CROSS_DOC_UPLOAD}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a47b8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#153a9e]"
          >
            <Upload className="h-4 w-4" aria-hidden />
            New scan
          </Link>
          <a
            href="#issues"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dbe4f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1a47b8] hover:bg-[#f0f5ff] dark:border-zinc-700 dark:bg-zinc-900 dark:text-blue-300"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden />
            View issues
          </a>
        </div>
      </div>
    </section>
  );
}

export function SeverityBars({ kpis }) {
  const total = (kpis?.criticalCount || 0) + (kpis?.majorCount || 0) + (kpis?.minorCount || 0) || 1;
  const rows = [
    { label: 'Critical', count: kpis?.criticalCount || 0, color: 'bg-red-500' },
    { label: 'Major', count: kpis?.majorCount || 0, color: 'bg-orange-500' },
    { label: 'Minor', count: kpis?.minorCount || 0, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex justify-between text-[11px] font-semibold">
            <span className="text-[#0c2340] dark:text-zinc-200">{row.label}</span>
            <span className="tabular-nums text-[#7a8794] dark:text-zinc-500">{row.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#e5eaf2] dark:bg-zinc-800">
            <div className={`h-full rounded-full ${row.color}`} style={{ width: `${(row.count / total) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WorkflowPipeline({ activeStep = 5 }) {
  return (
    <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {WORKFLOW_STEPS.map((step, i) => {
        const done = i < activeStep;
        const active = i === activeStep;
        const { Icon } = step;
        return (
          <li
            key={step.key}
            className={`flex flex-col items-center rounded-xl border px-2 py-3 text-center ${
              done
                ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30'
                : active
                  ? 'border-[#1a47b8] bg-[#f0f5ff] ring-2 ring-[#1a47b8]/20 dark:border-blue-600 dark:bg-blue-950/30'
                  : 'border-[#eef2f7] bg-white dark:border-zinc-800 dark:bg-zinc-900/40'
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                done ? 'bg-emerald-600 text-white' : active ? 'bg-[#1a47b8] text-white' : 'bg-[#e5eaf2] text-[#7a8794] dark:bg-zinc-800'
              }`}
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
            </span>
            <p className="mt-2 text-[9px] font-bold uppercase leading-tight text-[#0c2340] dark:text-zinc-200">{step.label}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function DocumentPackageGrid({ disciplines }) {
  const covered = useMemo(() => {
    const set = new Set((disciplines || []).filter((d) => d.docs > 0).map((d) => d.name.toLowerCase()));
    return set;
  }, [disciplines]);

  const hints = {
    'p&id': 'piping',
    'line list': 'piping',
    isometrics: 'piping',
    'instrument index': 'instrumentation',
    'plot plan / layout': 'civil',
  };

  return (
    <div className="flex flex-wrap gap-2">
      {CROSS_DOC_REQUIRED_DOCUMENTS.map((doc) => {
        const key = doc.toLowerCase();
        const hint = hints[key];
        const active = hint && [...covered].some((c) => c.includes(hint));
        return (
          <span
            key={doc}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
              active
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-[#eef2f7] bg-[#f8fafc] text-[#7a8794] dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-500'
            }`}
          >
            {active ? <CheckCircle2 className="h-3 w-3" /> : <span className="h-3 w-3 rounded-full border border-current opacity-40" />}
            {doc}
          </span>
        );
      })}
    </div>
  );
}

export function ActionItemsTable({ items }) {
  if (!items?.length) {
    return <p className="py-6 text-center text-sm text-[#7a8794] dark:text-zinc-500">No action items parsed from latest report.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[11px]">
        <thead>
          <tr className="border-b border-[#e5eaf2] text-[10px] font-bold uppercase tracking-wide text-[#7a8794] dark:border-zinc-800">
            <th className="pb-2 pr-3">ID</th>
            <th className="pb-2 pr-3">Priority</th>
            <th className="pb-2 pr-3">Discipline</th>
            <th className="pb-2">Finding / action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row, i) => (
            <tr key={row.id || i} className="border-b border-[#eef2f7] last:border-0 dark:border-zinc-800/80">
              <td className="py-2.5 pr-3 font-semibold text-[#1a47b8] dark:text-blue-300">{row.id}</td>
              <td className="py-2.5 pr-3">
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800 dark:bg-violet-950/50 dark:text-violet-300">
                  {row.priority || '—'}
                </span>
              </td>
              <td className="py-2.5 pr-3 text-[#0c2340] dark:text-zinc-200">{row.discipline || '—'}</td>
              <td className="py-2.5 text-[#5a6b7d] dark:text-zinc-400">{row.summary || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CrossDisciplineHeatmap({ consistencyChecks }) {
  const checks = consistencyChecks?.length ? consistencyChecks : [];
  const max = Math.max(...checks.map((c) => c.issues), 1);

  if (!checks.length) {
    return <p className="text-sm text-[#7a8794] dark:text-zinc-500">No consistency categories in report.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {checks.map((check) => {
        const intensity = check.issues / max;
        const bg =
          intensity > 0.66
            ? 'bg-red-500/90 text-white'
            : intensity > 0.33
              ? 'bg-orange-400/90 text-white'
              : intensity > 0
                ? 'bg-amber-300/90 text-amber-950'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
        return (
          <div key={check.label} className={`rounded-xl px-3 py-3 ${bg}`}>
            <p className="text-[10px] font-bold leading-tight">{check.label}</p>
            <p className="mt-1 text-xl font-black tabular-nums">{check.issues}</p>
          </div>
        );
      })}
    </div>
  );
}

export function EmptyStateRich() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-dashed border-[#c7d7f5] bg-gradient-to-br from-[#f0f5ff] to-white py-14 text-center dark:border-indigo-900 dark:from-indigo-950/20 dark:to-zinc-950">
        <GitBranch className="mx-auto mb-4 h-12 w-12 text-[#1a47b8] dark:text-blue-400" aria-hidden />
        <h2 className="text-lg font-bold text-[#0c2340] dark:text-zinc-100">Start cross-document coordination</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#5a6b7d] dark:text-zinc-400">
          Upload interconnected EPC documents. The engine extracts tags, builds links, and flags mismatches across
          disciplines.
        </p>
        <Link
          to={CROSS_DOC_UPLOAD}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1a47b8] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#153a9e]"
        >
          <Upload className="h-4 w-4" aria-hidden />
          Upload &amp; run scan
        </Link>
      </section>
      <section className="rounded-2xl border border-[#e5eaf2] bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-sm font-bold text-[#0c2340] dark:text-zinc-100">Supported document types</h3>
        <p className="mt-1 text-xs text-[#7a8794] dark:text-zinc-500">Minimum two files recommended for coordination.</p>
        <div className="mt-4">
          <DocumentPackageGrid disciplines={[]} />
        </div>
      </section>
      <section className="rounded-2xl border border-[#e5eaf2] bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="mb-4 text-sm font-bold text-[#0c2340] dark:text-zinc-100">Scan pipeline</h3>
        <WorkflowPipeline activeStep={0} />
      </section>
    </div>
  );
}

export function QuickStatsRow({ totalReports, disciplinesCount, issuesCount }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[
        { label: 'Stored scans', value: totalReports },
        { label: 'Disciplines', value: disciplinesCount },
        { label: 'Open issues', value: issuesCount },
        { label: 'Workspace', value: 'Active', isText: true },
      ].map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-[#eef2f7] bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7a8794] dark:text-zinc-500">{item.label}</p>
          <p className="mt-1 text-lg font-bold text-[#0c2340] dark:text-zinc-50">{item.isText ? item.value : item.value ?? 0}</p>
        </div>
      ))}
    </div>
  );
}

export function ReportTimeline({ reports, selectedId, onSelect }) {
  if (!reports?.length) return null;
  return (
    <ul className="max-h-48 space-y-2 overflow-y-auto">
      {reports.slice(0, 8).map((r) => {
        const active = r.id === selectedId;
        return (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onSelect(r.id)}
              className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                active
                  ? 'border-[#1a47b8] bg-[#f0f5ff] dark:border-blue-600 dark:bg-blue-950/40'
                  : 'border-[#eef2f7] hover:border-[#c7d7f5] dark:border-zinc-800 dark:hover:border-zinc-600'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0 text-[#1a47b8] dark:text-blue-400" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-[#0c2340] dark:text-zinc-100">
                  {r.report_title || r.file_name || 'Report'}
                </span>
                <span className="block text-[10px] text-[#7a8794] dark:text-zinc-500">
                  {r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}
                </span>
              </span>
              {active ? <ArrowUpRight className="h-3.5 w-3.5 shrink-0" /> : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function LoadingDashboard() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-[#1a47b8] dark:text-blue-400" aria-hidden />
      <p className="text-sm font-medium text-[#5a6b7d] dark:text-zinc-400">Loading coordination dashboard…</p>
      <div className="grid w-full max-w-lg grid-cols-3 gap-2 px-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-[#e5eaf2] dark:bg-zinc-800" />
        ))}
      </div>
    </div>
  );
}
