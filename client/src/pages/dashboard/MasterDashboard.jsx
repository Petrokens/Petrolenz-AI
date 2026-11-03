import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminSidebarAccess } from '@/hooks/useAdminSidebarAccess';
import { MODULE_ACCESS_ITEMS } from '@/lib/adminSidebarAccess';
import {
  ArrowUpRight,
  ClipboardCheck,
  FileDiff,
  FileStack,
  Gauge,
  GitCompareArrows,
  HardHat,
  Layers,
  MessageSquare,
  Route,
  Settings,
  Shield,
  ShieldAlert,
  User,
} from 'lucide-react';
import { fetchReportDashboardStats } from '@/services/processReportService';
import {
  QA_QC_PROCESS,
  TBE_TQ_DASHBOARD,
  CROSS_DOC_DASHBOARD,
  CONSTRUCTABILITY_DASHBOARD,
  REVISION_IMPACT_DASHBOARD,
  ECI_DASHBOARD,
  PCI_DASHBOARD,
  PRI_DASHBOARD,
  MAIN_INFO,
  MAIN_SETTINGS,
  MAIN_SYSTEM_STATUS,
  MAIN_PROFILE,
} from '@/lib/dashboardPaths';
import { BRAND_TAGLINE } from '@/lib/brandCopy';
import {
  MetricCard,
  PlatformArchitectureViz,
  PlatformStatusBar,
  ProductCard,
  QuickLauncher,
  SystemModulesTable,
} from '@/components/Dashboard/MasterHubPanels';
import logop from '@/assets/petrolenz-favicon.png';

