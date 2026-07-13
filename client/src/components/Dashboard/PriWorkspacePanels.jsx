import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  CloudUpload,
  FileText,
  Loader2,
  Radar,
  RotateCcw,
  ShieldAlert,
  X,
  Zap,
} from 'lucide-react';
import { PRI_ANALYSIS_MODES, PRI_QUICK_PROMPTS, PRI_RISK_DOMAINS } from '@/config/priConfig';

const HEALTH_AREAS = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
  { id: 'cost', label: 'Cost' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'commissioning', label: 'Commissioning' },
];

const LOOKAHEAD = [
  { days: 30, label: '30-day' },
  { days: 60, label: '60-day' },
  { days: 90, label: '90-day' },
];

const SEVERITY_LEGEND = [
  { label: 'Critical', range: '90–100', className: 'bg-red-600 text-white' },
  { label: 'High', range: '70–89', className: 'bg-orange-500 text-white' },
  { label: 'Medium', range: '40–69', className: 'bg-amber-400 text-amber-950' },
  { label: 'Low', range: '0–39', className: 'bg-emerald-500 text-white' },
];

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

export function PriCommandHeader({ projectType, onProjectTypeChange, projectTypes, hasBriefing, onReset }) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-rose-200/80 bg-white px-5 py-4 text-neutral-900 shadow-sm dark:border-rose-900/40 dark:bg-zinc-950 dark:text-white sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.12),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.18),transparent_55%)]" aria-hidden />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 shadow-inner dark:border-rose-500/30 dark:bg-rose-600/20">
            <Radar className="h-6 w-6 text-rose-600 dark:text-rose-300" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-rose-600 dark:text-rose-300/90">PRI · Risk command center</p>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">Early warning & predictive intelligence</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="pri-project-type">
            Project type
          </label>
          <select
            id="pri-project-type"
            value={projectType}
            onChange={(e) => onProjectTypeChange(e.target.value)}
            className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-neutral-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20 dark:border-white/15 dark:bg-white/10 dark:text-white dark:focus:border-rose-400/60 dark:focus:ring-rose-500/30"
          >
            {projectTypes.map((t) => (
              <option key={t} value={t} className="text-neutral-900">
                {t}
              </option>
            ))}
          </select>
          {hasBriefing ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Reset session
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function PriHealthRadar({ hasAnalysis }) {
  return (
    <section
      aria-label="Project health radar"
      className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
          Health radar
        </p>
        <span className="text-[10px] font-medium text-neutral-400 dark:text-zinc-600">
          {hasAnalysis ? 'Updated from latest briefing' : 'Awaiting first scan'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {HEALTH_AREAS.map((area) => (
          <div
            key={area.id}
            className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border border-neutral-100 bg-neutral-50/80 px-2 py-3 text-center dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <p className="w-full break-words text-[10px] font-semibold uppercase leading-tight tracking-wide text-neutral-500 dark:text-zinc-500">
              {area.label}
            </p>
            <span
              className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                hasAnalysis
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'bg-neutral-200 text-neutral-500 dark:bg-zinc-800 dark:text-zinc-500'
              }`}
            >
              {hasAnalysis ? 'Review' : '—'}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {SEVERITY_LEGEND.map((s) => (
          <span
            key={s.label}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${s.className}`}
          >
            {s.label}
            <span className="opacity-80">{s.range}</span>
          </span>
        ))}
      </div>
    </section>
  );
}

