import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  FileUp,
  HardHat,
  Loader2,
  MapPin,
  Paperclip,
  Sparkles,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  CONSTRUCTABILITY_CHECK_MODULES,
  CONSTRUCTABILITY_DEMO_FINDINGS,
  CONSTRUCTABILITY_DOC_GROUPS,
  CONSTRUCTABILITY_PROJECT_STAGES,
  CONSTRUCTABILITY_WORKFLOW_STEPS,
} from '@/config/constructabilityConfig';

const STEP_COLOR = {
  teal: 'from-teal-500 to-teal-600 ring-teal-500/30',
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
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-teal-200/80 bg-white shadow-2xl dark:border-teal-800 dark:bg-zinc-950"
        role="dialog"
        aria-labelledby="findings-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-teal-100 bg-gradient-to-r from-teal-600 via-violet-600 to-rose-500 px-5 py-4 text-white dark:border-teal-900">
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
            className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-violet-600 py-3 text-sm font-bold text-white hover:from-teal-500 hover:to-violet-500"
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
  const [checks, setChecks] = useState(() =>
    Object.fromEntries(CONSTRUCTABILITY_CHECK_MODULES.map((m) => [m.id, true]))
  );
  const [dragOver, setDragOver] = useState(false);
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [showFindings, setShowFindings] = useState(false);
  const [projectRef, setProjectRef] = useState('');

  const totalBytes = useMemo(() => files.reduce((s, f) => s + (f.size || 0), 0), [files]);
  const enabledChecks = useMemo(() => CONSTRUCTABILITY_CHECK_MODULES.filter((m) => checks[m.id]), [checks]);
  const progressPct = useMemo(() => {
    const n = CONSTRUCTABILITY_WORKFLOW_STEPS.length;
    if (running && activeStep >= 0) return Math.round(((activeStep + 0.5) / n) * 100);
    if (completedSteps > 0) return Math.round((completedSteps / n) * 100);
    return 0;
  }, [running, activeStep, completedSteps]);

  const mergeFiles = useCallback((list) => {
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
      return next;
    });
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    mergeFiles(e.dataTransfer?.files);
  };

  const toggleCheck = (id) => {
    setChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const canRun = files.length > 0 && enabledChecks.length > 0 && !running;

  const runReview = async () => {
    if (!canRun) return;
    setRunning(true);
    setCompletedSteps(0);
    setShowFindings(false);
    const n = CONSTRUCTABILITY_WORKFLOW_STEPS.length;
    for (let i = 0; i < n; i += 1) {
      setActiveStep(i);
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 650 + i * 120));
      setCompletedSteps(i + 1);
    }
    setRunning(false);
    setActiveStep(-1);
    setShowFindings(true);
    toast.success('Constructability review complete (UI preview).');
  };

  const clearFiles = () => setFiles([]);

  return (
    <div className="mx-auto w-full max-w-[min(100%,92rem)] space-y-6 pb-10">
      <section className="overflow-hidden rounded-2xl border border-teal-200/70 bg-white shadow-lg dark:border-teal-900/50 dark:bg-zinc-950">
        <div className="relative border-b border-teal-100/80 px-5 py-5 dark:border-teal-900/40 sm:px-7 sm:py-6">
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-500/[0.06] via-violet-500/[0.04] to-rose-500/[0.05] dark:from-teal-600/10 dark:via-violet-600/10 dark:to-rose-600/10"
            aria-hidden
          />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 via-violet-600 to-rose-500 text-white shadow-md">
                <HardHat className="h-6 w-6" aria-hidden />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400">
                  EPC constructability intelligence
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
                  AI Constructability Review
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-zinc-400">
                  Reviews layouts and models for site buildability — access, lifting, welding, maintenance, and
                  brownfield constraints before IFC.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-teal-300/60 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-200">
                Beyond clash detection
              </span>
              <span className="rounded-full border border-violet-300/60 bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-800 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-200">
                {enabledChecks.length} check modules
              </span>
            </div>
          </div>
        </div>

        <div
          className="border-b border-neutral-200/80 bg-gradient-to-r from-teal-50/50 via-white to-violet-50/40 px-4 py-3 dark:border-zinc-800 dark:from-teal-950/20 dark:via-zinc-950 dark:to-violet-950/20 sm:px-6"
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
                        ? 'w-full bg-gradient-to-r from-teal-500 to-emerald-500'
                        : active
                          ? 'w-full bg-gradient-to-r from-violet-500 to-rose-500 motion-safe:animate-pulse'
                          : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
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
                placeholder="e.g. Refinery expansion — Area 12"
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
                  ? 'border-violet-500 bg-violet-50/80 dark:border-violet-400 dark:bg-violet-950/40'
                  : 'border-teal-300/80 bg-teal-50/30 dark:border-teal-700 dark:bg-teal-950/20'
              }`}
            >
              <Paperclip className="mx-auto mb-3 h-10 w-10 text-teal-600 dark:text-teal-400" aria-hidden />
              <span className="text-base font-semibold text-neutral-800 dark:text-zinc-100">Upload review package</span>
              <span className="mt-2 max-w-md text-sm text-neutral-500 dark:text-zinc-500">
                PDF, DWG, 3D exports, isometrics, lifting plans — drag files or browse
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
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:from-teal-500 hover:to-violet-500"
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
              <p className="text-xs text-neutral-500 dark:text-zinc-500">Select what the review should emphasize.</p>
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
                            ? 'border-teal-400/60 bg-gradient-to-r from-teal-50/80 to-violet-50/50 dark:border-teal-700 dark:from-teal-950/30 dark:to-violet-950/20'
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

            <div className="rounded-xl border border-violet-200/80 bg-gradient-to-br from-violet-50/80 to-teal-50/50 p-4 dark:border-violet-800/50 dark:from-violet-950/30 dark:to-teal-950/20">
              <div className="flex items-start gap-2">
                <Sparkles className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" aria-hidden />
                <div>
                  <p className="text-sm font-bold text-neutral-900 dark:text-zinc-100">Clash vs constructability</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-zinc-400">
                    Clash tools ask if objects intersect. This engine asks whether people can build, weld, operate,
                    maintain, and remove equipment safely on site.
                  </p>
                </div>
              </div>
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 via-violet-600 to-rose-500 px-5 py-4 text-base font-bold text-white shadow-lg shadow-teal-900/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {running ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                  Running constructability review…
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" aria-hidden />
                  Run constructability review
                </>
              )}
            </button>

            {completedSteps === CONSTRUCTABILITY_WORKFLOW_STEPS.length && !running ? (
              <button
                type="button"
                onClick={() => setShowFindings(true)}
                className="w-full rounded-lg border-2 border-emerald-600/50 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                View last findings preview
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Value highlights">
        {[
          { label: 'Site rework risk', value: 'Early flag', tone: 'teal' },
          { label: 'Constructability effort', value: '40–70% save', tone: 'violet' },
          { label: 'Brownfield planning', value: 'High impact', tone: 'rose' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-zinc-500">{item.label}</p>
            <p
              className={`mt-1 text-lg font-bold ${
                item.tone === 'teal'
                  ? 'text-teal-700 dark:text-teal-300'
                  : item.tone === 'violet'
                    ? 'text-violet-700 dark:text-violet-300'
                    : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {showFindings ? (
        <FindingsPanel findings={CONSTRUCTABILITY_DEMO_FINDINGS} onClose={() => setShowFindings(false)} />
      ) : null}
    </div>
  );
}
