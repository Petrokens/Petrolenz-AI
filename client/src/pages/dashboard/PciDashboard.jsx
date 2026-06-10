import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  Gauge,
  LineChart,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { PCI_REPORTS, PCI_WORKSPACE } from '@/lib/dashboardPaths';
import {
  PCI_ANALYSIS_MODES,
  PCI_DATA_INPUTS,
  PCI_EPC_AREAS,
  PCI_PROJECT_TYPES,
} from '@/config/pciConfig';

const CAPABILITIES = [
  {
    icon: Gauge,
    title: 'Project status assessment',
    detail: 'Engineering, procurement, construction, commissioning — planned vs actual variance.',
  },
  {
    icon: Target,
    title: 'Critical path intelligence',
    detail: 'Float erosion, near-critical activities, and emerging path threats.',
  },
  {
    icon: TrendingUp,
    title: 'Progress validation',
    detail: 'Challenge claimed progress against physical achievements and earned value.',
  },
  {
    icon: BarChart3,
    title: 'Earned value analysis',
    detail: 'SPI, CPI, schedule and cost variance with management implications.',
  },
  {
    icon: LineChart,
    title: 'Forecasting',
    detail: 'Best, most likely, and worst-case completion across EPC phases.',
  },
  {
    icon: CalendarClock,
    title: 'Recovery planning',
    detail: 'Fast-track, re-sequence, resource options with schedule gain and cost impact.',
  },
];

const PHILOSOPHY = [
  'Validate claimed progress',
  'Challenge reported status',
  'Identify hidden delays',
  'Protect critical path',
  'Forecast realistically',
  'Recommend recovery',
  'Facts vs assumptions',
];

export default function PciDashboard() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,80rem)] space-y-8 pb-12">
      <header className="relative overflow-hidden rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 p-6 shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/40 dark:via-zinc-950 dark:to-teal-950/30 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              <Gauge className="h-3.5 w-3.5" aria-hidden />
              Module 07 · Project Controls Intelligence
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
              PCI module dashboard
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-zinc-400">
              Advanced EPC project controls intelligence — schedule, cost, progress, productivity, forecasting,
              and recovery across oil & gas, refinery, LNG, offshore, petrochemical, power, marine, infrastructure,
              and industrial EPC projects.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link
              to={PCI_WORKSPACE}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Open controls workspace
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to={PCI_REPORTS}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:border-emerald-400 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-200"
            >
              Stored analyses
            </Link>
          </div>
        </div>
      </header>

      <section aria-label="Module metrics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Analysis modes', value: PCI_ANALYSIS_MODES.length, sub: 'Status to recovery' },
          { label: 'EPC areas', value: PCI_EPC_AREAS.length, sub: 'Lifecycle coverage' },
          { label: 'Project types', value: PCI_PROJECT_TYPES.length, sub: 'Industry sectors' },
          { label: 'Workspace', value: 'Ready', sub: 'Controls online' },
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
          <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Project controls capabilities</h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-zinc-400">
            Full 10-step analysis methodology from status assessment through recovery and readiness.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
              <article
                key={title}
                className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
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
            <ul className="mt-3 space-y-2">
              {PCI_ANALYSIS_MODES.map((mode) => (
                <li
                  key={mode.id}
                  className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2 dark:border-emerald-900/50 dark:bg-emerald-950/20"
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
              {PCI_DATA_INPUTS.map((item) => (
                <li key={item} className="text-xs text-neutral-600 dark:text-zinc-400">
                  · {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Controls philosophy</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PHILOSOPHY.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-emerald-300/80 bg-emerald-50/30 p-6 text-center dark:border-emerald-800 dark:bg-emerald-950/20">
        <p className="text-sm font-semibold text-neutral-900 dark:text-zinc-100">Start a project controls analysis</p>
        <p className="mx-auto mt-1 max-w-lg text-xs text-neutral-600 dark:text-zinc-400">
          Attach schedules, progress reports, cost data, or registers. PCI will validate progress, analyze critical
          path, perform earned value, forecast completion, and recommend recovery actions.
        </p>
        <Link
          to={PCI_WORKSPACE}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          Launch controls workspace
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
