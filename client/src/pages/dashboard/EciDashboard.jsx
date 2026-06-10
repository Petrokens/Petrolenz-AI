import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Brain,
  ClipboardCheck,
  FileStack,
  HardHat,
  MessageSquare,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ECI_REPORTS, ECI_WORKSPACE } from '@/lib/dashboardPaths';
import {
  ECI_DISCIPLINES,
  ECI_PROJECT_TYPES,
  ECI_RESPONSE_MODES,
} from '@/config/eciConfig';

const CAPABILITIES = [
  {
    icon: ClipboardCheck,
    title: 'Engineering review',
    detail: 'Technical accuracy, code compliance, completeness, constructability, and safety.',
  },
  {
    icon: MessageSquare,
    title: 'Decision support',
    detail: 'Options, risks, cost, schedule, operability, and maintainability implications.',
  },
  {
    icon: Wrench,
    title: 'Troubleshooting',
    detail: 'Root cause analysis, verification methods, mitigation, and permanent fixes.',
  },
  {
    icon: FileStack,
    title: 'Deliverable generation',
    detail: 'Reports, technical notes, TBE/TQ drafts, method statements, and commissioning procedures.',
  },
  {
    icon: HardHat,
    title: 'Construction & commissioning',
    detail: 'Method statements, site queries, startup readiness, and system completion guidance.',
  },
  {
    icon: Shield,
    title: 'Safety & codes',
    detail: 'ASME, API, IEC, ISO, NFPA, and multidisciplinary coordination across EPC lifecycle.',
  },
];

const PHILOSOPHY = [
  'Technically correct',
  'Safe',
  'Constructible',
  'Operable',
  'Maintainable',
  'Code compliant',
  'Executable on real projects',
];

export default function EciDashboard() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,80rem)] space-y-8 pb-12">
      <header className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 p-6 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/40 dark:via-zinc-950 dark:to-blue-950/30 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-400/15 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-700 dark:text-indigo-400">
              <Brain className="h-3.5 w-3.5" aria-hidden />
              Module 06 · Engineering Copilot Intelligence
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
              ECI module dashboard
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-zinc-400">
              Standalone multidisciplinary EPC copilot — separate from QA/QC. Supports process, mechanical,
              piping, civil, electrical, I&C, HSE, procurement, construction, and commissioning across oil & gas,
              refinery, LNG, petrochemical, offshore, power, and industrial facilities.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link
              to={ECI_WORKSPACE}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Open copilot workspace
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to={ECI_REPORTS}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-900 transition hover:border-indigo-400 dark:border-indigo-800 dark:bg-zinc-900 dark:text-indigo-200"
            >
              Stored sessions
            </Link>
          </div>
        </div>
      </header>

      <section aria-label="Module metrics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Disciplines', value: ECI_DISCIPLINES.length, sub: 'EPC coverage' },
          { label: 'Response modes', value: ECI_RESPONSE_MODES.length, sub: 'Review to deliverable' },
          { label: 'Project types', value: ECI_PROJECT_TYPES.length, sub: 'Industry sectors' },
          { label: 'Workspace', value: 'Ready', sub: 'Copilot online' },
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
          <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Engineering capabilities</h2>
          <p className="mt-1 text-sm text-neutral-600 dark:text-zinc-400">
            Full EPC lifecycle support from design basis through operations and maintenance.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
              <article
                key={title}
                className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="inline-flex rounded-lg bg-indigo-50 p-2 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-bold text-neutral-900 dark:text-zinc-100">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-zinc-400">{detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Response modes</h2>
            <ul className="mt-3 space-y-2">
              {ECI_RESPONSE_MODES.map((mode) => (
                <li
                  key={mode.id}
                  className="rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2 dark:border-indigo-900/50 dark:bg-indigo-950/20"
                >
                  <p className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">{mode.label}</p>
                  <p className="text-[10px] text-neutral-500 dark:text-zinc-500">{mode.hint}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-zinc-50">Engineering philosophy</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PHILOSOPHY.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-indigo-300/80 bg-indigo-50/30 p-6 text-center dark:border-indigo-800 dark:bg-indigo-950/20">
        <p className="text-sm font-semibold text-neutral-900 dark:text-zinc-100">Start an engineering session</p>
        <p className="mx-auto mt-1 max-w-lg text-xs text-neutral-600 dark:text-zinc-400">
          Attach deliverables, select discipline and mode, and receive structured ECI responses with executive
          summary, technical analysis, risks, discipline impacts, and recommendations.
        </p>
        <Link
          to={ECI_WORKSPACE}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          Launch copilot workspace
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
