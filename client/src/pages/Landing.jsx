import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Cloud,
  FileSearch,
  Globe2,
  GitBranch,
  HardHat,
  Layers,
  Lightbulb,
  Link2,
  Menu,
  Network,
  PlayCircle,
  Settings2,
  Shield,
  Sparkles,
  TrendingUp,
  Workflow,
  X,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import logo from '@/assets/logo.png';
import qaAcPreview from '@/assets/qa-ac.png';
import tbeTqPreview from '@/assets/tb-tq.png';
import heroBgVideo from '@/assets/bg.mkv?url';
import './Landing.css';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-48px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

const MODULE_ACCENTS = {
  blue: { bar: '#2563eb', soft: 'rgba(37, 99, 235, 0.12)', icon: 'from-blue-500 to-blue-700' },
  violet: { bar: '#7c3aed', soft: 'rgba(124, 58, 237, 0.12)', icon: 'from-violet-500 to-violet-700' },
  amber: { bar: '#d97706', soft: 'rgba(217, 119, 6, 0.12)', icon: 'from-amber-500 to-amber-700' },
  emerald: { bar: '#059669', soft: 'rgba(5, 150, 105, 0.12)', icon: 'from-emerald-500 to-emerald-700' },
  slate: { bar: '#475569', soft: 'rgba(71, 85, 105, 0.12)', icon: 'from-slate-500 to-slate-700' },
  rose: { bar: '#e11d48', soft: 'rgba(225, 29, 72, 0.12)', icon: 'from-rose-500 to-rose-700' },
  cyan: { bar: '#0891b2', soft: 'rgba(8, 145, 178, 0.12)', icon: 'from-cyan-500 to-cyan-700' },
  indigo: { bar: '#4f46e5', soft: 'rgba(79, 70, 229, 0.12)', icon: 'from-indigo-500 to-indigo-700' },
};

const intelligenceModules = [
  {
    icon: FileSearch,
    num: '01',
    title: 'Deliverable Quality Intelligence (DQI)',
    description:
      'Validates technical completeness and standards compliance of engineering deliverables before issue.',
    featured: true,
    moduleKind: 'QA / QC',
    accent: 'blue',
    tags: ['Quality assurance', 'Standards compliance', 'QA/QC'],
    highlights: [
      'Technical completeness validation before issue',
      'Standards and discipline-aware compliance checks',
      'Report-ready QA/QC scoring and outputs',
    ],
    portfolioCoverage: 'Engineering · Procurement · Construction',
    exploreTo: '/login',
    previewImage: qaAcPreview,
    previewAlt: 'Process Document QA/QC workspace — upload, processing console, and report flow',
  },
  {
    icon: BarChart3,
    num: '02',
    title: 'Technical Evaluation Intelligence (TEI)',
    description:
      'Accelerates procurement evaluations and vendor selection through intelligent compliance assessment.',
    featured: true,
    moduleKind: 'TBE / TQ',
    accent: 'emerald',
    tags: ['TBE', 'Technical queries', 'Bid evaluation'],
    highlights: [
      'Automated technical bid evaluation (TBE)',
      'Deviation identification and compliance assessment',
      'Vendor comparison and decision-ready summaries',
    ],
    portfolioCoverage: 'Procurement · Bid packages · Vendor intelligence',
    exploreTo: '/login',
    previewImage: tbeTqPreview,
    previewAlt: 'TBE / TQ workspace — bid package upload, workflow steps, and evaluation log',
    previewFirst: true,
  },
  {
    icon: Layers,
    num: '03',
    title: 'Cross Document Intelligence (CDI)',
    description: 'Ensures consistency and eliminates hidden multidisciplinary conflicts across documentation.',
    accent: 'violet',
    tags: ['Consistency', 'Multidisciplinary'],
  },
  {
    icon: GitBranch,
    num: '04',
    title: 'Revision Impact Intelligence (RII)',
    description: 'Maps downstream implications of design changes before implementation.',
    accent: 'amber',
    tags: ['Change control', 'Impact analysis'],
  },
  {
    icon: HardHat,
    num: '05',
    title: 'Construction Review Intelligence (CRI)',
    description: 'Identifies constructability concerns before construction begins.',
    accent: 'slate',
    tags: ['Constructability', 'Site readiness'],
  },
  {
    icon: Shield,
    num: '06',
    title: 'Project Risk Intelligence (PRI)',
    description: 'Predicts project threats early for proactive risk visibility.',
    accent: 'rose',
    tags: ['Risk prediction', 'Early warnings'],
  },
  {
    icon: TrendingUp,
    num: '07',
    title: 'Project Controls Intelligence (PCI)',
    description: 'Converts performance data into predictive forecasting and actionable insights.',
    accent: 'cyan',
    tags: ['Forecasting', 'Earned value', 'Schedule analysis'],
  },
  {
    icon: Lightbulb,
    num: '08',
    title: 'Engineering Decision Intelligence (EDI)',
    description: 'Provides on-demand technical guidance and decision support.',
    accent: 'indigo',
    tags: ['Decision support', 'Knowledge retention'],
  },
];

const MODULE_CAPABILITY_PILLS = [
  { icon: FileSearch, label: 'Validation' },
  { icon: Layers, label: 'Consistency' },
  { icon: GitBranch, label: 'Impact' },
  { icon: BarChart3, label: 'Evaluation' },
];

const ecosystemDomains = [
  {
    title: 'Engineering Intelligence',
    icon: Settings2,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    blurb: 'Deliverable quality, standards compliance, technical validation, and multidisciplinary coordination.',
    items: ['Deliverable quality', 'Standards compliance', 'Technical validation', 'Multidisciplinary coordination'],
  },
  {
    title: 'Procurement Intelligence',
    icon: Briefcase,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.12)',
    blurb: 'Technical bid evaluation, vendor compliance, deviation analysis, and risk assessment.',
    items: ['Technical bid evaluation', 'Vendor compliance', 'Deviation analysis', 'Risk assessment'],
  },
  {
    title: 'Construction Intelligence',
    icon: HardHat,
    accent: '#ea580c',
    accentSoft: 'rgba(234, 88, 12, 0.12)',
    blurb: 'Constructability reviews, execution readiness, work pack validation, and field risk reduction.',
    items: ['Constructability reviews', 'Execution readiness', 'Work pack validation', 'Field risk reduction'],
  },
  {
    title: 'Project Intelligence',
    icon: Workflow,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
    blurb: 'Project controls, schedule analysis, progress monitoring, forecasting, and risk prediction.',
    items: ['Project controls', 'Schedule analysis', 'Progress monitoring', 'Forecasting & risk prediction'],
  },
  {
    title: 'Decision Intelligence',
    icon: Brain,
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
    blurb: 'Engineering guidance, technical recommendations, lessons learned, and knowledge retention.',
    items: ['Engineering guidance', 'Technical recommendations', 'Lessons learned', 'Knowledge retention'],
  },
];

