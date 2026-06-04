import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardCheck,
  FileStack,
  Gauge,
  FileDiff,
  GitCompareArrows,
  HardHat,
  Layers,
  Loader2,
  Route,
  Settings,
  Shield,
} from 'lucide-react';
import { fetchReportDashboardStats } from '@/services/processReportService';
import {
  QA_QC_PROCESS,
  TBE_TQ_DASHBOARD,
  CROSS_DOC_DASHBOARD,
  CONSTRUCTABILITY_DASHBOARD,
  REVISION_IMPACT_DASHBOARD,
  MAIN_INFO,
  MAIN_SETTINGS,
  MAIN_SYSTEM_STATUS,
} from '@/lib/dashboardPaths';
import { BRAND_TAGLINE } from '@/lib/brandCopy';
import logop from '@/assets/Petrokens-favicon.png';

const PRODUCTS = [
  {
    id: 'qaqc',
    title: 'QA / QC',
    subtitle: 'Multi-discipline engineering assurance',
    description:
      'Upload project documents and generate structured QA/QC reports aligned to process, piping, mechanical, electrical, instrumentation, HVAC, telecom, HSE, civil & structural, and general deliverables.',
    to: QA_QC_PROCESS,
    icon: ClipboardCheck,
    badge: 'Workspace',
    highlights: ['Department-aware checklists', 'Document-to-report pipeline', 'Score & trend views'],
    topStripeClass: 'bg-[#0c2340]',
    iconWrapClass: 'bg-[#eceef1] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-200',
  },
  {
    id: 'tbe-tq',
    title: 'TBE & TQ',
    subtitle: 'Procurement & technical correspondence',
    description:
      'Evaluate bids and technical packages—upload enquiry documents, vendor proposals, tabulations, or correspondence and run the structured TBE & TQ engine.',
    to: TBE_TQ_DASHBOARD,
    icon: Route,
    badge: 'Workspace',
    highlights: ['Bid comparison workflows', 'TQ traceability', 'Package-ready outputs'],
    topStripeClass: 'bg-[#1e4d73]',
    iconWrapClass: 'bg-[#d9dde2]/90 text-[#0c2340] dark:bg-zinc-700/90 dark:text-zinc-100',
  },
  {
    id: 'cross-doc',
    title: 'Cross-Document Intelligence',
    subtitle: 'Engineering coordination across all documents',
    description:
      'Upload interconnected project documents and automatically detect mismatches, missing coordination, revision gaps, and hidden interdisciplinary issues — one engineering truth across P&ID, lists, isometrics, I&C, MTO, and vendor data.',
    to: CROSS_DOC_DASHBOARD,
    icon: GitCompareArrows,
    badge: 'Workspace',
    highlights: ['Tag & size consistency', 'Cross-discipline matrix', 'IDC-ready action tracker'],
    topStripeClass: 'bg-[#4c1d95]',
    iconWrapClass: 'bg-violet-50 text-violet-900 dark:bg-violet-950/50 dark:text-violet-200',
  },
  {
    id: 'constructability',
    title: 'Constructability Review',
    subtitle: 'Site buildability & maintenance intelligence',
    description: 'Upload drawings and run constructability checks with findings output.',
    to: CONSTRUCTABILITY_DASHBOARD,
    icon: HardHat,
    badge: 'Workspace',
    highlights: ['Document upload', 'Check modules', 'Findings report'],
    topStripeClass: 'bg-gradient-to-r from-teal-700 to-violet-700',
    iconWrapClass: 'bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200',
  },
  {
    id: 'revision-impact',
    title: 'Revision Impact Analyzer',
    subtitle: 'Change detection & cross-discipline impact',
    description: 'Compare revision packages and generate cross-discipline impact reports.',
    to: REVISION_IMPACT_DASHBOARD,
    icon: FileDiff,
    badge: 'Workspace',
    highlights: ['Revision compare', 'Discipline impact', 'Delta report'],
    topStripeClass: 'bg-gradient-to-r from-amber-600 to-indigo-700',
    iconWrapClass: 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200',
  },
];

const QUICK_LINKS = [
  { label: 'Settings', to: MAIN_SETTINGS, icon: Settings },
  { label: 'System status', to: MAIN_SYSTEM_STATUS, icon: Gauge },
  { label: 'About & info', to: MAIN_INFO, icon: Shield },
];