const PRODUCTS = [
  {
    id: 'qaqc',
    shortTitle: 'QA / QC',
    title: 'QA / QC',
    subtitle: 'Multi-discipline engineering assurance',
    description:
      'Structured QA/QC across process, piping, mechanical, electrical, instrumentation, HVAC, telecom, HSE, civil, and general deliverables.',
    to: QA_QC_PROCESS,
    icon: ClipboardCheck,
    badge: 'Module',
    category: 'Assurance',
    categoryClass: 'bg-[#eceef1] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-200',
    highlights: ['Checklists', 'Reports', 'Trends'],
    topStripeClass: 'bg-[#0c2340]',
    iconWrapClass: 'bg-[#eceef1] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-200',
    quickClass: 'border-[#d9dde2] bg-white hover:border-[#0c2340]/30 dark:border-zinc-700 dark:bg-zinc-900',
    ctaClass: 'bg-[#0c2340] hover:bg-[#14324d] dark:bg-[#0c2340]',
    reportKey: 'qaqcTotal',
  },
  {
    id: 'tbe-tq',
    shortTitle: 'TBE & TQ',
    title: 'TBE & TQ',
    subtitle: 'Procurement & technical correspondence',
    description: 'Bid evaluation, technical queries, vendor packages, and procurement-ready correspondence outputs.',
    to: TBE_TQ_DASHBOARD,
    icon: Route,
    badge: 'Module',
    category: 'Procurement',
    categoryClass: 'bg-sky-100 text-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
    highlights: ['Bid compare', 'TQ trace', 'Export'],
    topStripeClass: 'bg-[#1e4d73]',
    iconWrapClass: 'bg-sky-50 text-sky-900 dark:bg-sky-950/40 dark:text-sky-300',
    quickClass: 'border-sky-200 bg-sky-50/50 hover:border-sky-400 dark:border-sky-900 dark:bg-sky-950/30',
    ctaClass: 'bg-[#1e4d73] dark:bg-sky-700',
    reportKey: 'tbeTqTotal',
  },
  {
    id: 'cross-doc',
    shortTitle: 'Cross-Doc',
    title: 'Cross-Document Intelligence',
    subtitle: 'Interdisciplinary document coordination',
    description: 'Detect mismatches, revision gaps, and hidden coordination issues across P&ID, lists, isometrics, I&C, and vendor data.',
    to: CROSS_DOC_DASHBOARD,
    icon: GitCompareArrows,
    badge: 'Module',
    category: 'Coordination',
    categoryClass: 'bg-violet-100 text-violet-900 dark:bg-violet-950/50 dark:text-violet-300',
    highlights: ['Tag matrix', 'Graph', 'IDC actions'],
    topStripeClass: 'bg-[#4c1d95]',
    iconWrapClass: 'bg-violet-50 text-violet-900 dark:bg-violet-950/50 dark:text-violet-200',
    quickClass: 'border-violet-200 bg-violet-50/50 hover:border-violet-400 dark:border-violet-900 dark:bg-violet-950/30',
    ctaClass: 'bg-violet-700 dark:bg-violet-600',
    reportKey: 'crossDocTotal',
  },
  {
    id: 'constructability',
    shortTitle: 'Construct.',
    title: 'Constructability Review',
    subtitle: 'Site buildability & maintenance',
    description: 'Review layouts and models for access, lifting, welding, maintenance paths, and brownfield constraints.',
    to: CONSTRUCTABILITY_DASHBOARD,
    icon: HardHat,
    badge: 'Module',
    category: 'Execution',
    categoryClass: 'bg-teal-100 text-teal-900 dark:bg-teal-950/50 dark:text-teal-300',
    highlights: ['Access', 'Welding', 'Findings'],
    topStripeClass: 'bg-teal-700',
    iconWrapClass: 'bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200',
    quickClass: 'border-teal-200 bg-teal-50/50 hover:border-teal-400 dark:border-teal-900 dark:bg-teal-950/30',
    ctaClass: 'bg-teal-700 dark:bg-teal-600',
    reportKey: null,
  },
  {
    id: 'revision-impact',
    shortTitle: 'Rev. Impact',
    title: 'Revision Impact Analyzer',
    subtitle: 'Change detection & discipline impact',
    description: 'Compare revision packages and map cascading impact across drawings, MTO, procurement, and construction.',
    to: REVISION_IMPACT_DASHBOARD,
    icon: FileDiff,
    badge: 'Module',
    category: 'Change control',
    categoryClass: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300',
    highlights: ['Delta', 'Impact', 'Actions'],
    topStripeClass: 'bg-indigo-700',
    iconWrapClass: 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200',
    quickClass: 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950/30',
    ctaClass: 'bg-indigo-700 dark:bg-indigo-600',
    reportKey: null,
  },
  {
    id: 'eci',
    shortTitle: 'ECI',
    title: 'Engineering Copilot Intelligence',
    subtitle: 'Multidisciplinary EPC engineering assistant',
    description:
      'Advanced AI copilot across process, mechanical, piping, civil, electrical, I&C, HSE, procurement, construction, and commissioning with decision support, reviews, and deliverable generation.',
    to: ECI_DASHBOARD,
    icon: MessageSquare,
    badge: 'Module',
    category: 'Copilot',
    categoryClass: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300',
    highlights: ['Decision support', 'Reviews', 'Deliverables'],
    topStripeClass: 'bg-gradient-to-r from-indigo-600 to-blue-600',
    iconWrapClass: 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200',
    quickClass: 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950/30',
    ctaClass: 'bg-gradient-to-r from-indigo-600 to-blue-600',
    reportKey: null,
  },
  {
    id: 'pci',
    shortTitle: 'PCI',
    title: 'Project Controls Intelligence',
    subtitle: 'Schedule, cost & progress intelligence',
    description:
      'Advanced EPC project controls AI validate progress, analyze critical path, earned value, forecasting, productivity, and recovery across engineering, procurement, construction, and commissioning.',
    to: PCI_DASHBOARD,
    icon: Gauge,
    badge: 'Module',
    category: 'Controls',
    categoryClass: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
    highlights: ['EVA', 'Critical path', 'Recovery'],
    topStripeClass: 'bg-gradient-to-r from-emerald-600 to-teal-600',
    iconWrapClass: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200',
    quickClass: 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/30',
    ctaClass: 'bg-gradient-to-r from-emerald-600 to-teal-600',
    reportKey: null,
  },
  {
    id: 'pri',
    shortTitle: 'PRI',
    title: 'Project Risk Intelligence',
    subtitle: 'Risk prediction & early warning',
    description:
      'Advanced EPC project risk AI predict schedule, cost, engineering, procurement, construction, commissioning, contract, vendor, and HSE risks before impact. Top-20 ranking, cascade analysis, and management actions.',
    to: PRI_DASHBOARD,
    icon: ShieldAlert,
    badge: 'Module',
    category: 'Risk',
    categoryClass: 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-300',
    highlights: ['Early warning', 'Top 20 risks', 'Cascade'],
    topStripeClass: 'bg-gradient-to-r from-rose-600 to-orange-600',
    iconWrapClass: 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200',
    quickClass: 'border-rose-200 bg-rose-50/50 hover:border-rose-400 dark:border-rose-900 dark:bg-rose-950/30',
    ctaClass: 'bg-gradient-to-r from-rose-600 to-orange-600',
    reportKey: null,
  },
];