const PROJECT_CHALLENGES = [
  'Manual, multi-disciplinary engineering reviews.',
  'Hidden design inconsistencies across documentation.',
  'Downstream impacts of design changes are hard to identify.',
  'Procurement evaluations require heavy specialist effort.',
  'Construction issues that could have been identified earlier.',
  'Risks recognized only after impacting performance.',
  'Valuable knowledge remains locked with individual experts.',
];

const INDUSTRIES_SERVED = [
  'Oil & Gas',
  'LNG',
  'Refinery',
  'Petrochemical',
  'Offshore Facilities',
  'Energy & Power',
  'Marine & Shipbuilding',
  'Hydrogen Projects',
  'Carbon Capture & Storage',
  'Renewable Energy',
  'Industrial Infrastructure',
];

const CAPABILITY_BADGES = [
  { icon: Shield, label: 'Secure', description: 'Role-based access & audit trails' },
  { icon: Cloud, label: 'Cloud-ready', description: 'Deploy on your infrastructure' },
  { icon: Sparkles, label: 'AI-assisted', description: 'Copilots across workflows' },
];

const WORKSPACE_HIGHLIGHTS = [
  {
    kind: 'QA / QC',
    title: 'Deliverable quality workspace',
    image: qaAcPreview,
    exploreTo: '/login',
  },
  {
    kind: 'TBE / TQ',
    title: 'Technical bid evaluation desk',
    image: tbeTqPreview,
    exploreTo: '/login',
  },
];

const WHY_PILLARS = [
  {
    icon: Settings2,
    title: 'Engineering-centric',
    description: 'Built around real-world engineering workflows, multidisciplinary coordination, and construction challenges.',
  },
  {
    icon: Briefcase,
    title: 'Industry expertise',
    description: 'Reflects decades of Petrokens experience delivering complex capital projects.',
  },
  {
    icon: BarChart3,
    title: 'Measurable outcomes',
    description: 'Designed to improve quality, productivity, visibility, and decision confidence.',
  },
];

const platformCapabilities = [
  { label: 'Engineering knowledge engine', icon: Network },
  { label: 'Document intelligence framework', icon: Layers },
  { label: 'Project analytics & delay prediction', icon: Sparkles },
  { label: 'Traceability and knowledge retention', icon: Link2 },
  { label: 'Enterprise integration (DMS, ERP, controls)', icon: Workflow },
  { label: 'Scalable multi-project architecture', icon: Settings2 },
  { label: 'Cloud, private cloud, hybrid, or on-premise', icon: Cloud },
  { label: 'Role-based access, audit trails & governance', icon: Shield },
];

const stats = [
  {
    value: '40–70%',
    label: 'Less engineering review effort',
    description: 'Reduction in manual, multi-disciplinary engineering review effort.',
    icon: FileSearch,
  },
  {
    value: '50–80%',
    label: 'Faster technical evaluation',
    description: 'Reduction in technical bid evaluation and vendor selection effort.',
    icon: BarChart3,
  },
  {
    value: '20–40%',
    label: 'Less construction rework',
    description: 'Constructability concerns identified before they reach the site.',
    icon: HardHat,
  },
  {
    value: '20–50%',
    label: 'Engineering productivity gains',
    description: 'Improvement in productivity, visibility, and decision confidence.',
    icon: TrendingUp,
  },
];

const PLATFORM_IMPACT_METRICS = [
  {
    value: '40–70%',
    label: 'Reduction in Engineering Review Effort',
    icon: FileSearch,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.10)',
  },
  {
    value: '50–80%',
    label: 'Reduction in Technical Evaluation Effort',
    icon: BarChart3,
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.10)',
  },
  {
    value: '60–80%',
    label: 'Reduction in Engineering Coordination Activities',
    icon: Users,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.10)',
  },
  {
    value: '50–75%',
    label: 'Reduction in Revision Management Effort',
    icon: GitBranch,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.10)',
  },
  {
    value: '20–40%',
    label: 'Reduction in Construction Rework',
    icon: HardHat,
    accent: '#e11d48',
    accentSoft: 'rgba(225, 29, 72, 0.10)',
  },
  {
    value: '20–50%',
    label: 'Improvement in Engineering Productivity',
    icon: TrendingUp,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.10)',
  },
];

const HEADER_SCROLL_OFFSET = 88;

/** Center column lifecycle stepper — matches marketing reference */
const PLATFORM_SHOWCASE_STEPS = [
  {
    name: 'Concept',
    blurb: 'Scope, basis of design & early assurance.',
    icon: Lightbulb,
    badge: 'bg-amber-100 text-amber-700',
  },
  {
    name: 'Design',
    blurb: 'Multidisciplinary deliverables & reviews.',
    icon: Layers,
    badge: 'bg-sky-100 text-[#1d4ed8]',
  },
  {
    name: 'Procurement',
    blurb: 'Technical evaluation & vendor clarity.',
    icon: Briefcase,
    badge: 'bg-emerald-100 text-emerald-700',
  },
  {
    name: 'Construction',
    blurb: 'Constructability & execution readiness.',
    icon: HardHat,
    badge: 'bg-amber-200 text-amber-900',
  },
  {
    name: 'Operations',
    blurb: 'Asset intelligence & performance.',
    icon: Settings2,
    badge: 'bg-blue-100 text-blue-700',
  },
];

/** Bottom white bar — value props */
const PLATFORM_BENEFIT_BAR = [
  {
    icon: CheckCircle2,
    title: 'Improve quality',
    description: 'Consistent validation across calculations, drawings, and reports.',
  },
  {
    icon: Users,
    title: 'Enhance collaboration',
    description: 'One hub for multidisciplinary context and transparent decisions.',
  },
  {
    icon: Sparkles,
    title: 'Accelerate delivery',
    description: 'AI-assisted reviews and traceable knowledge where teams work.',
  },
  {
    icon: Shield,
    title: 'Reduce technical risk',
    description: 'Standards-aware guidance with explicit gaps when data is missing.',
  },
];

const navLinks = [
  { href: '#platform', label: 'Platform', accent: '#2563eb' },
  { href: '#modules', label: 'Modules', accent: '#3b82f6' },
  { href: '#ecosystem', label: 'Framework', accent: '#0891b2' },
  { href: '#industries', label: 'Industries', accent: '#d97706' },
  { href: '#capabilities', label: 'Technology', accent: '#4f46e5' },
  { href: '#impact', label: 'Impact', accent: '#059669' },
  { href: '#why', label: 'Why Petrolenz', accent: '#7c3aed' },
];

const FOOTER_WORKSPACES = [
  { label: 'QA / QC', description: 'Deliverable quality', to: '/login' },
  { label: 'TBE / TQ', description: 'Bid evaluation desk', to: '/login' },
];

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_SCROLL_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

function handleAnchorClick(event, href) {
  if (!href?.startsWith('#')) return;
  event.preventDefault();
  const id = href.slice(1);
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.replaceState(null, '', '/');
    return;
  }
  scrollToSection(id);
  window.history.replaceState(null, '', href);
}