export default function MasterDashboard() {
  const navigate = useNavigate();
  const [reportStats, setReportStats] = useState({ qaqcTotal: null, tbeTqTotal: null, crossDocTotal: null });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stats = await fetchReportDashboardStats();
        if (active) setReportStats(stats);
      } catch {
        if (active) setReportStats({ qaqcTotal: 0, tbeTqTotal: 0, crossDocTotal: 0 });
      } finally {
        if (active) setStatsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  return (
    <div className="relative mx-auto max-w-6xl pb-10">
      <div
        className="pointer-events-none absolute -inset-x-4 -top-4 h-64 rounded-3xl bg-gradient-to-b from-[#dce4ee]/60 to-transparent dark:from-zinc-700/25 dark:to-transparent"
        aria-hidden
      />

      {/* Light header — logo navy typography on soft neutral (not dark fill) */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-[#d9dde2] bg-gradient-to-br from-white via-[#f8fafc] to-[#eef2f7] shadow-[0_8px_30px_rgba(12,35,64,0.08)] ring-1 ring-white/80 dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-[#0c0e14] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] dark:ring-zinc-800/80">
        <div
          className="pointer-events-none absolute -right-12 top-0 h-48 w-48 rounded-full bg-[#0c2340]/[0.06] blur-2xl dark:bg-sky-500/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-16 left-0 h-40 w-40 rounded-full bg-[#1e4d73]/[0.07] blur-2xl dark:bg-cyan-500/10"
          aria-hidden
        />
        <div className="relative flex flex-col gap-8 px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-9">
          <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex shrink-0 items-center justify-center rounded-2xl border border-[#d9dde2] bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
              <img src={logop} alt="PetroLenz" className="h-14 w-14 object-contain sm:h-16 sm:w-16" width={64} height={64} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5a6b7d] dark:text-zinc-400">Product hub</p>
              <h1 className="mt-1 font-serif text-3xl font-normal tracking-tight text-[#0c2340] sm:text-[2.125rem] sm:leading-tight dark:text-zinc-50">
                Choose your workspace
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4a5563] dark:text-zinc-400">
                {BRAND_TAGLINE}. Each workspace opens its own navigation and tools—stay inside one product at a
                time for a focused workflow.
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-xl border border-[#d9dde2] bg-white px-5 py-4 text-left shadow-sm sm:text-right dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a8794] dark:text-zinc-500">Today</p>
            <p className="mt-1 text-sm font-semibold text-[#0c2340] dark:text-zinc-200">{formattedDate}</p>
          </div>
        </div>
      </div>

      <section className="relative mb-10 grid gap-4 sm:grid-cols-3" aria-label="At a glance">
        <div className="flex items-center gap-4 rounded-xl border border-[#d9dde2] bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eceef1] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-200">
            <Layers className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-[#0c2340] dark:text-zinc-100">5</p>
            <p className="text-xs font-medium text-[#4a5563] dark:text-zinc-400">Active products</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-[#d9dde2] bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eceef1] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-200">
            <ClipboardCheck className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <p className="flex min-h-[2rem] items-center text-2xl font-semibold tabular-nums text-[#0c2340] dark:text-zinc-100">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#5a6b7d] dark:text-zinc-500" aria-label="Loading" />
              ) : (
                reportStats.qaqcTotal
              )}
            </p>
            <p className="text-xs font-medium text-[#4a5563] dark:text-zinc-400">QA/QC stored reports</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-[#d9dde2] bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eceef1] text-[#1e4d73] dark:bg-zinc-800 dark:text-sky-300">
            <FileStack className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <p className="flex min-h-[2rem] items-center text-2xl font-semibold tabular-nums text-[#0c2340] dark:text-zinc-100">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#5a6b7d] dark:text-zinc-500" aria-label="Loading" />
              ) : (
                reportStats.tbeTqTotal
              )}
            </p>
            <p className="text-xs font-medium text-[#4a5563] dark:text-zinc-400">TBE &amp; TQ stored reports</p>
          </div>
        </div>
      </section>

      <section className="relative space-y-5" aria-labelledby="products-heading">
        <h2 id="products-heading" className="sr-only">
          Products
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {PRODUCTS.map((product) => {
            const Icon = product.icon;
            return (
              <article
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#d9dde2] bg-white shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:shadow-lg dark:hover:shadow-black/30"
              >
                <div className={`h-1.5 w-full ${product.topStripeClass}`} aria-hidden />
                <div className="flex flex-1 flex-col border-t border-[#eef1f4] p-6 sm:p-7 dark:border-zinc-800/80">
                  <div className="flex gap-4 border-l-4 border-[#d9dde2] pl-4 dark:border-zinc-600">
                    <span
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-[#e2e8f0] dark:ring-zinc-700 ${product.iconWrapClass}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <span className="inline-block rounded border border-[#d9dde2] bg-[#f4f6f8] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                        {product.badge}
                      </span>
                      <h3 className="mt-2 font-serif text-xl font-normal tracking-tight text-[#0c2340] sm:text-2xl dark:text-zinc-50">
                        {product.title}
                      </h3>
                      <p className="text-sm font-medium text-[#4a5563] dark:text-zinc-400">{product.subtitle}</p>
                    </div>
                  </div>

                  <p className="mt-5 flex-1 text-sm leading-relaxed text-[#4a5563] dark:text-zinc-400">{product.description}</p>

                  <ul className="mt-6 space-y-2 border-t border-[#eef1f4] pt-5 dark:border-zinc-800/80">
                    {product.highlights.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 text-xs font-medium text-[#0c2340] sm:text-sm dark:text-zinc-200"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1e4d73] dark:bg-sky-500/80"
                          aria-hidden
                        />
                        {line}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => navigate(product.to)}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0c2340] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14324d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e4d73] sm:w-auto dark:bg-sky-700 dark:hover:bg-sky-600 dark:focus-visible:outline-sky-500"
                  >
                    Open workspace
                    <ArrowUpRight className="h-4 w-4 opacity-90" aria-hidden />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="relative mt-12 rounded-2xl border border-[#d9dde2] bg-[#f8fafc] p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5a6b7d] dark:text-zinc-500">
          Account &amp; platform
        </p>
        <nav className="flex flex-wrap gap-2" aria-label="Quick links">
          {QUICK_LINKS.map(({ label, to, icon: LinkIcon }) => (
            <button
              key={to}
              type="button"
              onClick={() => navigate(to)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d9dde2] bg-white px-3 py-2 text-xs font-medium text-[#0c2340] transition hover:border-[#0c2340]/25 hover:bg-[#f1f4f8] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
            >
              <LinkIcon className="h-3.5 w-3.5 text-[#1e4d73] dark:text-sky-400" aria-hidden />
              {label}
            </button>
          ))}
        </nav>
      </footer>
    </div>
  );
}
