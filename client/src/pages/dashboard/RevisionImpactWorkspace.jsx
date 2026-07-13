import { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  FileDiff,
  FileUp,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import {
  REVISION_COMPARISON_MODES,
  REVISION_DISCIPLINES,
  REVISION_IMPACT_WORKFLOW_STEPS,
  REVISION_PROJECT_STAGES,
} from '@/config/revisionImpactConfig';
import { REVISION_IMPACT_REPORTS } from '@/lib/dashboardPaths';
import {
  generateProcessReportStream,
  printProcessReportPdf,
} from '@/services/processReportService';
import {
  parseRevisionImpactChanges,
  parseRevisionImpactDeliverables,
} from '@/utils/revisionImpactReportParser';
import { inferRevisionImpactMetaFromFile } from '@/utils/inferRevisionImpactMeta';

const STEP_COLOR = {
  amber: 'from-amber-500 to-amber-600 ring-amber-500/30',
  orange: 'from-orange-500 to-orange-600 ring-orange-500/30',
  indigo: 'from-indigo-500 to-indigo-600 ring-indigo-500/30',
  violet: 'from-violet-500 to-violet-600 ring-violet-500/30',
  sky: 'from-sky-500 to-sky-600 ring-sky-500/30',
  emerald: 'from-emerald-500 to-emerald-600 ring-emerald-500/30',
};

const PRIORITY_STYLES = {
  critical: 'border-rose-500/50 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100',
  high: 'border-orange-400/50 bg-orange-50 text-orange-900 dark:bg-orange-950/35 dark:text-orange-100',
  medium: 'border-amber-400/50 bg-amber-50 text-amber-900 dark:bg-amber-950/35 dark:text-amber-100',
  major: 'border-orange-400/50 bg-orange-50 text-orange-900 dark:bg-orange-950/35 dark:text-orange-100',
};

function formatBytes(n) {
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i ? 1 : 0)} ${u[i]}`;
}

function WorkflowStepCard({ step, index, total, done, active, running }) {
  const grad = STEP_COLOR[step.color] || STEP_COLOR.indigo;
  return (
    <div
      className={`relative flex min-h-[4.5rem] flex-col rounded-lg border px-2 py-2 text-center transition sm:min-h-[5rem] ${
        done
          ? 'border-emerald-300/60 bg-emerald-50/50 dark:border-emerald-700/50 dark:bg-emerald-950/25'
          : active
            ? 'border-indigo-400/70 bg-white shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-600 dark:bg-zinc-900'
            : 'border-neutral-200/80 bg-white/60 dark:border-zinc-700 dark:bg-zinc-900/40'
      }`}
    >
      <span
        className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-sm ring-2 bg-gradient-to-br ${grad} ${
          active && running ? 'motion-safe:animate-pulse' : ''
        }`}
      >
        {done ? <Check className="h-3 w-3" strokeWidth={3} /> : index + 1}
      </span>
      <p className="mt-1.5 line-clamp-2 text-[9px] font-bold uppercase leading-tight tracking-wide text-neutral-800 dark:text-zinc-200 sm:text-[10px]">
        {step.label}
      </p>
      <p className="mt-0.5 hidden line-clamp-2 text-[8px] text-neutral-500 sm:block dark:text-zinc-500">{step.detail}</p>
      {index < total - 1 ? (
        <ChevronRight
          className="absolute -right-2 top-1/2 hidden h-3 w-3 -translate-y-1/2 text-neutral-300 sm:block dark:text-zinc-600"
          aria-hidden
        />
      ) : null}
    </div>
  );
}