function SectionLabel({ children, dark = false, mutedLines = false, tone }) {
  const hero = tone === 'hero' && !dark;
  const lineClass = mutedLines
    ? dark
      ? 'bg-white/25'
      : hero
        ? 'bg-[rgba(59,130,246,0.38)]'
        : 'bg-slate-300'
    : dark
      ? 'bg-[#7eb8ff]/50'
      : 'bg-[#0b4d99]/35';
  const lineW = mutedLines ? 'w-8' : 'w-6';
  return (
    <span
      className={`inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] ${
        dark ? 'text-[#8ebfff]' : hero ? 'text-[color:var(--lp-hero-accent)]' : 'text-[#0b4d99]'
      }`}
    >
      <span className={`h-px shrink-0 ${lineW} ${lineClass}`} />
      {children}
      <span className={`h-px shrink-0 ${lineW} ${lineClass}`} />
    </span>
  );
}

function NavWords({ label }) {
  const words = label.split(' ');
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-2">
      {words.map((word) => (
        <span key={word}>{word}</span>
      ))}
    </span>
  );
}

function use3DTilt(intensity = 10) {
  const ref = useRef(null);

  const onMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * intensity).toFixed(2)}deg) rotateY(${(x * intensity).toFixed(2)}deg) translateY(-6px)`;
    },
    [intensity]
  );

  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = '';
  }, []);

  return { ref, onMove, onLeave };
}

function FeaturedModuleCard({ mod, delay = 0.06 }) {
  const accent = MODULE_ACCENTS[mod.accent] ?? MODULE_ACCENTS.blue;
  const previewFirst = Boolean(mod.previewFirst && mod.previewImage);
  const ctaClass =
    mod.accent === 'emerald'
      ? 'landing-module-cta-primary landing-module-cta-primary--emerald'
      : 'landing-module-cta-primary';

  const contentPanel = (
    <div
      className={`relative border-b border-slate-100 p-8 sm:p-10 lg:border-b-0 lg:p-11 ${
        previewFirst ? 'lg:border-l' : 'lg:border-r'
      }`}
    >
      <div
        className={`pointer-events-none absolute top-8 h-56 w-56 rounded-full opacity-80 blur-3xl ${
          previewFirst ? '-left-12' : '-right-12'
        }`}
        style={{ background: accent.soft }}
        aria-hidden
      />
      <div className="relative flex flex-wrap items-center gap-3">
        <span className="landing-module-index landing-module-index--featured">{mod.num}</span>
        <span
          className="landing-module-badge-core"
          style={
            mod.accent === 'emerald'
              ? {
                  borderColor: 'rgba(16, 185, 129, 0.35)',
                  background: 'rgba(16, 185, 129, 0.08)',
                  color: '#047857',
                }
              : undefined
          }
        >
          {mod.moduleKind ?? 'Core module'}
        </span>
        <span className="rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
          Production ready
        </span>
      </div>
      <h3 className="relative mt-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem] lg:text-3xl">
        {mod.title}
      </h3>
      <p className="relative mt-4 max-w-xl text-base leading-relaxed text-slate-600">{mod.description}</p>
      {mod.highlights?.length ? (
        <ul className="relative mt-6 space-y-2.5">
          {mod.highlights.map((line) => (
            <li key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                strokeWidth={2.25}
                aria-hidden
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {mod.tags?.length ? (
        <ul className="relative mt-6 flex flex-wrap gap-2">
          {mod.tags.map((tag) => (
            <li key={tag} className="landing-module-tag landing-module-tag--featured">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="relative mt-8 flex flex-wrap items-center gap-3">
        <Link
          to={mod.exploreTo ?? '/login'}
          className={`${ctaClass} inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5`}
        >
          Explore workspace
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <a
          href="#platform"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
        >
          See platform
          <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
        </a>
      </div>
    </div>
  );

  const previewPanel = mod.previewImage ? (
    <div
      className={`landing-module-featured__preview relative flex min-h-[14rem] flex-col justify-center border-slate-100 bg-[#f1f5f9] p-4 sm:p-5 lg:min-h-[20rem] lg:p-6 ${
        previewFirst
          ? 'border-b lg:border-b-0 lg:border-r lg:border-t-0'
          : 'border-t lg:border-l lg:border-t-0'
      }`}
    >
      <div className="landing-module-featured__preview-chrome" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="landing-module-featured__preview-frame overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_16px_40px_-20px_rgba(15,23,42,0.18)]">
        <img
          src={mod.previewImage}
          alt={mod.previewAlt ?? mod.title}
          className="block h-auto w-full object-cover object-left-top"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="mt-3 rounded-lg border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Workspace preview</p>
        <p className="mt-0.5 text-xs font-medium leading-snug text-slate-700 sm:text-sm">
          {mod.portfolioCoverage}
        </p>
      </div>
    </div>
  ) : (
    <div
      className={`landing-module-featured__visual landing-module-featured__visual--${mod.accent} relative flex min-h-[14rem] items-center justify-center overflow-hidden p-8 sm:p-10 lg:min-h-[18rem]`}
    >
      <div className="landing-module-featured__mesh" aria-hidden />
      <div className="landing-module-featured__ring landing-module-featured__ring--outer" aria-hidden />
      <div className="landing-module-featured__ring landing-module-featured__ring--inner" aria-hidden />
    </div>
  );

  return (
    <motion.article
      {...fadeUp}
      transition={{ ...fadeUp.transition, delay }}
      className={`landing-module-featured landing-module-featured--${mod.accent} group overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)]`}
      style={{ '--mod-accent-bar': accent.bar }}
    >
      <div
        className={`grid ${
          mod.previewImage
            ? previewFirst
              ? 'lg:grid-cols-[minmax(18rem,1.15fr)_minmax(0,1fr)]'
              : 'lg:grid-cols-[minmax(0,1fr)_minmax(18rem,1.15fr)]'
            : 'lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]'
        }`}
      >
        {previewFirst ? (
          <>
            {previewPanel}
            {contentPanel}
          </>
        ) : (
          <>
            {contentPanel}
            {previewPanel}
          </>
        )}
      </div>
    </motion.article>
  );
}

function EcosystemExplorer() {
  const [active, setActive] = useState(0);
  const current = ecosystemDomains[active];
  const CurrentIcon = current.icon;

  return (
    <motion.div
      {...fadeUp}
      transition={{ ...fadeUp.transition, delay: 0.08 }}
      className="landing-ecosystem-shell mt-14 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-28px_rgba(11,77,153,0.22)]"
    >
      <div className="grid lg:grid-cols-[minmax(0,17.5rem)_1fr]">
        <div
          className="landing-ecosystem-rail flex gap-2 overflow-x-auto border-b border-slate-100 p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
          role="tablist"
          aria-label="Lifecycle domains"
        >
          {ecosystemDomains.map((domain, i) => {
            const DomainIcon = domain.icon;
            const isActive = i === active;
            return (
              <button
                key={domain.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(i)}
                className={`landing-ecosystem-tab group flex min-w-[11.5rem] shrink-0 items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition lg:min-w-0 lg:w-full ${
                  isActive ? 'landing-ecosystem-tab--active' : 'hover:bg-slate-50'
                }`}
                style={
                  isActive
                    ? {
                        '--eco-accent': domain.accent,
                        '--eco-accent-soft': domain.accentSoft,
                      }
                    : undefined
                }
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                  style={{
                    backgroundColor: isActive ? domain.accentSoft : 'rgba(148, 163, 184, 0.12)',
                    color: isActive ? domain.accent : '#64748b',
                  }}
                >
                  <DomainIcon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-semibold leading-tight ${
                      isActive ? 'text-slate-900' : 'text-slate-700'
                    }`}
                  >
                    {domain.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {domain.items.length} capabilities
                  </span>
                </span>
                <span
                  className={`hidden text-[10px] font-bold tabular-nums tracking-wider lg:block ${
                    isActive ? 'text-slate-400' : 'text-slate-300'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative min-h-[18rem] p-6 sm:p-8 lg:min-h-[20rem] lg:p-10">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60 blur-3xl"
            style={{ backgroundColor: current.accentSoft }}
            aria-hidden
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="flex flex-wrap items-start gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                  style={{ backgroundColor: current.accentSoft, color: current.accent }}
                >
                  <CurrentIcon className="h-7 w-7" strokeWidth={1.6} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: current.accent }}
                  >
                    Domain {String(active + 1).padStart(2, '0')} · {ecosystemDomains.length}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.65rem]">
                    {current.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {current.blurb}
                  </p>
                </div>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {current.items.map((item) => (
                  <li
                    key={item}
                    className="landing-ecosystem-capability flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3.5 text-sm font-medium text-slate-800"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: current.accentSoft, color: current.accent }}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
        <p className="text-xs text-slate-500 sm:text-sm">
          <span className="font-semibold text-slate-700">{ecosystemDomains.length} domains</span>
          {' · '}
          One intelligence layer across the full project lifecycle
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ecosystemDomains.map((domain, i) => (
            <button
              key={domain.title}
              type="button"
              aria-label={`Show ${domain.title}`}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all ${
                i === active ? 'w-6' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
              style={i === active ? { backgroundColor: domain.accent } : undefined}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function NavLink({ href, label, onClick, dark, accent }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        handleAnchorClick(e, href);
        onClick?.(e);
      }}
      style={{ '--nav-accent': accent }}
      className={`landing-nav-link group relative min-w-0 rounded-2xl px-3 py-2 text-[13px] transition-all duration-300 xl:px-3.5 xl:text-sm 2xl:px-4 ${
        dark
          ? 'font-medium text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent'
          : 'font-bold tracking-[0.1em] text-slate-700 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4d99]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white 2xl:tracking-[0.14em]'
      }`}
    >
      <NavWords label={label} />
      <span
        className={`absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full transition-all duration-300 group-hover:w-[70%] ${
          dark ? 'opacity-90' : ''
        }`}
        style={{ backgroundColor: accent }}
        aria-hidden
      />
    </a>
  );
}

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const heroHubTilt = use3DTilt(12);

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="landing-page min-h-screen bg-[#f4f7fc] text-slate-900 antialiased"
    >
      {/* Header */}
      <header
        className={`landing-header fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? 'landing-header--scrolled' : 'landing-header--hero'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="landing-header-inner mx-auto w-full max-w-[1440px] px-5 py-3.5 lg:px-12 lg:py-4 xl:px-14"
        >
          <motion.div className="grid w-full grid-cols-[1fr_auto] items-center gap-4 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-8">
            {/* Logo — start */}
            <Link
              to="/"
              className="flex shrink-0 items-center justify-self-start"
              onClick={(e) => {
                if (window.location.pathname === '/') {
                  handleAnchorClick(e, '#top');
                }
              }}
            >
              <img
                src={logo}
                alt="Petrokens"
                className={`h-11 w-auto shrink-0 transition-all sm:h-12 lg:h-14 ${scrolled ? '' : 'brightness-0 invert'}`}
              />
            </Link>

            {/* Nav — center on desktop */}
            <div className="landing-nav-glow-wrap">
              <nav
                className={`landing-header-nav ${
                  scrolled ? 'landing-header-nav--scrolled' : 'landing-header-nav--hero'
                }`}
              >
                {navLinks.map((link) => (
                  <NavLink key={link.href} {...link} dark={!scrolled} />
                ))}
              </nav>
            </div>

            {/* Sign in + menu — end */}
            <motion.div
              className="flex shrink-0 items-center justify-end justify-self-end gap-2 sm:gap-3"
              whileHover={{ scale: 1 }}
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
                <Link
                  to="/login"
                  className={`landing-header-cta landing-glow-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition ${
                    scrolled
                      ? 'landing-header-cta--scrolled text-white'
                      : 'bg-white text-slate-900 shadow-lg shadow-black/20 hover:bg-white/95'
                  }`}
                >
                  Sign in
                  <ArrowRight
                    className={`h-4 w-4 ${scrolled ? 'text-white' : 'text-slate-900'}`}
                    strokeWidth={2.5}
                  />
                </Link>
              </motion.div>

              <button
                type="button"
                className={`rounded-lg p-2 xl:hidden ${scrolled ? 'text-slate-700' : 'text-white'}`}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((o) => !o)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {mobileMenuOpen && (
          <div className="landing-header-mobile border-t border-slate-200/80 bg-gradient-to-b from-white to-slate-50 px-5 py-5 shadow-xl xl:hidden">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    handleAnchorClick(e, link.href);
                    setMobileMenuOpen(false);
                  }}
                  style={{ '--nav-accent': link.accent }}
                  className="landing-nav-link-mobile flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-bold tracking-[0.12em] text-slate-800"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: link.accent }}
                    aria-hidden
                  />
                  <NavWords label={link.label} />
                </a>
              ))}
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="landing-header-cta landing-header-cta--scrolled mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-white"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero — one full viewport: copy + stats bar; video fills entire screen */}
      <section
        id="top"
        className="relative flex h-[100svh] max-h-[100svh] min-h-[100svh] flex-col overflow-x-hidden overflow-y-hidden scroll-mt-0 pt-24"
      >
        {/* Video + effects: full viewport behind header + hero + stats */}
        <div className="landing-hero-video-wrap" aria-hidden>
          <video
            className="landing-hero-video"
            src={heroBgVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="landing-hero-video-scrim landing-grid-bg" />
          <motion.div
            className="pointer-events-none absolute -left-40 top-1/4 z-[1] h-[500px] w-[500px] rounded-full bg-[#2d7dd2]/20 blur-[100px]"
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <div className="landing-hero-orb--video landing-hero-orb landing-hero-orb--1" />
          <div className="landing-hero-orb--video landing-hero-orb landing-hero-orb--2" />
        </div>

        <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 content-center gap-12 overflow-y-auto overflow-x-hidden px-5 py-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-12 lg:px-10 lg:py-8"
          >
            <motion.div className="max-w-xl lg:max-w-none">
            <h1 className="landing-hero-title mt-2 text-[2rem] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem] xl:text-[3rem]">
              <span className="text-slate-50">Engineering Intelligence for </span>
              <span className="landing-hero-gradient-word">Better Project Outcomes</span>
            </h1>
            <p className="landing-hero-tagline mt-5 max-w-xl text-pretty sm:mt-6">
              Transforming EPC Project Execution Through Intelligence.
            </p>
            <p className="landing-hero-lead mt-4 text-pretty sm:mt-5">
              Modern engineering and capital projects generate enormous volumes of technical
              documents, data, and operational knowledge, yet critical decisions are often made
              using fragmented information. PETROLENZ™, the EPC Intelligence Platform developed
              by Petrokens, transforms this information into actionable insights to improve
              quality, reduce risk, accelerate delivery, and enhance performance. Purpose-built
              for EPC contractors, engineering consultants, and owner operators.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                className="landing-cta-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:gap-2.5"
              >
                Request Petrolenz Demonstration
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </a>
              <a
                href="#platform"
                onClick={(e) => handleAnchorClick(e, '#platform')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Explore Platform
                <ChevronRight className="h-4 w-4 opacity-70" />
              </a>
            </div>
          </motion.div>

          {/* Intelligence Hub — single floating card */}
          <div className="landing-perspective relative mx-auto hidden w-full max-w-sm lg:mx-0 lg:mr-0 lg:block lg:max-w-[340px] lg:justify-self-end">
            <div
              ref={heroHubTilt.ref}
              onMouseMove={heroHubTilt.onMove}
              onMouseLeave={heroHubTilt.onLeave}
              className="landing-3d-card landing-hero-hub landing-hero-hub-glow rounded-2xl border border-[rgba(59,130,246,0.28)] bg-gradient-to-br from-[#1a2233]/92 to-[#151d2e]/95 p-4 shadow-2xl backdrop-blur-md sm:p-5"
            >
              <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">Intelligence Hub</h2>
                  <p className="mt-1 text-xs leading-snug text-white/45">
                    Orchestrate modules from one surface
                  </p>
                </div>
                <div className="flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <span className="text-[10px] font-semibold tracking-wide text-emerald-50/95">
                    3 Active syncs
                  </span>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {intelligenceModules.slice(0, 2).map((m) => (
                  <li
                    key={m.num}
                    className="group flex cursor-default items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5 transition hover:border-white/12 hover:bg-white/[0.07]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(59,130,246,0.22)] text-[#93c5fd] ring-1 ring-white/10">
                      <m.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold leading-snug text-white">{m.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-white/48">{m.description}</p>
                    </div>
                    <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-[#93c5fd]" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Stats strip — pinned inside same viewport as hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="landing-stats-strip relative z-10 shrink-0 backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-px bg-white/[0.06] px-2 sm:grid-cols-2 lg:grid-cols-4 lg:px-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="landing-stats-cell flex flex-col gap-2 bg-transparent px-3 py-3.5 sm:px-4 sm:py-4 lg:px-5 lg:py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="landing-stats-value text-2xl sm:text-3xl lg:text-[2rem]">{s.value}</p>
                    <div className="landing-stat-icon-wrap flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10">
                      <Icon className="h-4 w-4 text-[#b8e0ff] sm:h-[18px] sm:w-[18px]" aria-hidden />
                    </div>
                  </div>
                  <p className="text-[9px] font-bold uppercase leading-tight tracking-[0.12em] text-white sm:text-[10px]">
                    {s.label}
                  </p>
                  <p className="text-[10px] leading-snug text-white/45 sm:text-[11px] sm:leading-relaxed">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
        </div>
      </section>

      {/* The Challenge */}
      <section id="challenge" className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp}>
              <SectionLabel>The challenge</SectionLabel>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:leading-tight">
                Complex Projects Demand Better Intelligence
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                Engineering organizations must deliver projects faster, with higher quality, lower
                risk, and greater cost certainty. However, teams face significant challenges.
              </p>
              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
                <p className="text-sm leading-relaxed text-amber-900 sm:text-base">
                  These challenges create rework, delays, and cost overruns.{' '}
                  <strong className="font-semibold">The industry requires a new approach.</strong>
                </p>
              </div>
            </motion.div>
            <motion.ul
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.08 }}
              className="grid gap-3 sm:grid-cols-2"
            >
              {PROJECT_CHALLENGES.map((challenge) => (
                <li
                  key={challenge}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-3.5 text-sm font-medium leading-relaxed text-slate-700"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0b4d99]/60" aria-hidden />
                  {challenge}
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* Platform — reference UI: headline + CTAs · vertical stepper · lifecycle dashboard · bar */}
      <section id="platform" className="landing-platform-section scroll-mt-28 py-16 sm:py-20 lg:py-24">
        <div className="landing-platform-shell mx-auto max-w-[1340px] px-5 lg:px-10">
          <div className="landing-showcase-grid">
            <motion.div {...fadeUp} className="landing-showcase-copy">
              <SectionLabel mutedLines tone="hero">
                Introducing Petrolenz by Petrokens
              </SectionLabel>
              <h2 className="landing-showcase-heading mt-5 text-[1.85rem] font-bold tracking-[-0.025em] text-[color:var(--lp-hero-ink)] sm:text-[2rem] lg:text-[2.2rem]">
                One Integrated{' '}
                <span className="text-[color:var(--lp-hero-accent)]">Intelligence Platform</span>
              </h2>
              <p className="mt-5 max-w-lg text-[1.02rem] leading-relaxed text-[color:var(--lp-hero-muted)]">
                Petrolenz unifies engineering, procurement, construction, project, and decision
                intelligence. It continuously analyzes project information, deliverables, revisions,
                and schedules to provide greater visibility, confidence, and control—so teams identify
                risks and improve quality before project performance is impacted.
              </p>

              <div className="landing-showcase-mini-cards mt-9">
                {[
                  {
                    icon: Workflow,
                    title: 'Greater visibility',
                    text: 'Continuous analysis of deliverables, revisions, and schedules.',
                  },
                  {
                    icon: Network,
                    title: 'Multidisciplinary intelligence',
                    text: 'One operational hub for every discipline.',
                  },
                  {
                    icon: Link2,
                    title: 'Earlier risk detection',
                    text: 'Identify risks before performance is impacted.',
                  },
                ].map((c) => (
                  <div key={c.title} className="landing-showcase-mini-card">
                    <span className="landing-showcase-mini-icon">
                      <c.icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[color:var(--lp-hero-ink)]">{c.title}</p>
                      <p className="mt-1 text-xs leading-snug text-[color:var(--lp-hero-muted)]">{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                <motion.a
                  href="#modules"
                  onClick={(e) => handleAnchorClick(e, '#modules')}
                  className="landing-showcase-btn-primary landing-cta-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg sm:text-[0.9375rem]"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Explore Platform
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </motion.a>
                <motion.a
                  href="#capabilities"
                  onClick={(e) => handleAnchorClick(e, '#capabilities')}
                  className="landing-showcase-btn-ghost inline-flex items-center gap-2 rounded-2xl border-2 border-[color:color-mix(in_srgb,var(--lp-hero-accent)_45%,transparent)] bg-white px-6 py-3.5 text-sm font-bold text-[color:var(--lp-hero-accent-mid)] shadow-sm hover:bg-[#eff6ff] sm:text-[0.9375rem]"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <PlayCircle className="h-5 w-5" strokeWidth={2} />
                  View Architecture
                </motion.a>
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.06 }}
              className="landing-showcase-stepper-wrap"
            >
              <div className="landing-showcase-stepper" role="list" aria-label="Engineering lifecycle phases">
                <div className="landing-showcase-stepper-line" aria-hidden />
                {PLATFORM_SHOWCASE_STEPS.map((step) => (
                  <div key={step.name} className="landing-showcase-step" role="listitem">
                    <span className={`landing-showcase-step-node ${step.badge}`}>
                      <step.icon className="h-4 w-4" strokeWidth={2.25} />
                    </span>
                    <div className="landing-showcase-phase-card landing-3d-panel">
                      <p className="text-sm font-bold text-[color:var(--lp-hero-ink)]">{step.name}</p>
                      <p className="mt-1 text-xs leading-snug text-[color:var(--lp-hero-muted)]">{step.blurb}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="landing-showcase-wireframe mt-10" aria-hidden>
                <svg viewBox="0 0 400 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                  <defs>
                    <linearGradient id="lp-wf-glow" x1="200" y1="140" x2="200" y2="40" gradientUnits="userSpaceOnUse">
                      <stop stopColor="rgb(59,130,246)" stopOpacity="0.35" />
                      <stop offset="1" stopColor="rgb(59,130,246)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <ellipse cx="200" cy="128" rx="160" ry="28" fill="url(#lp-wf-glow)" />
                  <ellipse
                    cx="200"
                    cy="124"
                    rx="118"
                    ry="18"
                    stroke="rgba(59,130,246,0.35)"
                    strokeWidth="1"
                    strokeDasharray="6 10"
                  />
                  <path
                    d="M118 118V72h42l14-38h52l14 42h52v42"
                    stroke="rgba(59,130,246,0.65)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M228 118V88h54M118 118H88v-46h38M274 118h38v-32h-32"
                    stroke="rgba(37,99,235,0.55)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <circle cx="200" cy="48" r="6" stroke="rgba(147,197,253,0.9)" strokeWidth="2" fill="rgba(239,246,255,0.5)" />
                </svg>
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
              className="landing-showcase-dash landing-platform-lifecycle-card landing-3d-panel relative overflow-hidden border border-white/90 bg-white p-7 shadow-xl sm:p-8"
            >
              <div className="pointer-events-none absolute inset-0 landing-platform-bloom-soft opacity-[0.45]" aria-hidden />

              <div className="relative">
                <h3 className="text-[1.0625rem] font-bold tracking-tight text-[color:var(--lp-hero-ink)]">
                  Lifecycle coverage
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Telemetry snapshot (illustrative)
                </p>

                <div className="landing-showcase-dash-timeline mt-8">
                  <div className="landing-showcase-dash-line" aria-hidden />
                  <div className="landing-showcase-dash-nodes">
                    {['Concept', 'Design', 'Procurement', 'Construction', 'Operations'].map((phase, idx) => {
                      const active = idx === 4;
                      return (
                        <div key={phase} className="landing-showcase-dash-node">
                          <span
                            className={
                              active
                                ? 'landing-showcase-dash-dot landing-showcase-dash-dot--active'
                                : 'landing-showcase-dash-dot'
                            }
                            aria-current={active ? 'step' : undefined}
                          />
                          <span className="landing-showcase-dash-label">{phase}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="landing-showcase-stats mt-10 grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="landing-showcase-stat">
                    <p className="landing-showcase-stat-label">Engineering health</p>
                    <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
                      <p className="landing-showcase-stat-value">
                        92<span className="text-lg font-semibold text-slate-400">%</span>
                      </p>
                      <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                        +8% vs last month
                      </span>
                    </div>
                    <svg
                      className="landing-showcase-sparkline mt-4 h-11 w-full"
                      viewBox="0 0 120 36"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden
                    >
                      <path
                        d="M0 26 L16 28 L28 22 L42 24 L54 14 L72 18 L84 12 L104 16 L120 10"
                        stroke="url(#lp-spark)"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <defs>
                        <linearGradient id="lp-spark" x1="0" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#2563eb" />
                          <stop offset="1" stopColor="#38bdf8" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="landing-showcase-stat">
                    <p className="landing-showcase-stat-label">Active projects</p>
                    <p className="landing-showcase-stat-value mt-2">38</p>
                  </div>
                  <div className="landing-showcase-stat">
                    <p className="landing-showcase-stat-label">AI suggestions</p>
                    <p className="landing-showcase-stat-value mt-2">126</p>
                  </div>
                  <div className="landing-showcase-stat">
                    <p className="landing-showcase-stat-label">Knowledge nodes</p>
                    <p className="landing-showcase-stat-value mt-2">2.4k</p>
                  </div>
                </div>

                <p className="landing-showcase-dash-foot mt-10 border-t border-slate-200 pt-6 text-[0.9rem] leading-relaxed text-[color:var(--lp-hero-muted)]">
                  PETROLENZ brings together intelligent applications to support the entire engineering
                  lifecycle under{' '}
                  <strong className="font-semibold text-[color:var(--lp-hero-accent)]">
                    one modular architecture
                  </strong>
                  .
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="landing-showcase-benefits mt-12 rounded-[20px] border border-white/80 bg-white p-6 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.12)] sm:p-8 lg:p-10"
          >
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {PLATFORM_BENEFIT_BAR.map((b) => (
                <div key={b.title} className="landing-showcase-benefit">
                  <span className="landing-showcase-benefit-icon">
                    <b.icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="font-bold text-[color:var(--lp-hero-ink)]">{b.title}</p>
                    <p className="mt-2 text-sm leading-snug text-[color:var(--lp-hero-muted)]">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Intelligence modules — enhanced catalog */}
      <section id="modules" className="landing-modules-section scroll-mt-28 py-20 sm:py-28">
        <div className="landing-modules-section__bg" aria-hidden />
        <div className="landing-modules-section__orb landing-modules-section__orb--a" aria-hidden />
        <div className="landing-modules-section__orb landing-modules-section__orb--b" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="flex flex-col gap-8 border-b border-slate-200/90 pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12"
          >
            <div className="max-w-2xl">
              <SectionLabel>Platform capabilities</SectionLabel>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.35rem] lg:leading-tight">
                Eight Intelligence Modules
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Built around core project delivery functions—from deliverable quality and technical
                evaluation to risk prediction, project controls, and decision support.
              </p>
              <ul className="landing-modules-capability-row mt-6 flex flex-wrap gap-2">
                {MODULE_CAPABILITY_PILLS.map(({ icon: PillIcon, label }) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm"
                  >
                    <PillIcon className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={2.25} aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <span className="landing-modules-stat-pill landing-modules-stat-pill--glow">
                <span className="landing-modules-stat-pill__value">8</span>
                <span className="landing-modules-stat-pill__label">Intelligence modules</span>
              </span>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <span className="landing-modules-live-dot" aria-hidden />
                Modular · expandable architecture
              </div>
            </div>
          </motion.div>

          {(() => {
            const featured = intelligenceModules.filter((m) => m.featured);
            const catalog = intelligenceModules.filter((m) => !m.featured);
            if (!featured.length) return null;
            return (
              <>
                <div className="mt-12 space-y-8">
                  {featured.map((mod, i) => (
                    <FeaturedModuleCard key={mod.title} mod={mod} delay={0.06 + i * 0.08} />
                  ))}
                </div>

                <p className="landing-modules-catalog-label mt-10 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                  Additional modules
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
                </p>

                <div className="landing-modules-catalog-grid mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:gap-6">
                  {catalog.map((mod, i) => {
                    const ModIcon = mod.icon;
                    const accent = MODULE_ACCENTS[mod.accent] ?? MODULE_ACCENTS.blue;
                    return (
                      <motion.article
                        key={mod.title}
                        {...fadeUp}
                        transition={{ ...fadeUp.transition, delay: 0.12 + i * 0.06 }}
                        className="landing-module-catalog group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)]"
                        style={{
                          '--mod-accent': accent.bar,
                          '--mod-accent-soft': accent.soft,
                        }}
                      >
                        <span className="landing-module-catalog__watermark" aria-hidden>
                          {mod.num}
                        </span>
                        <span
                          className="landing-module-catalog__accent-bar"
                          style={{ background: accent.bar }}
                          aria-hidden
                        />
                        <div className="relative flex items-start justify-between gap-3">
                          <span className="landing-module-index">{mod.num}</span>
                          <span
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent.icon} text-white shadow-md transition duration-300 group-hover:scale-105 group-hover:shadow-lg`}
                          >
                            <ModIcon className="h-5 w-5" strokeWidth={2} />
                          </span>
                        </div>
                        <h3 className="relative mt-5 text-[1.05rem] font-bold leading-snug text-slate-900 transition group-hover:text-[#0b4d99]">
                          {mod.title}
                        </h3>
                        <p className="relative mt-2.5 flex-1 text-sm leading-relaxed text-slate-500">
                          {mod.description}
                        </p>
                        {mod.tags?.length ? (
                          <ul className="relative mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                            {mod.tags.map((tag) => (
                              <li key={tag} className="landing-module-tag">
                                {tag}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <span className="relative mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0b4d99] opacity-0 transition duration-300 group-hover:opacity-100">
                          Module details
                          <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                        </span>
                      </motion.article>
                    );
                  })}
                </div>

                <motion.div
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.35 }}
                  className="landing-modules-footer-cta mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-gradient-to-r from-white via-slate-50/90 to-blue-50/40 px-6 py-5 sm:flex-row sm:px-8"
                >
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
                      <Brain className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">One platform, every module</p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Deploy the modules you need today — add more as your program matures.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/login"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0b4d99] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#093d7a] hover:shadow-xl"
                  >
                    Get started
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </motion.div>
              </>
            );
          })()}
        </div>
      </section>

      {/* Ecosystem */}
      <section id="ecosystem" className="landing-ecosystem-section scroll-mt-28 py-20 sm:py-28">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Intelligence framework</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              The Petrolenz Intelligence Framework
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Five interconnected intelligence domains supporting the complete project lifecycle—from
              engineering and procurement through construction, project performance, and decisions.
            </p>
          </motion.div>

          <EcosystemExplorer />
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="scroll-mt-28 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Industries we serve</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Purpose-Built for Engineering-Intensive Industries
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Built for complex industrial projects where quality, safety, reliability, and execution
              certainty directly impact business performance.
            </p>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="mt-10 flex flex-wrap justify-center gap-3"
          >
            {INDUSTRIES_SERVED.map((industry) => (
              <li
                key={industry}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#0b4d99]/30 hover:bg-white hover:text-[#0b4d99]"
              >
                <Globe2 className="h-4 w-4 text-[#0b4d99]/70" strokeWidth={2} aria-hidden />
                {industry}
              </li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="landing-capabilities-section scroll-mt-28 py-20 sm:py-28">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Technology</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Enterprise Technology Built for Project Intelligence
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Most systems store information—Petrolenz understands it. Transform information into
              intelligence, intelligence into decisions, and decisions into project performance.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.06 }}
            className="landing-capabilities-panel mt-12 overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-white shadow-[0_28px_64px_-32px_rgba(15,23,42,0.14)]"
          >
            <div className="landing-capabilities-panel__accent" aria-hidden />
            <div className="grid lg:grid-cols-[minmax(0,20rem)_1fr] xl:grid-cols-[minmax(0,22.5rem)_1fr]">
              <aside className="landing-capabilities-aside relative flex flex-col gap-8 p-8 sm:p-9 lg:p-10">
                <div className="relative">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="landing-capabilities-stat-pill">
                      <span className="landing-capabilities-stat-dot" aria-hidden />
                      {platformCapabilities.length} capabilities
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Production ready
                    </span>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-slate-600">
                    Petrolenz operates as an intelligence layer above existing systems—extracting
                    knowledge without replacing established tools.
                  </p>
                </div>

                <ul className="landing-capabilities-badges grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                  {CAPABILITY_BADGES.map(({ icon: BadgeIcon, label, description }) => (
                    <li key={label} className="landing-capabilities-badge flex gap-3 rounded-xl p-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#2563eb] shadow-sm ring-1 ring-slate-200/80">
                        <BadgeIcon className="h-4 w-4" strokeWidth={2} aria-hidden />
                      </span>
                      <span className="min-w-0 text-left">
                        <span className="block text-sm font-semibold text-slate-900">{label}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                          {description}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Live workspaces
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {WORKSPACE_HIGHLIGHTS.map((ws) => (
                      <li key={ws.kind}>
                        <Link
                          to={ws.exploreTo}
                          className="landing-capabilities-workspace group flex overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md"
                        >
                          <div className="relative h-[4.5rem] w-[5.5rem] shrink-0 overflow-hidden border-r border-slate-100 bg-slate-50">
                            <img
                              src={ws.image}
                              alt=""
                              className="h-full w-full object-cover object-left-top"
                              loading="lazy"
                            />
                          </div>
                          <span className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                              {ws.kind}
                            </span>
                            <span className="text-xs font-semibold leading-snug text-slate-800">
                              {ws.title}
                            </span>
                          </span>
                          <ChevronRight
                            className="mr-2.5 h-4 w-4 shrink-0 self-center text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>

              <div className="landing-capabilities-main border-t border-slate-100 p-8 sm:p-9 lg:border-l lg:border-t-0 lg:p-10">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Core technology features
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Enterprise-ready intelligence, security, governance, and deployment flexibility.
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-500">
                    01 — {String(platformCapabilities.length).padStart(2, '0')}
                  </span>
                </div>
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {platformCapabilities.map((cap, i) => {
                    const CapIcon = cap.icon;
                    return (
                      <motion.li
                        key={cap.label}
                        {...fadeUp}
                        transition={{ ...fadeUp.transition, delay: 0.05 + i * 0.025 }}
                        className="landing-capability-tile group"
                      >
                        <span className="landing-capability-tile__num" aria-hidden>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="landing-capability-tile__icon">
                          <CapIcon className="h-4 w-4" strokeWidth={2} aria-hidden />
                        </span>
                        <span className="landing-capability-tile__label">{cap.label}</span>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Platform impact */}
      <section id="impact" className="scroll-mt-28 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Platform impact</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Delivering Measurable Business Outcomes
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Petrolenz is designed to deliver quantifiable improvements across engineering,
              procurement, and construction—reducing effort, rework, and risk at every stage.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {PLATFORM_IMPACT_METRICS.map((metric, i) => {
              const MetricIcon = metric.icon;
              return (
                <motion.article
                  key={metric.label}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.06 + i * 0.05 }}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition hover:shadow-[0_18px_44px_-20px_rgba(15,23,42,0.2)] sm:p-7"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: metric.accent }}
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-70 blur-2xl"
                    style={{ background: metric.accentSoft }}
                    aria-hidden
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    <p
                      className="text-3xl font-extrabold tracking-tight sm:text-[2.1rem]"
                      style={{ color: metric.accent }}
                    >
                      {metric.value}
                    </p>
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition duration-300 group-hover:scale-105"
                      style={{ backgroundColor: metric.accentSoft, color: metric.accent }}
                    >
                      <MetricIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </span>
                  </div>
                  <p className="relative mt-3 text-sm font-semibold leading-snug text-slate-800 sm:text-[0.9375rem]">
                    {metric.label}
                  </p>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.2 }}
            className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-[#0b4d99]/[0.06] via-blue-50/80 to-cyan-50/60 px-6 py-6 text-center sm:flex-row sm:px-8 sm:text-left"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
              <Sparkles className="h-6 w-6" strokeWidth={1.75} aria-hidden />
            </span>
            <p className="text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
              <strong className="font-bold text-[#0b4d99]">Significant improvement</strong> in
              project visibility, schedule predictability, and decision confidence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why */}
      <section id="why" className="landing-why-section scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-why-panel relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative grid gap-10 p-8 sm:p-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 lg:p-12 xl:p-14">
              <div className="text-center lg:text-left">
                <SectionLabel dark>Why Petrolenz</SectionLabel>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.35rem] lg:leading-tight">
                  Built by engineers, for engineering organizations.
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 lg:mx-0 lg:text-lg">
                  Unlike generic enterprise software, Petrolenz is developed by Petrokens around
                  real-world engineering workflows, multidisciplinary coordination, and construction
                  challenges—reflecting decades of industry experience to ensure measurable business
                  value.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <a
                    href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-slate-100"
                  >
                    Request demonstration
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                  <a
                    href="#modules"
                    onClick={(e) => handleAnchorClick(e, '#modules')}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                  >
                    View modules
                    <ChevronRight className="h-4 w-4 opacity-70" aria-hidden />
                  </a>
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {WHY_PILLARS.map((pillar, i) => {
                  const PillarIcon = pillar.icon;
                  return (
                    <motion.li
                      key={pillar.title}
                      {...fadeUp}
                      transition={{ ...fadeUp.transition, delay: 0.08 + i * 0.06 }}
                      className="landing-why-pillar rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm sm:p-5"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#93c5fd] ring-1 ring-white/10">
                        <PillarIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                      </span>
                      <h3 className="mt-3 text-sm font-bold text-white sm:text-base">{pillar.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {pillar.description}
                      </p>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            <div className="relative border-t border-white/10 px-8 py-4 sm:px-10 lg:px-12">
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center text-xs font-medium text-slate-400 sm:justify-between sm:text-left">
                <span className="inline-flex items-center gap-2">
                  <Brain className="h-4 w-4 text-[#7eb8ff]" aria-hidden />
                  Executive perspective
                </span>
                <span className="max-w-2xl">
                  The future of project delivery depends on converting engineering information into
                  actionable intelligence—connecting knowledge, controls, and readiness for
                  successful delivery in complex environments.
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer scroll-mt-28">
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-12 sm:pb-14 sm:pt-16 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-footer-panel relative overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-white shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)]"
          >
            <div className="landing-footer-panel__accent" aria-hidden />
            <div className="landing-footer-panel__mesh" aria-hidden />

            <div className="landing-footer-ink relative grid gap-10 p-8 sm:p-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12 lg:p-12">
              <div className="text-center lg:text-left">
                <img src={logo} alt="Petrokens" className="mx-auto h-12 w-auto sm:h-[3.25rem] lg:mx-0" />
                <h2 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl lg:text-[2rem] lg:leading-tight">
                  Ready to Transform
                  <span className="block sm:inline sm:ml-1">Project Execution?</span>
                </h2>
                <p className="landing-footer-muted mx-auto mt-4 max-w-lg text-sm leading-relaxed sm:text-base lg:mx-0">
                  Request a personalized Petrolenz demonstration today—and see how the EPC
                  Intelligence Platform improves quality, reduces risk, and accelerates delivery.
                </p>
                <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
                  {FOOTER_WORKSPACES.map((ws) => (
                    <li key={ws.label}>
                      <Link
                        to={ws.to}
                        className="landing-footer-workspace inline-flex flex-col rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-2.5 text-left transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {ws.label}
                        </span>
                        <span className="landing-footer-muted text-xs font-medium">{ws.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col items-center gap-4 lg:items-stretch">
                <div className="landing-footer-cta-card w-full max-w-md rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/50 p-6 text-center lg:max-w-none lg:text-left">
                  <p className="text-sm font-semibold">Start the conversation</p>
                  <p className="landing-footer-muted mt-1 text-xs">
                    Email{' '}
                    <a href="mailto:info@petrolenz.com" className="font-semibold underline">
                      info@petrolenz.com
                    </a>{' '}
                    or sign in to your workspace.
                  </p>
                  <a
                    href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                    className="landing-footer-cta-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5 sm:w-auto lg:w-full"
                  >
                    Request Petrolenz Demo
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                  <Link
                    to="/login"
                    className="landing-footer-cta-secondary mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border bg-white px-5 py-2.5 text-sm font-medium transition lg:w-full"
                  >
                    Sign in to the platform
                    <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>

            <div className="landing-footer-ink relative border-t border-slate-100 px-8 py-8 sm:px-10 lg:px-12">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-12">
                <nav aria-label="Landing page sections">
                  <p className="landing-footer-label text-[10px] font-bold uppercase tracking-[0.18em]">
                    Explore
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    {navLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          onClick={(e) => handleAnchorClick(e, link.href)}
                          className="landing-footer-nav-link text-sm font-medium transition"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="flex flex-col gap-2 text-center sm:items-end sm:text-right lg:text-right">
                  <p className="landing-footer-muted text-xs leading-relaxed">
                    Developed by Petrokens · Chennai, India ·{' '}
                    <a href="mailto:info@petrolenz.com" className="font-medium underline">
                      info@petrolenz.com
                    </a>
                  </p>
                  <p className="landing-footer-muted text-xs leading-relaxed">
                    Global coverage: Middle East · Asia Pacific · Europe · Africa · Americas
                  </p>
                  <p className="landing-footer-muted text-xs">
                    © {new Date().getFullYear()} Petrokens. PETROLENZ™ — The EPC Intelligence
                    Platform.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>
    </motion.div>
  );
}
