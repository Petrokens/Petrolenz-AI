import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  GitCompareArrows,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Cog,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  HardHat,
  Layers,
  Link2,
  RefreshCw,
  ScanSearch,
  Search,
  Upload,
  Wind,
  XCircle,
  Zap,
} from 'lucide-react';
import { CROSS_DOC_REPORTS, CROSS_DOC_UPLOAD } from '@/lib/dashboardPaths';
import { useCrossDocDashboard } from '@/hooks/useCrossDocDashboard';
import { printProcessReportPdf } from '@/services/processReportService';
import {
  ActionItemsTable,
  CrossDisciplineHeatmap,
  DashboardSubNav,
  DocumentPackageGrid,
  EmptyStateRich,
  ExecutiveHero,
  LoadingDashboard,
  QuickStatsRow,
  ReportTimeline,
  SeverityBars,
  WorkflowPipeline,
} from '@/components/Dashboard/CrossDocDashboardWidgets';

const DISCIPLINE_META = {
  Process: { Icon: FlaskConical, tone: 'text-orange-600 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-300' },
  Piping: { Icon: GitBranch, tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300' },
  Mechanical: { Icon: Cog, tone: 'text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300' },
  Structural: { Icon: Building2, tone: 'text-stone-700 bg-stone-100 dark:bg-zinc-800 dark:text-zinc-300' },
  Electrical: { Icon: Zap, tone: 'text-yellow-700 bg-yellow-50 dark:bg-yellow-950/40 dark:text-yellow-300' },
  Instrumentation: { Icon: Gauge, tone: 'text-teal-700 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300' },
  Civil: { Icon: HardHat, tone: 'text-amber-800 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300' },
  HVAC: { Icon: Wind, tone: 'text-sky-700 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-300' },
  'Project Control': { Icon: ClipboardList, tone: 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300' },
  General: { Icon: FileText, tone: 'text-stone-600 bg-stone-100 dark:bg-zinc-800 dark:text-zinc-300' },
};

const SEVERITY_TABS = ['All Issues', 'Critical', 'Major', 'Minor', 'Info'];

function formatWhen(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function formatNum(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return n.toLocaleString();
}

function severityClass(severity) {
  if (severity === 'Critical') return 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300';
  if (severity === 'Major') return 'bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300';
  if (severity === 'Minor') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';
  return 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300';
}

function Card({ children, className = '', id }) {
  return (
    <section
      id={id}
      className={`overflow-hidden rounded-2xl border border-[#e5eaf2] bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

function CardTitle({ children, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="text-sm font-bold text-[#0c2340] dark:text-zinc-50">{children}</h2>
      {action}
    </div>
  );
}

function DonutChart({ segments, total }) {
  const gradient = useMemo(() => {
    if (!segments?.length) return '#e5eaf2';
    let cursor = 0;
    const stops = segments.map((s) => {
      const start = cursor;
      cursor += s.pct || 0;
      return `${s.color} ${start}% ${cursor}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }, [segments]);

  if (!segments?.length) {
    return <p className="py-8 text-center text-sm text-[#7a8794] dark:text-zinc-500">No issues parsed from the latest scan yet.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <div className="h-full w-full rounded-full" style={{ background: gradient }} aria-hidden />
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white dark:bg-zinc-950">
          <span className="text-2xl font-bold tabular-nums text-[#0c2340] dark:text-zinc-50">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7a8794] dark:text-zinc-500">Total Issues</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
              <span className="truncate font-medium text-[#0c2340] dark:text-zinc-200">{s.label}</span>
            </span>
            <span className="shrink-0 tabular-nums text-[#7a8794] dark:text-zinc-500">
              {s.count} · {s.pct}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KnowledgeGraphViz({ center, nodes }) {
  const graphNodes = useMemo(() => {
    const positions = [
      { x: 18, y: 28 },
      { x: 82, y: 22 },
      { x: 85, y: 55 },
      { x: 72, y: 82 },
      { x: 28, y: 78 },
      { x: 12, y: 52 },
    ];
    const centerLabel = center || 'Entity';
    const outer = (nodes || []).slice(0, 6).map((n, i) => ({
      id: `n-${i}`,
      label: n.label || n,
      ...positions[i % positions.length],
    }));
    return [{ id: 'center', label: centerLabel, x: 50, y: 50, primary: true }, ...outer];
  }, [center, nodes]);

  if (!center) {
    return <p className="py-10 text-center text-sm text-[#7a8794] dark:text-zinc-500">Run a scan to build the knowledge graph.</p>;
  }

  const hub = graphNodes[0];
  return (
    <div className="relative mx-auto aspect-[4/3] max-h-52 w-full max-w-sm">
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        {graphNodes.filter((n) => !n.primary).map((node) => (
          <line key={`line-${node.id}`} x1={hub.x} y1={hub.y} x2={node.x} y2={node.y} stroke="#93b4f5" strokeWidth="0.6" />
        ))}
      </svg>
      {graphNodes.map((node) => (
        <div
          key={node.id}
          className={`absolute max-w-[5rem] -translate-x-1/2 -translate-y-1/2 truncate rounded-xl border px-2 py-1 text-[10px] font-semibold shadow-sm ${
            node.primary
              ? 'border-[#1a47b8] bg-[#1a47b8] text-white'
              : 'border-[#dbe4f0] bg-white text-[#1a47b8] dark:border-zinc-600 dark:bg-zinc-900 dark:text-blue-200'
          }`}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          title={node.label}
        >
          {node.label}
        </div>
      ))}
    </div>
  );
}

function RevisionStatusIcon({ status }) {
  if (status === 'updated') return <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Updated" />;
  if (status === 'not-updated') return <XCircle className="h-4 w-4 text-red-500" aria-label="Not updated" />;
  return <CircleAlert className="h-4 w-4 text-amber-500" aria-label="Partially updated" />;
}

/** Cross-Document Intelligence analytics dashboard — data from stored scan reports. */
export default function CrossDocAnalyticsDashboard() {
  const [reportId, setReportId] = useState('');
  const { data, loading, error, reload } = useCrossDocDashboard(reportId || undefined);
  const [issueTab, setIssueTab] = useState('All Issues');
  const [issueSearch, setIssueSearch] = useState('');

  useEffect(() => {
    if (!reportId && data.latestReportId) {
      setReportId(data.latestReportId);
    }
  }, [data.latestReportId, reportId]);

  const kpis = data.kpis || {};
  const kpiCards = useMemo(
    () => [
      {
        key: 'docs',
        label: 'Documents Uploaded',
        value: formatNum(kpis.documentsUploaded),
        sub: `Across ${kpis.disciplineCount || 0} discipline${kpis.disciplineCount === 1 ? '' : 's'}`,
        Icon: Upload,
        tone: 'text-[#1a47b8] bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300',
      },
      {
        key: 'entities',
        label: 'Entities Extracted',
        value: formatNum(kpis.entitiesExtracted),
        sub: 'Tags, Lines, Equip, Inst',
        Icon: Layers,
        tone: 'text-violet-700 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-300',
      },
      {
        key: 'rels',
        label: 'Relationships Built',
        value: formatNum(kpis.relationshipsBuilt),
        sub: 'Cross-Document Links',
        Icon: Link2,
        tone: 'text-teal-700 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300',
      },
      {
        key: 'checks',
        label: 'Checks Performed',
        value: formatNum(kpis.checksPerformed),
        sub: 'Latest run',
        Icon: ScanSearch,
        tone: 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300',
      },
      {
        key: 'issues',
        label: 'Issues Detected',
        value: formatNum(kpis.issuesDetected),
        sub: 'Require action',
        Icon: AlertTriangle,
        tone: 'text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-300',
        valueClass: 'text-red-600',
      },
      {
        key: 'resolved',
        label: 'Stored Reports',
        value: formatNum(data.totalReports),
        sub: 'Workspace history',
        Icon: CheckCircle2,
        tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300',
        valueClass: 'text-emerald-700',
      },
    ],
    [kpis, data.totalReports],
  );

  const filteredIssues = useMemo(() => {
    let issues = data.topIssues || [];
    if (issueTab !== 'All Issues') issues = issues.filter((i) => i.severity === issueTab);
    const q = issueSearch.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(
      (i) =>
        String(i.id || '').toLowerCase().includes(q) ||
        String(i.type || '').toLowerCase().includes(q) ||
        String(i.desc || '').toLowerCase().includes(q) ||
        String(i.discipline || '').toLowerCase().includes(q) ||
        String(i.docs || '').toLowerCase().includes(q)
    );
  }, [data.topIssues, issueTab, issueSearch]);

  const reportActions = [
    { label: 'Coordination Report', desc: 'Open stored reports', Icon: GitBranch, to: CROSS_DOC_REPORTS },
    { label: 'New scan', desc: 'Upload document package', Icon: Upload, to: CROSS_DOC_UPLOAD },
    { label: 'Print PDF', desc: 'Print selected report', Icon: FileText, onPrint: true },
  ];

  if (loading) {
    return <LoadingDashboard />;
  }

  const reportOptions = data.reports?.length ? data.reports : [];

  return (
    <div className="mx-auto w-full max-w-[min(100%,90rem)] space-y-5 pb-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1a47b8] text-white shadow-sm">
            <GitCompareArrows className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50 sm:text-2xl">
              Cross-Document Intelligence
            </h1>
            {data.hasData && data.reportTitle ? (
              <p className="truncate text-sm text-[#5a6b7d] dark:text-zinc-400">{data.reportTitle}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {reportOptions.length > 1 ? (
            <label className="flex min-w-[12rem] flex-1 items-center gap-2 sm:flex-none">
              <span className="sr-only">Select report</span>
              <select
                value={reportId || data.latestReportId || ''}
                onChange={(e) => setReportId(e.target.value)}
                className="w-full rounded-xl border border-[#dbe4f0] bg-white px-3 py-2 text-xs font-medium text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {reportOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {(r.report_title || r.file_name || 'Report').slice(0, 48)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {data.hasData ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              Scan loaded
            </span>
          ) : null}
          <Link
            to={CROSS_DOC_UPLOAD}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a47b8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#153a9e]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            Upload &amp; scan
          </Link>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dbe4f0] px-3 py-1.5 text-xs font-semibold text-[#1a47b8] hover:bg-[#f0f5ff] dark:border-zinc-700 dark:text-blue-300"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Refresh
          </button>
        </div>
      </header>

      {error ? (
        <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}

      {!data.hasData ? (
        <EmptyStateRich />
      ) : (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
        {kpiCards.map(({ key, label, value, sub, Icon, tone, valueClass }) => (
          <Card key={key} className="!p-4">
            <div className={`mb-3 inline-flex rounded-xl p-2 ${tone}`}>
              <Icon className="h-4 w-4" aria-hidden />
            </div>
            <p className="text-[11px] font-semibold text-[#7a8794] dark:text-zinc-500">{label}</p>
            <p className={`mt-0.5 text-xl font-bold tabular-nums ${valueClass || 'text-[#0c2340] dark:text-zinc-50'}`}>{value}</p>
            <p className="mt-0.5 text-[11px] text-[#5a6b7d] dark:text-zinc-400">{sub}</p>
          </Card>
        ))}

        <div className="rounded-2xl bg-gradient-to-br from-[#1a47b8] to-[#2563eb] p-4 text-white shadow-md sm:col-span-2 lg:col-span-1 xl:col-span-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-blue-100">AI Scan Status</p>
          <p className="mt-2 text-lg font-bold">{data.scanStatus?.label || '-'}</p>
          <p className="mt-1 text-xs text-blue-100">{formatWhen(data.scanStatus?.completedAt)}</p>
          <Link
            to={CROSS_DOC_UPLOAD}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur transition hover:bg-white/25"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Run Scan Again
          </Link>
        </div>
      </div>
      )}

      {data.hasData ? (
        <>
          <DashboardSubNav hasData />
          <ExecutiveHero executive={data.executiveDashboard} scanStatus={data.scanStatus} kpis={kpis} />
          <QuickStatsRow
            totalReports={data.totalReports}
            disciplinesCount={kpis.disciplineCount}
            issuesCount={kpis.issuesDetected}
          />
          <Card>
            <CardTitle>Scan pipeline</CardTitle>
            <WorkflowPipeline activeStep={5} />
          </Card>

          <div className="grid gap-4 xl:grid-cols-12">
            {reportOptions.length > 0 ? (
              <Card className="xl:col-span-3">
                <CardTitle>Scan history</CardTitle>
                <ReportTimeline
                  reports={reportOptions}
                  selectedId={reportId || data.latestReportId}
                  onSelect={setReportId}
                />
              </Card>
            ) : null}
            <Card className={reportOptions.length > 0 ? 'xl:col-span-9' : 'xl:col-span-12'}>
              <CardTitle>Document package coverage</CardTitle>
              <DocumentPackageGrid disciplines={data.disciplines} />
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <Card id="documents" className="xl:col-span-4">
              <CardTitle>Engineering Summary by Discipline</CardTitle>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(data.disciplines || []).length ? (
                  data.disciplines.map(({ name, docs, progressPct }) => {
                    const meta = DISCIPLINE_META[name] || DISCIPLINE_META.General;
                    const { Icon } = meta;
                    return (
                      <div key={name} className="rounded-xl border border-[#eef2f7] p-2.5 dark:border-zinc-800">
                        <span className={`inline-flex rounded-lg p-1.5 ${meta.tone}`}>
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <p className="mt-2 text-[11px] font-bold text-[#0c2340] dark:text-zinc-100">{name}</p>
                        <p className="text-[10px] text-[#7a8794] dark:text-zinc-500">{docs} docs</p>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e5eaf2] dark:bg-zinc-800">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progressPct || 0}%` }} />
                        </div>
                        <p className="mt-1 text-[10px] font-semibold text-emerald-600">{progressPct || 0}%</p>
                      </div>
                    );
                  })
                ) : (
                  <p className="col-span-full text-sm text-[#7a8794] dark:text-zinc-500">No discipline breakdown in latest package.</p>
                )}
              </div>
            </Card>

            <Card id="graph" className="xl:col-span-4">
              <CardTitle>Engineering Knowledge Graph</CardTitle>
              <KnowledgeGraphViz center={data.knowledgeGraph?.center} nodes={data.knowledgeGraph?.nodes} />
            </Card>

            <Card className="xl:col-span-4">
              <CardTitle>AI Scan Summary</CardTitle>
              <ul className="space-y-3 text-xs">
                {(data.scanSummary || []).map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-2 border-b border-[#eef2f7] pb-2 last:border-0 dark:border-zinc-800">
                    <span className="text-[#5a6b7d] dark:text-zinc-400">{row.label}</span>
                    <span className={`font-semibold tabular-nums ${row.highlight ? 'text-red-600' : 'text-[#0c2340] dark:text-zinc-100'}`}>
                      {typeof row.value === 'string' && row.value.includes('T') ? formatWhen(row.value) : row.value}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <Card id="issues" className="xl:col-span-3">
              <CardTitle>Issues by Category</CardTitle>
              <DonutChart segments={data.issueCategories || []} total={kpis.issuesDetected || 0} />
              <div className="mt-4 border-t border-[#eef2f7] pt-4 dark:border-zinc-800">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#7a8794]">Severity split</p>
                <SeverityBars kpis={kpis} />
              </div>
            </Card>

            <Card className="xl:col-span-6">
              <CardTitle action={<Link to={CROSS_DOC_REPORTS} className="text-xs font-semibold text-[#1a47b8]">View All Reports</Link>}>
                Top Issues
              </CardTitle>
              <label className="relative mb-3 block">
                <span className="sr-only">Search issues</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a8794]" aria-hidden />
                <input
                  type="search"
                  value={issueSearch}
                  onChange={(e) => setIssueSearch(e.target.value)}
                  placeholder="Search issues, tags, documents…"
                  className="w-full rounded-xl border border-[#e5eaf2] bg-[#f8fafc] py-2 pl-9 pr-3 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>
              <div className="mb-3 flex flex-wrap gap-1">
                {SEVERITY_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setIssueTab(tab)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      issueTab === tab
                        ? 'bg-[#1a47b8] text-white'
                        : 'bg-[#f0f5ff] text-[#1a47b8] hover:bg-[#dbeafe] dark:bg-zinc-800 dark:text-blue-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto">
                {filteredIssues.length ? (
                  <table className="w-full min-w-[640px] text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-[#e5eaf2] text-[10px] font-bold uppercase tracking-wide text-[#7a8794] dark:border-zinc-800">
                        <th className="pb-2 pr-2">Issue ID</th>
                        <th className="pb-2 pr-2">Type</th>
                        <th className="pb-2 pr-2">Description</th>
                        <th className="pb-2 pr-2">Documents</th>
                        <th className="pb-2 pr-2">Discipline</th>
                        <th className="pb-2 pr-2">Severity</th>
                        <th className="pb-2 pr-2">Status</th>
                        <th className="pb-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIssues.map((issue) => (
                        <tr key={issue.id} className="border-b border-[#eef2f7] last:border-0 dark:border-zinc-800/80">
                          <td className="py-2.5 pr-2 font-semibold text-[#1a47b8] dark:text-blue-300">{issue.id}</td>
                          <td className="py-2.5 pr-2 text-[#0c2340] dark:text-zinc-200">{issue.type}</td>
                          <td className="max-w-[10rem] truncate py-2.5 pr-2 text-[#5a6b7d] dark:text-zinc-400">{issue.desc}</td>
                          <td className="max-w-[8rem] truncate py-2.5 pr-2 text-[#5a6b7d] dark:text-zinc-400">{issue.docs}</td>
                          <td className="py-2.5 pr-2">{issue.discipline}</td>
                          <td className="py-2.5 pr-2">
                            <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${severityClass(issue.severity)}`}>
                              {issue.severity}
                            </span>
                          </td>
                          <td className="py-2.5 pr-2">{issue.status}</td>
                          <td className="py-2.5 tabular-nums text-[#7a8794]">{formatWhen(issue.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="py-6 text-center text-sm text-[#7a8794] dark:text-zinc-500">No issues match this filter.</p>
                )}
              </div>
            </Card>

            <Card id="revisions" className="xl:col-span-3">
              <CardTitle>Revision Propagation Tracker</CardTitle>
              <ul className="space-y-2.5">
                {(data.revisionTracker || []).length ? (
                  data.revisionTracker.map((item) => (
                    <li key={item.doc} className="flex items-center gap-2.5 rounded-xl border border-[#eef2f7] px-2.5 py-2 dark:border-zinc-800">
                      <RevisionStatusIcon status={item.status} />
                      <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#0c2340] dark:text-zinc-200">{item.doc}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-[#7a8794] dark:text-zinc-500">No revision propagation rows in latest report.</li>
                )}
              </ul>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <Card id="consistency" className="xl:col-span-6">
              <CardTitle>Cross-discipline consistency heatmap</CardTitle>
              <CrossDisciplineHeatmap consistencyChecks={data.consistencyChecks} />
            </Card>

            <Card id="actions" className="xl:col-span-6">
              <CardTitle action={<Link to={CROSS_DOC_REPORTS} className="text-xs font-semibold text-[#1a47b8]">Full report</Link>}>
                IDC action tracker
              </CardTitle>
              <ActionItemsTable items={data.actionItems} />
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <Card className="xl:col-span-4">
              <CardTitle>Recent Activity</CardTitle>
              <ul className="space-y-3">
                {(data.recentActivity || []).length ? (
                  data.recentActivity.map((item) => (
                    <li key={`${item.text}-${item.time}`} className="flex gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0f5ff] text-[#1a47b8] dark:bg-blue-950/40 dark:text-blue-300">
                        <ScanSearch className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0c2340] dark:text-zinc-200">{item.text}</p>
                        <p className="text-[10px] text-[#7a8794] dark:text-zinc-500">{formatWhen(item.time)}</p>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-[#7a8794] dark:text-zinc-500">Activity appears after your first scan.</li>
                )}
              </ul>
            </Card>

            <Card id="activity" className="xl:col-span-8">
              <CardTitle action={<Link to={CROSS_DOC_UPLOAD} className="text-xs font-semibold text-[#1a47b8]">Run Scan</Link>}>
                Generate Reports
              </CardTitle>
              <ul className="space-y-2">
                {reportActions.map(({ label, desc, Icon, to, onPrint }) => (
                  <li key={label}>
                    {to ? (
                      <Link
                        to={to}
                        className="flex w-full items-start gap-2.5 rounded-xl border border-[#eef2f7] px-2.5 py-2 transition hover:border-[#c7d7f5] hover:bg-[#f8fafc] dark:border-zinc-800 dark:hover:bg-zinc-900/50"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold text-[#0c2340] dark:text-zinc-100">{label}</span>
                          <span className="block text-[10px] text-[#7a8794] dark:text-zinc-500">{desc}</span>
                        </span>
                        <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-[#7a8794]" aria-hidden />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={!data.latestReportId}
                        onClick={() => onPrint && data.latestReportId && printProcessReportPdf(data.latestReportId)}
                        className="flex w-full items-start gap-2.5 rounded-xl border border-[#eef2f7] px-2.5 py-2 text-left transition hover:border-[#c7d7f5] hover:bg-[#f8fafc] disabled:opacity-50 dark:border-zinc-800 dark:hover:bg-zinc-900/50"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold text-[#0c2340] dark:text-zinc-100">{label}</span>
                          <span className="block text-[10px] text-[#7a8794] dark:text-zinc-500">{desc}</span>
                        </span>
                        <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-[#7a8794]" aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {(data.recentProjects || []).length ? (
            <Card>
              <CardTitle action={<Link to={CROSS_DOC_REPORTS} className="text-xs font-semibold text-[#1a47b8]">View All Reports</Link>}>
                Recent Projects
              </CardTitle>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e5eaf2] text-[11px] font-bold uppercase tracking-wide text-[#7a8794] dark:border-zinc-800">
                      <th className="px-2 py-3">Project Name</th>
                      <th className="px-2 py-3">Package Type</th>
                      <th className="px-2 py-3">Stage</th>
                      <th className="px-2 py-3">Documents</th>
                      <th className="px-2 py-3">Last Activity</th>
                      <th className="px-2 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentProjects.map((project) => (
                      <tr key={project.id} className="border-b border-[#eef2f7] last:border-0 dark:border-zinc-800">
                        <td className="px-2 py-3 font-medium text-[#0c2340] dark:text-zinc-100">{project.name}</td>
                        <td className="px-2 py-3 text-[#5a6b7d] dark:text-zinc-400">{project.client}</td>
                        <td className="px-2 py-3">{project.stage}</td>
                        <td className="px-2 py-3 tabular-nums">{project.documents}</td>
                        <td className="px-2 py-3 tabular-nums text-[#7a8794]">{formatWhen(project.lastActivity)}</td>
                        <td className="px-2 py-3">{project.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
