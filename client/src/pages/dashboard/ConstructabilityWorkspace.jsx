import { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  FileUp,
  HardHat,
  Loader2,
  MapPin,
  Paperclip,
  Printer,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import {
  CONSTRUCTABILITY_CHECK_MODULES,
  CONSTRUCTABILITY_DOC_GROUPS,
  CONSTRUCTABILITY_PROJECT_STAGES,
  CONSTRUCTABILITY_WORKFLOW_STEPS,
} from '@/config/constructabilityConfig';
import { CONSTRUCTABILITY_REPORTS } from '@/lib/dashboardPaths';
import {
  generateProcessReportStream,
  printProcessReportPdf,
} from '@/services/processReportService';
import { partitionPackageUpload } from '@/utils/partitionPackageUpload';
import { parseConstructabilityFindings } from '@/utils/constructabilityReportParser';
import { inferConstructabilityMetaFromFiles } from '@/utils/inferConstructabilityMeta';

const STEP_COLOR = {
  teal: 'from-teal-500 to-teal-600 ring-teal-500/30',
  cyan: 'from-cyan-500 to-cyan-600 ring-cyan-500/30',
  sky: 'from-sky-500 to-sky-600 ring-sky-500/30',
  violet: 'from-violet-500 to-violet-600 ring-violet-500/30',
  amber: 'from-amber-500 to-amber-600 ring-amber-500/30',
  rose: 'from-rose-500 to-rose-600 ring-rose-500/30',
  emerald: 'from-emerald-500 to-emerald-600 ring-emerald-500/30',
};

const GROUP_ACCENT = {
  teal: 'border-teal-300/80 bg-teal-50/60 text-teal-900 dark:border-teal-700 dark:bg-teal-950/30 dark:text-teal-100',
  sky: 'border-sky-300/80 bg-sky-50/60 text-sky-900 dark:border-sky-700 dark:bg-sky-950/30 dark:text-sky-100',
  violet: 'border-violet-300/80 bg-violet-50/60 text-violet-900 dark:border-violet-700 dark:bg-violet-950/30 dark:text-violet-100',
  amber: 'border-amber-300/80 bg-amber-50/60 text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100',
  rose: 'border-rose-300/80 bg-rose-50/60 text-rose-900 dark:border-rose-700 dark:bg-rose-950/30 dark:text-rose-100',
  emerald: 'border-emerald-300/80 bg-emerald-50/60 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-100',
  indigo: 'border-indigo-300/80 bg-indigo-50/60 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-100',
};

const SEVERITY_STYLES = {
  critical: 'border-rose-500/50 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100',
  high: 'border-orange-400/50 bg-orange-50 text-orange-900 dark:bg-orange-950/35 dark:text-orange-100',
  medium: 'border-amber-400/50 bg-amber-50 text-amber-900 dark:bg-amber-950/35 dark:text-amber-100',
  low: 'border-teal-400/40 bg-teal-50 text-teal-900 dark:bg-teal-950/35 dark:text-teal-100',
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
  const grad = STEP_COLOR[step.color] || STEP_COLOR.teal;
  return (
    <div
      className={`relative flex min-h-[4.5rem] flex-col rounded-lg border px-2 py-2 text-center transition sm:min-h-[5rem] ${
        done
          ? 'border-emerald-300/60 bg-emerald-50/50 dark:border-emerald-700/50 dark:bg-emerald-950/25'
          : active
            ? 'border-teal-400/70 bg-white shadow-sm ring-2 ring-teal-500/20 dark:border-teal-600 dark:bg-zinc-900'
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

function FindingsPanel({ findings, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/50 p-4 sm:items-center">
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-teal-200 bg-white shadow-2xl dark:border-teal-800 dark:bg-zinc-950"
        role="dialog"
        aria-labelledby="findings-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-teal-100 bg-teal-700 px-5 py-4 text-white dark:border-teal-900 dark:bg-teal-800">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">Review complete</p>
            <h2 id="findings-title" className="mt-0.5 text-lg font-bold sm:text-xl">
              Constructability findings
            </h2>
            <p className="mt-1 text-xs text-white/85">{findings.length} items flagged for engineering action</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/15 p-2 hover:bg-white/25"
            aria-label="Close findings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="flex-1 space-y-3 overflow-y-auto p-5">
          {findings.map((f) => (
            <li
              key={`${f.title}-${f.location}`}
              className={`rounded-xl border p-4 ${SEVERITY_STYLES[f.severity] || SEVERITY_STYLES.medium}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white/60 px-2 py-0.5 text-[10px] font-bold uppercase dark:bg-black/20">
                  {f.severity}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{f.category}</span>
              </div>
              <p className="mt-2 font-semibold">{f.title}</p>
              <p className="mt-1 flex items-center gap-1 text-xs opacity-90">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden />
                {f.location}
              </p>
              <p className="mt-2 text-sm leading-relaxed opacity-95">{f.detail}</p>
            </li>
          ))}
        </ul>
        <div className="border-t border-neutral-200 p-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Close preview
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ConstructabilityWorkspace() {
  const fileRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [activeDocGroup, setActiveDocGroup] = useState('layout');
  const [projectStage, setProjectStage] = useState('detail');
  /** Check modules start off — auto-enabled only from uploaded documents. */
  const [checks, setChecks] = useState(() =>
    Object.fromEntries(CONSTRUCTABILITY_CHECK_MODULES.map((m) => [m.id, false]))
  );
  const [dragOver, setDragOver] = useState(false);
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [showFindings, setShowFindings] = useState(false);
  const [projectRef, setProjectRef] = useState('');
  const [report, setReport] = useState(null);
  const [findings, setFindings] = useState([]);
  const [logs, setLogs] = useState([]);
  const [metaDetecting, setMetaDetecting] = useState(false);
  const [metaSource, setMetaSource] = useState('');
  const logsEndRef = useRef(null);

  const pushLog = useCallback((line) => {
    if (!line) return;
    setLogs((prev) => [...prev.slice(-120), line]);
    const stepIndex = CONSTRUCTABILITY_WORKFLOW_STEPS.findIndex((step) => step.re?.test(line));
    if (stepIndex >= 0) {
      setActiveStep(stepIndex);
      setCompletedSteps((prev) => Math.max(prev, stepIndex));
    }
  }, []);

  const totalBytes = useMemo(() => files.reduce((s, f) => s + (f.size || 0), 0), [files]);
  const enabledChecks = useMemo(() => CONSTRUCTABILITY_CHECK_MODULES.filter((m) => checks[m.id]), [checks]);
  const progressPct = useMemo(() => {
    const n = CONSTRUCTABILITY_WORKFLOW_STEPS.length;
    if (running && activeStep >= 0) return Math.round(((activeStep + 0.5) / n) * 100);
    if (completedSteps > 0) return Math.round((completedSteps / n) * 100);
    return 0;
  }, [running, activeStep, completedSteps]);

  const applyMetaFromUploads = useCallback(async (nextFiles) => {
    if (!nextFiles?.length) {
      setMetaSource('');
      return;
    }
    setMetaDetecting(true);
    try {
      const meta = await inferConstructabilityMetaFromFiles(nextFiles);
      const updates = [];

      if (meta.docGroup) {
        setActiveDocGroup(meta.docGroup);
        updates.push('category');
      }
      if (meta.projectStage) {
        setProjectStage(meta.projectStage);
        updates.push('stage');
      }
      if (meta.projectRef) {
        setProjectRef((prev) => (prev.trim() ? prev : meta.projectRef));
        updates.push('ref');
      }
      if (meta.enabledCheckIds?.length) {
        setChecks(() => {
          const next = Object.fromEntries(CONSTRUCTABILITY_CHECK_MODULES.map((m) => [m.id, false]));
          for (const id of meta.enabledCheckIds) {
            if (id in next) next[id] = true;
          }
          return next;
        });
        updates.push('checks');
      }

      if (updates.length) {
        setMetaSource(meta.source === 'document' ? 'document text' : 'file name');
        toast.success('Inputs auto-selected from your uploaded documents.');
      } else {
        setMetaSource('');
      }
    } catch {
      setMetaSource('');
    } finally {
      setMetaDetecting(false);
    }
  }, []);

  const mergeFiles = useCallback(
    (list) => {
      const incoming = Array.from(list || []);
      if (!incoming.length) return;

      setFiles((prev) => {
        const names = new Set(prev.map((f) => f.name));
        const next = [...prev];
        for (const f of incoming) {
          if (!names.has(f.name)) {
            names.add(f.name);
            next.push(f);
          }
        }
        queueMicrotask(() => {
          void applyMetaFromUploads(next);
        });
        return next;
      });
    },
    [applyMetaFromUploads],
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    mergeFiles(e.dataTransfer?.files);
  };

  const toggleCheck = (id) => {
    setChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const canRun = files.length > 0 && enabledChecks.length > 0 && !running;

  const clearFiles = () => {
    setFiles([]);
    setMetaSource('');
    setChecks(Object.fromEntries(CONSTRUCTABILITY_CHECK_MODULES.map((m) => [m.id, false])));
  };

  const runReview = async () => {
    if (!canRun) return;
    setRunning(true);
    setCompletedSteps(0);
    setActiveStep(0);
    setShowFindings(false);
    setReport(null);
    setFindings([]);
    setLogs(['Initializing constructability review…']);

    const stageLabel =
      CONSTRUCTABILITY_PROJECT_STAGES.find((s) => s.id === projectStage)?.label || projectStage;
    const docGroupLabel =
      CONSTRUCTABILITY_DOC_GROUPS.find((g) => g.id === activeDocGroup)?.label || activeDocGroup;
    const checkLabels = enabledChecks.map((m) => m.label).join(', ');
    const uploadParts = partitionPackageUpload(files);

    try {
      const receivedReport = await generateProcessReportStream(
        {
          documentType: `Constructability Review ${docGroupLabel} plot plan layout drawing`,
          mainDocument: uploadParts.mainDocument,
          supportDocuments: uploadParts.supportDocuments,
          reportCategory: 'Constructability Review',
          workflow: 'constructability',
          constructabilityStage: stageLabel,
          constructabilityProjectRef: projectRef || 'Unnamed project',
          constructabilityDocGroup: docGroupLabel,
          constructabilityChecks: checkLabels,
        },
        {
          onLog: pushLog,
          onReport: (nextReport) => {
            setReport(nextReport);
            const parsed = parseConstructabilityFindings(nextReport?.report_markdown || '');
            setFindings(parsed);
          },
          onError: (message) => {
            throw new Error(message || 'Constructability review failed.');
          },
        },
      );

      setCompletedSteps(CONSTRUCTABILITY_WORKFLOW_STEPS.length);
      setActiveStep(-1);
      const parsed = parseConstructabilityFindings(receivedReport?.report_markdown || '');
      setFindings(parsed.length ? parsed : []);
      setShowFindings(true);
      toast.success(
        parsed.length
          ? `Constructability review complete ${parsed.length} findings.`
          : 'Constructability review complete.',
      );
    } catch (err) {
      toast.error(err?.message || 'Constructability review failed.');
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

  return (
    <div className="mx-auto w-full max-w-[min(100%,92rem)] space-y-6 pb-10">
      <section className="overflow-hidden rounded-2xl border border-teal-200/80 bg-white shadow-sm dark:border-teal-900/50 dark:bg-zinc-950">
        <div className="relative border-b border-teal-100 px-5 py-5 dark:border-teal-900/40 sm:px-7 sm:py-6">
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-500/[0.07] via-transparent to-cyan-500/[0.04] dark:from-teal-600/10 dark:to-cyan-900/10"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm dark:bg-teal-600">
                <HardHat className="h-6 w-6" aria-hidden />
              </span>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50 sm:text-3xl">
                  Constructability Review
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-200">
                {enabledChecks.length} modules selected
              </span>
              {metaDetecting ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-3 py-1 text-[11px] font-semibold text-teal-700 dark:border-teal-800 dark:bg-zinc-900 dark:text-teal-200">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                  Reading upload…
                </span>
              ) : metaSource ? (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                  Auto-picked from {metaSource}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div
          className="border-b border-neutral-200/80 bg-teal-50/40 px-4 py-3 dark:border-zinc-800 dark:bg-teal-950/15 sm:px-6"
          aria-label="Constructability workflow progress"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500 dark:text-zinc-500">
              System workflow
            </p>
            <div
              className="flex items-center gap-2 rounded-lg border border-neutral-200/80 bg-white/80 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900/60"
              role="status"
              aria-live="polite"
            >
              <span className="text-sm font-black tabular-nums text-neutral-900 dark:text-zinc-50">{progressPct}%</span>
              <span className="text-[10px] font-semibold text-neutral-500 dark:text-zinc-400">
                {completedSteps}/{CONSTRUCTABILITY_WORKFLOW_STEPS.length} steps
              </span>
            </div>
          </div>
          <div
            className="mt-2 flex gap-1"
            role="progressbar"
            aria-valuenow={completedSteps}
            aria-valuemin={0}
            aria-valuemax={CONSTRUCTABILITY_WORKFLOW_STEPS.length}
          >
            {CONSTRUCTABILITY_WORKFLOW_STEPS.map((step, i) => {
              const done = completedSteps > i;
              const active = running && activeStep === i;
              return (
                <div
                  key={step.key}
                  className="h-1.5 min-w-[4px] flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-zinc-800"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      done
                        ? 'w-full bg-teal-600'
                        : active
                          ? 'w-full bg-cyan-500 motion-safe:animate-pulse'
                          : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
            {CONSTRUCTABILITY_WORKFLOW_STEPS.map((step, i) => (
              <WorkflowStepCard
                key={step.key}
                step={step}
                index={i}
                total={CONSTRUCTABILITY_WORKFLOW_STEPS.length}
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
                <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Project context</h2>
                <p className="text-xs text-neutral-500 dark:text-zinc-500">Stage drives rule sets and review depth.</p>
              </div>
              <select
                value={projectStage}
                onChange={(e) => setProjectStage(e.target.value)}
                className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-medium text-neutral-800 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-teal-800 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {CONSTRUCTABILITY_PROJECT_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="block">
              <span className="text-xs font-semibold text-neutral-600 dark:text-zinc-400">Project / job reference</span>
              <input
                type="text"
                value={projectRef}
                onChange={(e) => setProjectRef(e.target.value)}
                placeholder="e.g. Refinery expansion Area 12"
                className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </label>

            <div>
              <p className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Document categories</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {CONSTRUCTABILITY_DOC_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveDocGroup(g.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      activeDocGroup === g.id
                        ? GROUP_ACCENT[g.accent]
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-teal-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-neutral-500 dark:text-zinc-500">
                {CONSTRUCTABILITY_DOC_GROUPS.find((g) => g.id === activeDocGroup)?.hint}
              </p>
            </div>

            <div
              role="group"
              aria-label="Constructability document upload"
              onDragEnter={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={`flex min-h-[14rem] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition sm:min-h-[16rem] ${
                dragOver
                  ? 'border-teal-500 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40'
                  : 'border-teal-300/80 bg-teal-50/30 dark:border-teal-700 dark:bg-teal-950/20'
              }`}
            >
              <Paperclip className="mx-auto mb-3 h-10 w-10 text-teal-600 dark:text-teal-400" aria-hidden />
              <span className="text-base font-semibold text-neutral-800 dark:text-zinc-100">Upload review package</span>
              <span className="mt-2 max-w-md text-sm text-neutral-500 dark:text-zinc-500">
                PDF, DWG, 3D exports, isometrics, lifting plans — document category and check modules
                auto-select from your uploads only
              </span>
              <input
                ref={fileRef}
                type="file"
                multiple
                className="sr-only"
                onChange={(e) => {
                  mergeFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <FileUp className="h-4 w-4" aria-hidden />
                Browse files
              </button>
            </div>

            {files.length > 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/50 dark:border-zinc-700 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-zinc-700">
                  <p className="text-xs font-bold text-neutral-700 dark:text-zinc-300">
                    {files.length} file{files.length === 1 ? '' : 's'} · {formatBytes(totalBytes)}
                  </p>
                  <button
                    type="button"
                    onClick={clearFiles}
                    className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                  >
                    Clear all
                  </button>
                </div>
                <ul className="max-h-40 divide-y divide-neutral-200 overflow-y-auto dark:divide-zinc-800">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 px-4 py-2 text-sm">
                      <span className="truncate font-medium text-neutral-800 dark:text-zinc-200">{f.name}</span>
                      <span className="shrink-0 text-xs text-neutral-500">{formatBytes(f.size)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div>
              <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Check modules</h2>
              <p className="text-xs text-neutral-500 dark:text-zinc-500">
                {files.length
                  ? 'Auto-selected from your uploads — adjust if needed.'
                  : 'Upload documents to auto-select checks, or choose manually.'}
              </p>
              <ul className="mt-3 space-y-2">
                {CONSTRUCTABILITY_CHECK_MODULES.map((m) => {
                  const on = checks[m.id];
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => toggleCheck(m.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                          on
                            ? 'border-teal-400/70 bg-teal-50/80 dark:border-teal-700 dark:bg-teal-950/30'
                            : 'border-neutral-200 bg-white opacity-60 dark:border-zinc-700 dark:bg-zinc-900'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            on
                              ? 'border-teal-600 bg-teal-600 text-white'
                              : 'border-neutral-300 bg-white dark:border-zinc-600 dark:bg-zinc-800'
                          }`}
                        >
                          {on ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-neutral-900 dark:text-zinc-100">{m.label}</span>
                          <span className="block text-xs text-neutral-500 dark:text-zinc-500">{m.desc}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {enabledChecks.length === 0 ? (
              <p className="flex items-center gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Enable at least one check module to run a review.
              </p>
            ) : null}

            <button
              type="button"
              onClick={runReview}
              disabled={!canRun}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {running ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                  Running constructability review…
                </>
              ) : (
                <>
                  <HardHat className="h-5 w-5" aria-hidden />
                  Run constructability review
                </>
              )}
            </button>

            {completedSteps === CONSTRUCTABILITY_WORKFLOW_STEPS.length && !running && report ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowFindings(true)}
                  className="w-full rounded-lg border-2 border-emerald-600/50 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  View findings ({findings.length})
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-teal-300 bg-white py-2.5 text-sm font-semibold text-teal-800 dark:border-teal-700 dark:bg-zinc-900 dark:text-teal-200"
                >
                  <Printer className="h-4 w-4" aria-hidden />
                  Export PDF
                </button>
                <Link
                  to={CONSTRUCTABILITY_REPORTS}
                  className="text-center text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                >
                  Open stored reviews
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

      {showFindings && findings.length > 0 ? (
        <FindingsPanel findings={findings} onClose={() => setShowFindings(false)} />
      ) : null}

      {report?.report_markdown ? (
        <section className="rounded-2xl border border-teal-200/80 bg-white p-5 shadow-sm dark:border-teal-900/50 dark:bg-zinc-950 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Full constructability report</h2>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 rounded-lg border border-teal-300 px-3 py-2 text-sm font-semibold text-teal-800 dark:border-teal-700 dark:text-teal-200"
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
