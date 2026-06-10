import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  GitBranch,
  Radar,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { PRI_REPORTS, PRI_WORKSPACE } from '@/lib/dashboardPaths';
import {
  PRI_ANALYSIS_MODES,
  PRI_DATA_INPUTS,
  PRI_PROJECT_TYPES,
  PRI_RISK_DOMAINS,
} from '@/config/priConfig';

const CAPABILITIES = [
  {
    icon: Radar,
    title: 'Early warning system',
    detail: 'Predict schedule, cost, engineering, procurement, and commissioning risks before impact.',
  },
  {
    icon: AlertTriangle,
    title: 'Top 20 risk ranking',
    detail: 'Severity, probability, and impact scoring with AI risk classification.',
  },
  {
    icon: GitBranch,
    title: 'Risk cascade analysis',
    detail: 'Root cause → downstream effect → financial and schedule implications.',
  },
  {
    icon: TrendingDown,
    title: 'Delay & cost prediction',
    detail: 'Completion date probability, overrun forecast, and high-risk packages.',
  },
  {
    icon: ShieldAlert,
    title: 'Hidden risk detection',
    detail: 'Surface risks not yet visible in status reports or dashboards.',
  },
  {
    icon: Zap,
    title: 'Management action plan',
    detail: 'Prioritized mitigation actions with owners, due dates, and priorities.',
  },
];

const PHILOSOPHY = [
  'Predict — don’t just report',
  'Find hidden risks',
  'Map cascade impacts',
  '30 / 60 / 90 day outlook',
  'EPC integrated view',
  'Mitigation focused',
  'Director-level lens',
];

export default function PriDashboard() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,80rem)] space-y-8 pb-12">
      <header className="relative overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-br from-rose-50/90 via-white to-orange-50/70 p-6 shadow-sm dark:border-rose-900/50 dark:from-rose-950/40 dark:via-zinc-950 dark:to-orange-950/30 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-rose-400/15 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-700 dark:text-rose-400">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden />
              Module 08 · Project Risk Intelligence
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
              PRI module dashboard
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-zinc-400">
              Advanced EPC project risk prediction and early warning — identify schedule, cost, engineering,
              procurement, construction, commissioning, contract, vendor, and HSE risks before they impact
              oil & gas, LNG, refinery, petrochemical, offshore, power, and industrial projects.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link
              to={PRI_WORKSPACE}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Open risk workspace
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to={PRI_REPORTS}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-900 transition hover:border-rose-400 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-200"
            >
              Stored risk reports
            </Link>
          </div>
        </div>
      </header>

      <section aria-label="Module metrics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Analysis modes', value: PRI_ANALYSIS_MODES.length, sub: 'Health to predictive' },
          { label: 'Risk domains', value: PRI_RISK_DOMAINS.length, sub: 'EPC lifecycle' },
          { label: 'Project types', value: PRI_PROJECT_TYPES.length, sub: 'Industry sectors' },
          { label: 'Workspace', value: 'Ready', sub: 'Risk engine online' },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-500">{m.label}</p>
            <p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-zinc-50">{m.value}</p>
            <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-zinc-500">{m.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Risk intelligence capabilities</h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-zinc-400">
            Seven-step analysis framework from health assessment through predictive early warning.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
              <article
                key={title}
                className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="inline-flex rounded-lg bg-rose-50 p-2 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-bold text-neutral-900 dark:text-zinc-100">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-zinc-400">{detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Analysis modes</h2>
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {PRI_ANALYSIS_MODES.map((mode) => (
                <li
                  key={mode.id}
                  className="rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2 dark:border-rose-900/50 dark:bg-rose-950/20"
                >
                  <p className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">{mode.label}</p>
                  <p className="text-[10px] text-neutral-500 dark:text-zinc-500">{mode.hint}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Supported inputs</h2>
            <ul className="mt-3 space-y-1.5">
              {PRI_DATA_INPUTS.map((item) => (
                <li key={item} className="text-xs text-neutral-600 dark:text-zinc-400">
                  · {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Risk philosophy</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PHILOSOPHY.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-rose-300/80 bg-rose-50/30 p-6 text-center dark:border-rose-800 dark:bg-rose-950/20">
        <p className="text-sm font-semibold text-neutral-900 dark:text-zinc-100">Start a risk intelligence session</p>
        <p className="mx-auto mt-1 max-w-lg text-xs text-neutral-600 dark:text-zinc-400">
          Attach project reports, schedules, or procurement data. PRI will predict risks, score severity, map
          cascades, and deliver a management action plan.
        </p>
        <Link
          to={PRI_WORKSPACE}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          Launch risk workspace
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
