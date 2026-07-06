import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardCheck,
  FileStack,
  HardHat,
  MessageSquare,
  Shield,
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
    title: 'Construction and commissioning',
    detail: 'Method statements, site queries, startup readiness, and system completion guidance.',
  },
  {
    icon: Shield,
    title: 'Safety and codes',
    detail: 'ASME, API, IEC, ISO, NFPA, and multidisciplinary coordination across the EPC lifecycle.',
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
    <div className="w-full space-y-8 pb-12">
      <header className="rounded-2xl border border-[#e5eaf2] bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a8794] dark:text-zinc-500">
              Module 06 · Engineering Copilot Intelligence
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50 sm:text-3xl">
              ECI module dashboard
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5a6b7d] dark:text-zinc-400">
              Multidisciplinary engineering intelligence for process, mechanical, piping, civil, electrical,
              instrumentation, HSE, procurement, construction, and commissioning across oil and gas, refinery,
              LNG, petrochemical, offshore, power, and industrial facilities.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link
              to={ECI_WORKSPACE}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a47b8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153a9a]"
            >
              Open engineering workspace
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to={ECI_REPORTS}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dbe4f0] bg-white px-5 py-3 text-sm font-semibold text-[#0c2340] transition hover:border-[#1a47b8]/40 hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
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
          { label: 'Workspace', value: 'Ready', sub: 'Session available' },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-[#e5eaf2] bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7a8794]">{m.label}</p>
            <p className="mt-1 text-2xl font-bold text-[#0c2340] dark:text-zinc-50">{m.value}</p>
            <p className="mt-0.5 text-[11px] text-[#7a8794] dark:text-zinc-500">{m.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-lg font-bold text-[#0c2340] dark:text-zinc-50">Engineering capabilities</h2>
          <p className="mt-1 text-sm text-[#5a6b7d] dark:text-zinc-400">
            Full EPC lifecycle support from design basis through operations and maintenance.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
              <article
                key={title}
                className="rounded-xl border border-[#e5eaf2] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="inline-flex rounded-lg bg-[#eef2f7] p-2 text-[#1a47b8] dark:bg-zinc-900 dark:text-blue-300">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-bold text-[#0c2340] dark:text-zinc-100">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5a6b7d] dark:text-zinc-400">{detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#e5eaf2] bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-[#0c2340] dark:text-zinc-50">Response modes</h2>
            <ul className="mt-3 space-y-2">
              {ECI_RESPONSE_MODES.map((mode) => (
                <li
                  key={mode.id}
                  className="rounded-lg border border-[#eef2f7] bg-[#f8fafc] px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <p className="text-xs font-semibold text-[#0c2340] dark:text-zinc-100">{mode.label}</p>
                  <p className="text-[10px] text-[#7a8794] dark:text-zinc-500">{mode.hint}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#e5eaf2] bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-sm font-bold text-[#0c2340] dark:text-zinc-50">Engineering philosophy</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PHILOSOPHY.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-[#dbe4f0] bg-[#f8fafc] px-2.5 py-1 text-[10px] font-semibold text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5eaf2] bg-[#f8fafc] p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
        <p className="text-sm font-semibold text-[#0c2340] dark:text-zinc-100">Start an engineering session</p>
        <p className="mx-auto mt-1 max-w-lg text-xs text-[#5a6b7d] dark:text-zinc-400">
          Attach deliverables, select discipline and mode, and receive structured engineering guidance with
          technical analysis, risks, discipline impacts, and recommendations.
        </p>
        <Link
          to={ECI_WORKSPACE}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1a47b8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153a9a]"
        >
          Open engineering workspace
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