const PLATFORM_LINKS = [
  { label: 'Profile', to: MAIN_PROFILE, icon: User },
  { label: 'Settings', to: MAIN_SETTINGS, icon: Settings },
  { label: 'System status', to: MAIN_SYSTEM_STATUS, icon: Gauge },
  { label: 'About', to: MAIN_INFO, icon: Shield },
];

export default function MasterDashboard() {
  const navigate = useNavigate();
  const { canAccess, isMasterAdmin } = useAdminSidebarAccess();
  const [reportStats, setReportStats] = useState({ qaqcTotal: null, tbeTqTotal: null, crossDocTotal: null });
  const [statsLoading, setStatsLoading] = useState(true);

  const visibleProducts = useMemo(() => {
    const allowedIds = new Set(
      MODULE_ACCESS_ITEMS.filter((item) => canAccess(item.key)).map((item) => item.productId)
    );
    return PRODUCTS.filter((product) => allowedIds.has(product.id));
  }, [canAccess]);

  const visiblePlatformLinks = useMemo(
    () =>
      PLATFORM_LINKS.filter((link) => {
        if (link.to === MAIN_SYSTEM_STATUS) return isMasterAdmin;
        return true;
      }),
    [isMasterAdmin]
  );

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

  const totalStoredReports = useMemo(() => {
    if (statsLoading) return null;
    return (
      (Number(reportStats.qaqcTotal) || 0) +
      (Number(reportStats.tbeTqTotal) || 0) +
      (Number(reportStats.crossDocTotal) || 0)
    );
  }, [reportStats, statsLoading]);

  const open = (to) => navigate(to);

  return (
    <div className="relative mx-auto max-w-[min(100%,80rem)] space-y-8 pb-12">
      <div
        className="pointer-events-none absolute -inset-x-6 -top-6 h-72 rounded-[2rem] bg-gradient-to-b from-[#dce4ee]/70 via-[#eef2f7]/30 to-transparent dark:from-indigo-950/20 dark:to-transparent"
        aria-hidden
      />

      <header className="relative overflow-hidden rounded-2xl border border-[#d9dde2] bg-gradient-to-br from-white via-[#f8fafc] to-[#eef2f7] shadow-[0_12px_40px_rgba(12,35,64,0.08)] dark:border-dash-border dark:from-dash-surface dark:via-dash-surface dark:to-dash-bg">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#1a47b8]/10 blur-3xl dark:bg-sky-500/10" aria-hidden />
        <div className="relative grid gap-6 p-6 sm:grid-cols-12 sm:p-8">
          <div className="flex gap-4 sm:col-span-8">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#d9dde2] bg-white shadow-md dark:border-dash-border dark:bg-dash-surface-elevated">
              <img src={logop} alt="PetroLenz" className="h-12 w-12 object-contain" width={48} height={48} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5a6b7d] dark:text-dash-muted">
                Engineering intelligence platform
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0c2340] sm:text-3xl dark:text-dash-text">
                Product hub
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4a5563] dark:text-dash-muted">{BRAND_TAGLINE}</p>
              <div className="mt-4">
                <PlatformStatusBar />
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 sm:col-span-4">
            <div className="rounded-xl border border-[#d9dde2] bg-white/90 p-4 shadow-sm backdrop-blur dark:border-dash-border dark:bg-dash-surface-elevated/90">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a8794]">Session</p>
              <p className="mt-1 text-sm font-semibold text-[#0c2340] dark:text-dash-text">{formattedDate}</p>
              <p className="mt-2 font-mono text-[10px] text-[#7a8794] dark:text-dash-muted">INSTANCE · PRODUCTION UI</p>
            </div>
            {visibleProducts[0] ? (
              <button
                type="button"
                onClick={() => open(visibleProducts[0].to)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0c2340] to-[#1e4d73] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden />
                Start {visibleProducts[0].shortTitle}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <section aria-label="Platform metrics" className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <MetricCard
          label="Active modules"
          value={visibleProducts.length}
          sub="Workspaces"
          icon={Layers}
          tone="text-[#0c2340] bg-[#eceef1] dark:bg-zinc-800 dark:text-zinc-200"
          loading={false}
        />
        <MetricCard
          label="QA/QC reports"
          value={reportStats.qaqcTotal}
          sub="Stored"
          icon={ClipboardCheck}
          tone="text-[#0c2340] bg-[#eceef1] dark:bg-zinc-800 dark:text-zinc-200"
          loading={statsLoading}
        />
        <MetricCard
          label="TBE & TQ reports"
          value={reportStats.tbeTqTotal}
          sub="Stored"
          icon={FileStack}
          tone="text-sky-800 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-300"
          loading={statsLoading}
        />
        <MetricCard
          label="Cross-doc reports"
          value={reportStats.crossDocTotal}
          sub="Stored"
          icon={GitCompareArrows}
          tone="text-violet-800 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-300"
          loading={statsLoading}
        />
        <MetricCard
          label="Total reports"
          value={totalStoredReports}
          sub="All modules"
          icon={FileStack}
          tone="text-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300"
          loading={statsLoading}
        />
        <MetricCard
          label="Platform"
          value="Online"
          sub="All systems ready"
          icon={Gauge}
          tone="text-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300"
          loading={false}
        />
      </section>

      <QuickLauncher products={visibleProducts} onOpen={open} />

      <div className="relative grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <PlatformArchitectureViz products={visibleProducts} onOpen={open} />
        </div>
        <div className="xl:col-span-7">
          <SystemModulesTable products={visibleProducts} onOpen={open} />
        </div>
      </div>

      <section aria-labelledby="workspaces-heading" className="relative space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="workspaces-heading" className="text-lg font-bold text-[#0c2340] dark:text-zinc-50">
              Workspace modules
            </h2>
            <p className="text-sm text-[#5a6b7d] dark:text-zinc-500">
              {visibleProducts.length
                ? 'Select a module to enter its dedicated system environment'
                : 'No modules have been assigned to your account yet'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visibleProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              reportCount={product.reportKey ? reportStats[product.reportKey] : null}
              statsLoading={statsLoading}
              onOpen={open}
            />
          ))}
        </div>
      </section>

      <footer className="relative overflow-hidden rounded-2xl border border-[#d9dde2] bg-[#f8fafc] dark:border-zinc-800 dark:bg-zinc-950">
        <div className="border-b border-[#eef1f4] px-6 py-4 dark:border-zinc-800">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a8794]">Platform administration</p>
        </div>
        <nav className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Platform links">
          {visiblePlatformLinks.map(({ label, to, icon: LinkIcon }) => (
            <button
              key={to}
              type="button"
              onClick={() => open(to)}
              className="flex items-center gap-3 rounded-xl border border-[#d9dde2] bg-white px-4 py-3 text-left text-sm font-semibold text-[#0c2340] transition hover:border-[#0c2340]/25 hover:shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-500"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eceef1] text-[#1e4d73] dark:bg-zinc-800 dark:text-sky-400">
                <LinkIcon className="h-4 w-4" aria-hidden />
              </span>
              {label}
            </button>
          ))}
        </nav>
      </footer>
    </div>
  );
}