function ImpactReportPanel({ changes, deliverables, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/50 p-4 sm:items-center">
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-2xl dark:border-indigo-800 dark:bg-zinc-950"
        role="dialog"
        aria-labelledby="impact-report-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-indigo-100 bg-indigo-700 px-5 py-4 text-white dark:border-indigo-900 dark:bg-indigo-800">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Analysis complete</p>
            <h2 id="impact-report-title" className="mt-0.5 text-lg font-bold sm:text-xl">
              Revision impact report
            </h2>
            <p className="mt-1 text-xs text-white/85">
              {changes.length} changes · {deliverables.length} impacted deliverables
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/15 p-2 hover:bg-white/25"
            aria-label="Close report"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-zinc-100">What changed</h3>
          <ul className="mt-3 space-y-2">
            {changes.map((c) => (
              <li
                key={`${c.item}-${c.type}`}
                className={`rounded-xl border p-3 ${PRIORITY_STYLES[c.severity] || PRIORITY_STYLES.medium}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase">{c.type}</span>
                  <span className="rounded-md bg-white/60 px-2 py-0.5 text-[10px] font-bold uppercase dark:bg-black/20">
                    {c.severity}
                  </span>
                </div>
                <p className="mt-1 font-semibold">{c.item}</p>
                <p className="mt-1 flex items-center gap-2 text-xs">
                  <span className="opacity-80">{c.from}</span>
                  <ArrowRight className="h-3 w-3 shrink-0" aria-hidden />
                  <span className="font-medium">{c.to}</span>
                </p>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 text-sm font-bold text-neutral-900 dark:text-zinc-100">Affected deliverables & actions</h3>
          <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 dark:border-zinc-700">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-3 py-2">Discipline</th>
                  <th className="px-3 py-2">Deliverable</th>
                  <th className="px-3 py-2">Required action</th>
                  <th className="px-3 py-2">Priority</th>
                  <th className="px-3 py-2">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-zinc-800">
                {deliverables.map((d) => (
                  <tr key={`${d.discipline}-${d.deliverable}`} className="text-neutral-800 dark:text-zinc-200">
                    <td className="px-3 py-2 font-medium">{d.discipline}</td>
                    <td className="px-3 py-2">{d.deliverable}</td>
                    <td className="px-3 py-2 text-xs">{d.action}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          PRIORITY_STYLES[d.priority] || ''
                        }`}
                      >
                        {d.priority}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-neutral-500 dark:text-zinc-400">{d.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="border-t border-neutral-200 p-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-bold text-white hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            Close report
          </button>
        </div>
      </div>
    </div>
  );
}

function UploadZone({ label, sublabel, file, onPick, inputRef, accent }) {
  const border =
    accent === 'baseline'
      ? 'border-slate-300/90 bg-slate-50/50 dark:border-slate-600 dark:bg-slate-950/30'
      : 'border-indigo-300/80 bg-indigo-50/30 dark:border-indigo-700 dark:bg-indigo-950/20';
  return (
    <div className={`flex min-h-[10rem] flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center ${border}`}>
      <FileUp className={`mb-2 h-8 w-8 ${accent === 'baseline' ? 'text-slate-600 dark:text-slate-400' : 'text-indigo-600 dark:text-indigo-400'}`} aria-hidden />
      <span className="text-sm font-semibold text-neutral-800 dark:text-zinc-100">{label}</span>
      <span className="mt-1 text-xs text-neutral-500 dark:text-zinc-500">{sublabel}</span>
      <input ref={inputRef} type="file" className="sr-only" onChange={(e) => onPick(e.target.files?.[0] || null)} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`mt-3 rounded-lg px-4 py-2 text-xs font-bold text-white ${
          accent === 'baseline'
            ? 'bg-slate-700 hover:bg-slate-600'
            : 'bg-indigo-700 hover:bg-indigo-600'
        }`}
      >
        Browse file
      </button>
      {file ? (
        <p className="mt-2 max-w-full truncate text-xs font-medium text-neutral-700 dark:text-zinc-300">
          {file.name} · {formatBytes(file.size)}
        </p>
      ) : null}
    </div>
  );
}

export default function RevisionImpactWorkspace() {
  const baselineRef = useRef(null);
  const revisedRef = useRef(null);
  const [baselineFile, setBaselineFile] = useState(null);
  const [revisedFile, setRevisedFile] = useState(null);
  const [comparisonMode, setComparisonMode] = useState('rev01');
  const [projectStage, setProjectStage] = useState('detail');
  const [projectRef, setProjectRef] = useState('');
  const [metaDetecting, setMetaDetecting] = useState(false);
  const [metaSource, setMetaSource] = useState('');
  const [disciplines, setDisciplines] = useState(() =>
    Object.fromEntries(REVISION_DISCIPLINES.map((d) => [d.id, true]))
  );
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [report, setReport] = useState(null);
  const [changes, setChanges] = useState([]);
  const [deliverables, setDeliverables] = useState([]);
  const [logs, setLogs] = useState([]);
  const logsEndRef = useRef(null);

  const pushLog = useCallback((line) => {
    if (!line) return;
    setLogs((prev) => [...prev.slice(-120), line]);
    const stepIndex = REVISION_IMPACT_WORKFLOW_STEPS.findIndex((step) => step.re?.test(line));
    if (stepIndex >= 0) {
      setActiveStep(stepIndex);
      setCompletedSteps((prev) => Math.max(prev, stepIndex));
    }
  }, []);

  const enabledDisciplines = useMemo(() => REVISION_DISCIPLINES.filter((d) => disciplines[d.id]), [disciplines]);
  const progressPct = useMemo(() => {
    const n = REVISION_IMPACT_WORKFLOW_STEPS.length;
    if (running && activeStep >= 0) return Math.round(((activeStep + 0.5) / n) * 100);
    if (completedSteps > 0) return Math.round((completedSteps / n) * 100);
    return 0;
  }, [running, activeStep, completedSteps]);

  const toggleDiscipline = (id) => {
    setDisciplines((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const canRun = baselineFile && revisedFile && enabledDisciplines.length > 0 && !running;

  const runAnalysis = async () => {
    if (!canRun) return;
    setRunning(true);
    setCompletedSteps(0);
    setActiveStep(0);
    setShowReport(false);
    setReport(null);
    setChanges([]);
    setDeliverables([]);
    setLogs(['Initializing revision impact analysis…']);

    const stageLabel =
      REVISION_PROJECT_STAGES.find((s) => s.id === projectStage)?.label || projectStage;
    const modeLabel =
      REVISION_COMPARISON_MODES.find((m) => m.id === comparisonMode)?.label || comparisonMode;
    const disciplineLabels = enabledDisciplines.map((d) => d.label).join(', ');

    try {
      const receivedReport = await generateProcessReportStream(
        {
          documentType: `Revision Impact ${modeLabel}`,
          mainDocument: baselineFile,
          supportDocument: revisedFile,
          reportCategory: 'Revision Impact',
          workflow: 'revision_impact',
          revisionImpactStage: stageLabel,
          revisionImpactProjectRef: projectRef || 'Unnamed project',
          revisionImpactComparisonMode: modeLabel,
          revisionImpactDisciplines: disciplineLabels,
        },
        {
          onLog: pushLog,
          onReport: (nextReport) => {
            setReport(nextReport);
            const md = nextReport?.report_markdown || '';
            setChanges(parseRevisionImpactChanges(md));
            setDeliverables(parseRevisionImpactDeliverables(md));
          },
          onError: (message) => {
            throw new Error(message || 'Revision impact analysis failed.');
          },
        },
      );

      setCompletedSteps(REVISION_IMPACT_WORKFLOW_STEPS.length);
      setActiveStep(-1);
      const md = receivedReport?.report_markdown || '';
      const parsedChanges = parseRevisionImpactChanges(md);
      const parsedDeliverables = parseRevisionImpactDeliverables(md);
      setChanges(parsedChanges);
      setDeliverables(parsedDeliverables);
      setShowReport(true);
      toast.success(
        parsedChanges.length || parsedDeliverables.length
          ? `Analysis complete ${parsedChanges.length} changes, ${parsedDeliverables.length} deliverables.`
          : 'Revision impact analysis complete.',
      );
    } catch (err) {
      toast.error(err?.message || 'Revision impact analysis failed.');
    } finally {
      setRunning(false);
      setActiveStep(-1);
    }
  };

  const handlePrintPdf = async () => {
    if (!report?.id) return;
    try {
      await printProcessReportPdf(report.id);
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Could not open print dialog');
    }
  };

  const applyMetaFromFile = useCallback(async (file) => {
    if (!file) return;
    setMetaDetecting(true);
    try {
      const meta = await inferRevisionImpactMetaFromFile(file);
      const updates = [];

      if (meta.projectStage) {
        setProjectStage(meta.projectStage);
        updates.push('stage');
      }
      if (meta.projectRef) {
        setProjectRef(meta.projectRef);
        updates.push('ref');
      }
      if (meta.comparisonMode) {
        setComparisonMode(meta.comparisonMode);
        updates.push('mode');
      }

      if (updates.length) {
        setMetaSource(meta.source === 'document' ? 'document text' : 'file name');
        toast.success('Project stage and change ref filled from upload.');
      } else {
        setMetaSource('');
      }
    } catch {
      /* keep manual fields */
    } finally {
      setMetaDetecting(false);
    }
  }, []);

  const pickBaseline = useCallback(
    (f) => {
      setBaselineFile(f);
      if (baselineRef.current) baselineRef.current.value = '';
      if (f) void applyMetaFromFile(f);
    },
    [applyMetaFromFile],
  );

  const pickRevised = useCallback(
    (f) => {
      setRevisedFile(f);
      if (revisedRef.current) revisedRef.current.value = '';
      if (f) void applyMetaFromFile(f);
    },
    [applyMetaFromFile],
  );

  return (
    <div className="mx-auto w-full max-w-[min(100%,92rem)] space-y-6 pb-10">
      <section className="overflow-hidden rounded-2xl border border-indigo-200/80 bg-white shadow-sm dark:border-indigo-900/50 dark:bg-zinc-950">
        <div className="relative border-b border-indigo-100 px-5 py-5 dark:border-indigo-900/40 sm:px-7 sm:py-6">
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/[0.07] via-transparent to-slate-500/[0.04] dark:from-indigo-600/10 dark:to-slate-900/10"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-sm dark:bg-indigo-600">
                <FileDiff className="h-6 w-6" aria-hidden />
              </span>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50 sm:text-3xl">
                  Revision Impact Analyzer
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200">
                {enabledDisciplines.length} disciplines selected
              </span>
            </div>
          </div>
        </div>

        <div
          className="border-b border-neutral-200/80 bg-indigo-50/40 px-4 py-3 dark:border-zinc-800 dark:bg-indigo-950/15 sm:px-6"
          aria-label="Revision impact workflow progress"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500 dark:text-zinc-500">
              System workflow
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200/80 bg-white/80 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900/60" role="status" aria-live="polite">
              <span className="text-sm font-black tabular-nums text-neutral-900 dark:text-zinc-50">{progressPct}%</span>
              <span className="text-[10px] font-semibold text-neutral-500 dark:text-zinc-400">
                {completedSteps}/{REVISION_IMPACT_WORKFLOW_STEPS.length} steps
              </span>
            </div>
          </div>
          <div className="mt-2 flex gap-1" role="progressbar" aria-valuenow={completedSteps} aria-valuemin={0} aria-valuemax={REVISION_IMPACT_WORKFLOW_STEPS.length}>
            {REVISION_IMPACT_WORKFLOW_STEPS.map((step, i) => {
              const done = completedSteps > i;
              const active = running && activeStep === i;
              return (
                <div key={step.key} className="h-1.5 min-w-[4px] flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      done
                        ? 'w-full bg-indigo-600'
                        : active
                          ? 'w-full bg-sky-500 motion-safe:animate-pulse'
                          : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {REVISION_IMPACT_WORKFLOW_STEPS.map((step, i) => (
              <WorkflowStepCard
                key={step.key}
                step={step}
                index={i}
                total={REVISION_IMPACT_WORKFLOW_STEPS.length}
                done={completedSteps > i}
                active={running && activeStep === i}
                running={running}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Comparison mode</h2>
                <p className="text-xs text-neutral-500 dark:text-zinc-500">What type of revision pair are you analyzing?</p>
              </div>
              <select
                value={comparisonMode}
                onChange={(e) => setComparisonMode(e.target.value)}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-indigo-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {REVISION_COMPARISON_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-neutral-500 dark:text-zinc-500">
              {REVISION_COMPARISON_MODES.find((m) => m.id === comparisonMode)?.hint}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <UploadZone
                label="Baseline revision"
                sublabel="Previous issue PDF, DWG, P&ID"
                file={baselineFile}
                onPick={pickBaseline}
                inputRef={baselineRef}
                accent="baseline"
              />
              <UploadZone
                label="Updated revision"
                sublabel="New issue PDF, DWG, P&ID"
                file={revisedFile}
                onPick={pickRevised}
                inputRef={revisedRef}
                accent="revised"
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="block min-w-[12rem] flex-1">
                <span className="text-xs font-semibold text-neutral-600 dark:text-zinc-400">
                  Project stage
                  {metaDetecting ? (
                    <span className="ml-2 font-normal text-indigo-600 dark:text-indigo-300">Detecting…</span>
                  ) : null}
                </span>
                <select
                  value={projectStage}
                  onChange={(e) => setProjectStage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  {REVISION_PROJECT_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block min-w-[12rem] flex-1">
                <span className="text-xs font-semibold text-neutral-600 dark:text-zinc-400">Project / change ref</span>
                <input
                  type="text"
                  value={projectRef}
                  onChange={(e) => setProjectRef(e.target.value)}
                  placeholder="Auto-filled from upload (e.g. CR-042)"
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>
            </div>
            {metaSource ? (
              <p className="text-[11px] text-neutral-500 dark:text-zinc-500">
                Auto-detected from {metaSource}. You can edit either field before running analysis.
              </p>
            ) : null}
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div>
              <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Impact disciplines</h2>
              <p className="text-xs text-neutral-500 dark:text-zinc-500">Select areas to include in propagation.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {REVISION_DISCIPLINES.map((d) => {
                  const on = disciplines[d.id];
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => toggleDiscipline(d.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          on
                            ? 'border-indigo-400/70 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-100'
                            : 'border-neutral-200 bg-white text-neutral-500 opacity-60 dark:border-zinc-700 dark:bg-zinc-900'
                        }`}
                      >
                        {on ? <Check className="mr-1 inline h-3 w-3" strokeWidth={3} /> : null}
                        {d.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {enabledDisciplines.length === 0 ? (
              <p className="flex items-center gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Enable at least one discipline for impact analysis.
              </p>
            ) : null}

            <button
              type="button"
              onClick={runAnalysis}
              disabled={!canRun}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              {running ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                  Running impact analysis…
                </>
              ) : (
                <>
                  <FileDiff className="h-5 w-5" aria-hidden />
                  Run revision impact analysis
                </>
              )}
            </button>

            {completedSteps === REVISION_IMPACT_WORKFLOW_STEPS.length && !running && report ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="w-full rounded-lg border-2 border-emerald-600/50 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  View impact report ({changes.length} changes)
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-300 bg-white py-2.5 text-sm font-semibold text-indigo-900 dark:border-indigo-700 dark:bg-zinc-900 dark:text-indigo-200"
                >
                  <Printer className="h-4 w-4" aria-hidden />
                  Export PDF
                </button>
                <Link
                  to={REVISION_IMPACT_REPORTS}
                  className="text-center text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                >
                  Open stored analyses
                </Link>
              </div>
            ) : null}

            {running && logs.length > 0 ? (
              <div className="max-h-36 overflow-y-auto rounded-lg border border-neutral-200 bg-neutral-50 p-3 font-mono text-[10px] leading-relaxed text-neutral-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                {logs.map((line, i) => (
                  <p key={`${i}-${line.slice(0, 24)}`}>{line}</p>
                ))}
                <span ref={logsEndRef} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {showReport && (changes.length > 0 || deliverables.length > 0) ? (
        <ImpactReportPanel
          changes={changes}
          deliverables={deliverables}
          onClose={() => setShowReport(false)}
        />
      ) : null}

      {report?.report_markdown ? (
        <section className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm dark:border-indigo-900/50 dark:bg-zinc-950 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Full revision impact report</h2>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 px-3 py-2 text-sm font-semibold text-indigo-900 dark:border-indigo-700 dark:text-indigo-200"
            >
              <Printer className="h-4 w-4" aria-hidden />
              Print / PDF
            </button>
          </div>
          <ReportMarkdownView markdown={report.report_markdown} />
        </section>
      ) : null}
    </div>
  );
}