export function PriLookaheadStrip({ hasAnalysis }) {
  return (
    <section
      aria-label="Predictive lookahead"
      className="grid gap-2 sm:grid-cols-3"
    >
      {LOOKAHEAD.map(({ days, label }) => (
        <div
          key={days}
          className="flex items-center gap-3 rounded-xl border border-dashed border-rose-200/80 bg-gradient-to-br from-rose-50/50 to-orange-50/30 px-4 py-3 dark:border-rose-900/40 dark:from-rose-950/20 dark:to-orange-950/10"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-600/10 text-rose-600 dark:text-rose-400">
            <CalendarClock className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-neutral-900 dark:text-zinc-100">{label} horizon</p>
            <p className="text-[10px] text-neutral-500 dark:text-zinc-500">
              {hasAnalysis ? 'See briefing for predicted threats' : 'Run analysis to populate'}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

export function PriModeStrip({ mode, onModeChange }) {
  return (
    <section aria-label="Analysis mode" className="rounded-2xl border border-neutral-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
      <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
        Analysis framework
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {PRI_ANALYSIS_MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onModeChange(m.id)}
              className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                active
                  ? 'border-rose-500 bg-gradient-to-br from-rose-600 to-orange-600 text-white shadow-md'
                  : 'border-neutral-200 bg-neutral-50 hover:border-rose-300 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-rose-800'
              }`}
            >
              <p className={`text-xs font-bold ${active ? 'text-white' : 'text-neutral-900 dark:text-zinc-100'}`}>
                {m.label}
              </p>
              <p className={`mt-0.5 max-w-[11rem] text-[10px] ${active ? 'text-white/80' : 'text-neutral-500 dark:text-zinc-500'}`}>
                {m.hint}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function PriIntakePanel({
  domain,
  onDomainChange,
  attachments,
  uploading,
  dragActive,
  onDragActive,
  onProcessFiles,
  fileInputRef,
  onRemoveFile,
  onQuickScan,
  loading,
}) {
  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
      <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
          Risk domain filter
        </p>
        <div className="mt-3 grid gap-1.5">
          {PRI_RISK_DOMAINS.map((d) => {
            const active = domain === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onDomainChange(d.id)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                  active
                    ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
                    : 'border-transparent bg-neutral-50 text-neutral-700 hover:border-neutral-200 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {d.label}
                {active ? <ChevronRight className="h-3.5 w-3.5 opacity-70" aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
          <Zap className="h-3 w-3 text-amber-500" aria-hidden />
          Quick risk scans
        </p>
        <div className="mt-3 space-y-2">
          {PRI_QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => onQuickScan(prompt)}
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-left text-[11px] font-medium leading-snug text-neutral-800 transition hover:border-rose-300 hover:bg-rose-50/50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-rose-800"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
          Evidence intake
        </p>
        <label
          className={`mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragActive
              ? 'border-rose-500 bg-rose-50/60 dark:border-rose-500 dark:bg-rose-950/30'
              : 'border-neutral-200 hover:border-rose-300 dark:border-zinc-700 dark:hover:border-rose-700'
          }`}
          onDragEnter={(e) => {
            e.preventDefault();
            onDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (e.currentTarget.contains(e.relatedTarget)) return;
            onDragActive(false);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onDragActive(false);
            onProcessFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.xer,.xml"
            multiple
            className="sr-only"
            disabled={uploading}
            onChange={(e) => onProcessFiles(e.target.files)}
          />
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-rose-600" aria-hidden />
          ) : (
            <CloudUpload className="h-7 w-7 text-rose-600" aria-hidden />
          )}
          <span className="text-xs font-semibold text-neutral-800 dark:text-zinc-200">
            {uploading ? 'Ingesting evidence…' : 'Drop project evidence'}
          </span>
          <span className="text-[10px] text-neutral-500">MDR, schedules, procurement, cost, site reports</span>
        </label>

        {attachments.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {attachments.map((file) => (
              <li
                key={file.id}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-2 dark:border-zinc-700 dark:bg-zinc-900"
              >
                <FileText className="h-4 w-4 shrink-0 text-rose-600" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-neutral-900 dark:text-zinc-100">{file.name}</p>
                  <p className="text-[10px] text-neutral-500">{formatBytes(file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  className="rounded p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700 dark:hover:bg-zinc-800"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-center text-[10px] text-neutral-400 dark:text-zinc-600">No evidence loaded</p>
        )}
      </section>
    </aside>
  );
}

export function PriBriefingPanel({ messages, loading, modeLabel, domainLabel }) {
  const userScans = messages.filter((m) => m.role === 'user');
  const latestBriefing = [...messages].reverse().find((m) => m.role === 'assistant');
  const isWelcomeOnly = userScans.length === 0;

  return (
    <section className="flex min-h-[28rem] flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/80 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden />
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-zinc-100">Risk intelligence briefing</p>
            <p className="text-[10px] text-neutral-500 dark:text-zinc-500">
              {domainLabel} · {modeLabel}
            </p>
          </div>
        </div>
        {loading ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
            Scanning
          </span>
        ) : null}
      </div>

      {userScans.length > 0 ? (
        <div className="border-b border-neutral-100 bg-white px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-neutral-400">Scan history</p>
          <div className="flex flex-wrap gap-2">
            {userScans.map((scan, i) => (
              <span
                key={`${scan.timestamp}-${i}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[10px] font-medium text-neutral-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" aria-hidden />
                <span className="line-clamp-2">{scan.content}</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto p-5 sm:p-6">
        {isWelcomeOnly && !loading ? (
          <div className="flex h-full min-h-[16rem] flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-gradient-to-b from-rose-50/40 to-transparent px-6 py-12 text-center dark:border-rose-900/50 dark:from-rose-950/20">
            <Radar className="mb-4 h-12 w-12 text-rose-400/80" aria-hidden />
            <p className="text-sm font-bold text-neutral-900 dark:text-zinc-100">No risk briefing yet</p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-zinc-500">
              Load project evidence, pick an analysis mode, and run a quick scan or enter a command below. PRI will
              deliver health scores, top risks, cascade impacts, and management actions not generic status reporting.
            </p>
          </div>
        ) : (
          <article className="prose prose-sm max-w-none dark:prose-invert">
            <div className="rounded-xl border border-rose-100 bg-gradient-to-br from-rose-50/30 via-white to-orange-50/20 p-5 dark:border-rose-900/30 dark:from-rose-950/10 dark:via-zinc-950 dark:to-orange-950/10">
              {loading && !latestBriefing?.content?.startsWith('⚠️') ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-3 w-1/3 rounded bg-rose-200/60 dark:bg-rose-900/40" />
                  <div className="h-3 w-full rounded bg-neutral-200 dark:bg-zinc-800" />
                  <div className="h-3 w-5/6 rounded bg-neutral-200 dark:bg-zinc-800" />
                  <div className="h-3 w-4/6 rounded bg-neutral-200 dark:bg-zinc-800" />
                </div>
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800 dark:text-zinc-200">
                  {latestBriefing?.content}
                </p>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

export function PriCommandBar({ input, onInputChange, onSubmit, loading }) {
  return (
    <div className="rounded-2xl border border-rose-200/80 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-950">
      <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400/90">Risk command</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-rose-500/80 dark:text-rose-400/70">
            pri&gt;
          </span>
          <input
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            disabled={loading}
            placeholder="Run risk scan e.g. top 20 risks, 90-day forecast, cascade on long-lead procurement…"
            className="w-full rounded-xl border border-rose-200/80 bg-neutral-50 py-3 pl-12 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-rose-500/50"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          Run scan
        </button>
      </form>
    </div>
  );
}
