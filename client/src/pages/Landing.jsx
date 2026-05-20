import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Cloud,
  FileSearch,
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
  Workflow,
  X,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import logo from '@/assets/logo.png';
import heroBgVideo from '@/assets/bg.mkv?url';
import './Landing.css';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-48px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

const intelligenceModules = [
  {
    icon: FileSearch,
    num: '01',
    title: 'Deliverable Quality Intelligence',
    description:
      'Intelligent validation of engineering calculations, reports, drawings, and technical deliverables.',
    featured: true,
  },
  {
    icon: Layers,
    num: '02',
    title: 'Cross Document Intelligence',
    description: 'Automated consistency verification across multidisciplinary documents.',
  },
  {
    icon: GitBranch,
    num: '03',
    title: 'Revision Impact Intelligence',
    description: 'Understand engineering changes and downstream effects instantly.',
  },
  {
    icon: BarChart3,
    num: '04',
    title: 'Technical Evaluation Intelligence (TBE/TQ)',
    description: 'Accelerate technical clarifications and bid evaluations.',
  },
  {
    icon: HardHat,
    num: '05',
    title: 'Construction Review Intelligence',
    description: 'Improve constructability and execution readiness.',
  },
];

const ecosystemDomains = [
  {
    title: 'Engineering',
    items: ['Design validation', 'Optimization', 'Compliance', 'Knowledge automation'],
  },
  {
    title: 'Project Delivery',
    items: ['Progress intelligence', 'Collaboration', 'Workflow automation'],
  },
  {
    title: 'Procurement',
    items: ['Technical evaluation', 'Vendor intelligence', 'Decision support'],
  },
  {
    title: 'Construction',
    items: ['Constructability', 'Execution readiness', 'Site intelligence'],
  },
  {
    title: 'Operations',
    items: ['Digital twin', 'Asset intelligence', 'Performance monitoring'],
  },
  {
    title: 'Data & AI',
    items: ['Predictive analytics', 'Engineering copilots', 'Intelligent recommendations'],
  },
];

const platformCapabilities = [
  'Multi-disciplinary engineering intelligence',
  'Cross-document understanding',
  'AI-assisted technical review',
  'Traceability and knowledge retention',
  'Workflow integration',
  'Scalable modular architecture',
  'Cloud-ready deployment',
  'Secure and configurable environment',
];

const stats = [
  {
    value: '5',
    label: 'Intelligence modules',
    description: 'Purpose-built apps for validation, consistency, and technical evaluation.',
    icon: Layers,
  },
  {
    value: '6',
    label: 'Lifecycle domains',
    description: 'Coverage from engineering through operations and data & AI.',
    icon: Network,
  },
  {
    value: '8',
    label: 'Platform capabilities',
    description: 'Enterprise-ready intelligence, security, and cloud deployment.',
    icon: BarChart3,
  },
  {
    value: '∞',
    label: 'Engineering intelligence',
    description: 'Continuous intelligence that scales with your portfolio.',
    icon: Sparkles,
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
  { href: '#ecosystem', label: 'Ecosystem', accent: '#0891b2' },
  { href: '#capabilities', label: 'Capabilities', accent: '#4f46e5' },
  { href: '#why', label: 'Why us', accent: '#7c3aed' },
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

function NavLink({ href, label, onClick, dark, accent }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        handleAnchorClick(e, href);
        onClick?.(e);
      }}
      style={{ '--nav-accent': accent }}
      className={`landing-nav-link group relative shrink-0 rounded-2xl px-3 py-2 text-[13px] transition-all duration-300 sm:px-4 sm:text-sm ${
        dark
          ? 'font-medium text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent'
          : 'font-bold tracking-[0.14em] text-slate-700 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4d99]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:tracking-[0.16em]'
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
          <motion.div className="grid w-full grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[minmax(10rem,1fr)_minmax(36rem,56rem)_minmax(10rem,1fr)] lg:gap-8 xl:gap-10">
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
                className={`h-9 w-auto shrink-0 transition-all sm:h-10 ${scrolled ? '' : 'brightness-0 invert'}`}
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
                      ? 'landing-header-cta--scrolled'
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
                className={`rounded-lg p-2 lg:hidden ${scrolled ? 'text-slate-700' : 'text-white'}`}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMobileMenuOpen((o) => !o)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {mobileMenuOpen && (
          <div className="landing-header-mobile border-t border-slate-200/80 bg-gradient-to-b from-white to-slate-50 px-5 py-5 shadow-xl lg:hidden">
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
            className="mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 content-center gap-12 overflow-y-auto overflow-x-hidden px-5 py-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-10 lg:py-8"
          >
            <motion.div className="max-w-xl lg:max-w-none">
            <h1 className="landing-hero-title mt-2 text-[2rem] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem] xl:text-[3rem]">
              <span className="text-slate-50">Engineering </span>
              <span className="landing-hero-gradient-word">Intelligence</span>
              <span className="text-slate-50"> Platform</span>
            </h1>
            <p className="landing-hero-tagline mt-5 max-w-xl text-pretty sm:mt-6">
              Engineering Beyond Documents.
              <br />
              Intelligence Beyond Automation.
            </p>
            <p className="landing-hero-lead mt-4 max-w-xl text-pretty sm:mt-5">
              PETROLENZ™ transforms how industrial and engineering projects are reviewed,
              validated, optimized, and executed—connecting knowledge, data, and intelligent
              decisions in one ecosystem.
            </p>
          </motion.div>

          {/* Intelligence Hub — single floating card */}
          <div className="landing-perspective relative mx-auto hidden w-full max-w-md lg:mx-0 lg:mr-0 lg:block lg:max-w-[420px] lg:justify-self-end">
            <div
              ref={heroHubTilt.ref}
              onMouseMove={heroHubTilt.onMove}
              onMouseLeave={heroHubTilt.onLeave}
              className="landing-3d-card landing-hero-hub landing-hero-hub-glow rounded-3xl border border-[rgba(59,130,246,0.28)] bg-gradient-to-br from-[#0c2347]/92 to-[#040d1c]/95 p-6 shadow-2xl backdrop-blur-md sm:p-7"
            >
              <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">Intelligence Hub</h2>
                  <p className="mt-1.5 text-sm leading-snug text-white/45">
                    Orchestrate modules from one surface
                  </p>
                </div>
                <div className="flex w-fit shrink-0 items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <span className="text-[11px] font-semibold tracking-wide text-emerald-50/95">
                    3 Active syncs
                  </span>
                </div>
              </div>
              <ul className="mt-5 space-y-2">
                {intelligenceModules.slice(0, 2).map((m) => (
                  <li
                    key={m.num}
                    className="group flex cursor-default items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] px-3.5 py-3.5 transition hover:border-white/12 hover:bg-white/[0.07]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(59,130,246,0.22)] text-[#93c5fd] ring-1 ring-white/10">
                      <m.icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-snug text-white">{m.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/48">{m.description}</p>
                    </div>
                    <ChevronRight className="mt-1.5 h-4 w-4 shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-[#93c5fd]" />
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

      {/* Platform — reference UI: headline + CTAs · vertical stepper · lifecycle dashboard · bar */}
      <section id="platform" className="landing-platform-section scroll-mt-28 py-16 sm:py-20 lg:py-24">
        <div className="landing-platform-shell mx-auto max-w-[1340px] px-5 lg:px-10">
          <div className="landing-showcase-grid">
            <motion.div {...fadeUp} className="landing-showcase-copy">
              <SectionLabel mutedLines tone="hero">
                Unified platform
              </SectionLabel>
              <h2 className="landing-showcase-heading mt-5 text-[1.85rem] font-bold tracking-[-0.025em] text-[color:var(--lp-hero-ink)] sm:text-[2rem] lg:text-[2.2rem]">
                A unified platform for{' '}
                <span className="text-[color:var(--lp-hero-accent)]">intelligent engineering</span>
              </h2>
              <p className="mt-5 max-w-lg text-[1.02rem] leading-relaxed text-[color:var(--lp-hero-muted)]">
                Connect engineering knowledge, project data, and intelligent decisions—purpose-built for
                EPC contractors, asset owners, and industrial operators across the full lifecycle.
              </p>

              <div className="landing-showcase-mini-cards mt-9">
                {[
                  {
                    icon: Workflow,
                    title: 'Full lifecycle',
                    text: 'From concept through operations.',
                  },
                  {
                    icon: Network,
                    title: 'Multidisciplinary intelligence',
                    text: 'One operational hub for every discipline.',
                  },
                  {
                    icon: Link2,
                    title: 'Actionable intelligence',
                    text: 'Turn engineering data into next steps.',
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

      {/* Modules — bento */}
      <section
        id="modules"
        className="scroll-mt-28 bg-[color:color-mix(in_srgb,var(--lp-platform-bg)_58%,var(--lp-surface))] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="max-w-2xl">
            <SectionLabel>Intelligence modules</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Current intelligence modules
            </h2>
            <p className="mt-4 text-slate-600">
              Purpose-built applications for validation, consistency, impact analysis, and
              technical evaluation across your engineering portfolio.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {intelligenceModules.map((mod, i) => (
              <motion.article
                key={mod.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.05 }}
                className={`landing-module-card landing-3d-card landing-surface-card landing-card-shine group rounded-2xl p-7 ${
                  mod.featured ? 'sm:col-span-2 lg:col-span-2 lg:row-span-1' : ''
                }`}
              >
                <motion.div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-xs font-bold text-[color:var(--lp-hero-accent)]">
                    {mod.num}
                  </span>
                  <span className="landing-icon-glow flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[color:var(--lp-hero-accent-mid)] to-[color:var(--lp-hero-accent)] text-white shadow-md shadow-[rgba(37,99,235,0.22)] transition group-hover:scale-105">
                    <mod.icon className="h-6 w-6" />
                  </span>
                </motion.div>
                <h3
                  className={`mt-5 font-semibold text-slate-900 ${mod.featured ? 'text-xl sm:text-2xl' : 'text-lg'}`}
                >
                  {mod.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{mod.description}</p>
                {mod.featured && (
                  <p className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[#0b4d99]">
                    Core module
                    <ChevronRight className="h-4 w-4" />
                  </p>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Ecosystem */}
      <section
        id="ecosystem"
        className="landing-grid-bg scroll-mt-28 bg-[#061428] py-20 text-white sm:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel dark>Expanding ecosystem</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Engineering intelligence across every domain
            </h2>
            <p className="mt-5 text-base text-white/60 sm:text-lg">
              Continuous development of new intelligent applications—from engineering and delivery to
              procurement, construction, operations, and data &amp; AI.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ecosystemDomains.map((domain, i) => (
              <motion.div
                key={domain.title}
                {...fadeUp}
                transition={{ delay: i * 0.04 }}
                className="landing-eco-card landing-3d-card landing-glow-eco rounded-2xl p-6"
              >
                <h3 className="text-lg font-semibold text-[#7eb8ff]">{domain.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {domain.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-white/70">
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#2d7dd2]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="scroll-mt-28 py-20 sm:py-28">
        <motion.div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="landing-3d-panel overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-200/40">
            <motion.div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="bg-gradient-to-br from-[#0b4d99] to-[#061428] p-10 text-white lg:p-14">
                <SectionLabel dark>Capabilities</SectionLabel>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">Platform capabilities</h2>
                <p className="mt-4 text-white/70">
                  Enterprise-grade infrastructure for multidisciplinary teams—secure, scalable, and
                  ready for cloud deployment.
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm">
                    <Shield className="h-4 w-4 text-[#7eb8ff]" />
                    Secure
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm">
                    <Cloud className="h-4 w-4 text-[#7eb8ff]" />
                    Cloud-ready
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm">
                    <Sparkles className="h-4 w-4 text-[#7eb8ff]" />
                    AI-assisted
                  </span>
                </div>
              </div>
              <ul className="grid gap-3 p-8 sm:grid-cols-2 sm:p-10 lg:p-12">
                {platformCapabilities.map((cap, i) => (
                  <motion.li
                    key={cap}
                    {...fadeUp}
                    transition={{ delay: i * 0.03 }}
                    className="landing-cap-item flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0b4d99]" />
                    {cap}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Why */}
      <section id="why" className="scroll-mt-28 bg-white pb-8 pt-4 sm:pb-12">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-glow-banner relative overflow-hidden rounded-3xl px-8 py-14 text-center sm:px-16 sm:py-20"
          >
            <motion.div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#0b4d99_0%,_#061428_70%)]" />
            <div className="landing-grid-bg absolute inset-0 opacity-30" />
            <Brain className="landing-icon-glow relative mx-auto h-12 w-12 rounded-2xl p-2 text-[#7eb8ff]" />
            <h2 className="relative mt-6 text-3xl font-bold text-white sm:text-4xl">
              Why PETROLENZ?
            </h2>
            <p className="relative mx-auto mt-5 max-w-2xl text-xl font-medium text-white/95">
              Engineering teams should spend less time checking—and more time engineering.
            </p>
            <p className="relative mx-auto mt-4 max-w-3xl text-base leading-relaxed text-white/65">
              PETROLENZ converts engineering data into actionable intelligence—helping organizations
              deliver faster, improve quality, reduce rework, and make better technical decisions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#f4f7fc]">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-10">
          <div className="flex flex-col items-center gap-8 text-center">
            <img src={logo} alt="Petrokens" className="h-11 w-auto opacity-90" />
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#668fbf]">
                PETROLENZ™
              </p>
              <p className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                One platform. Unlimited engineering intelligence.
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/login"
                className="landing-header-cta landing-glow-cta landing-header-cta--scrolled inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-bold text-white"
              >
                Sign in to the platform
                <ArrowRight className="h-5 w-5" />
              </Link>
            </motion.div>
            <nav className="flex flex-wrap justify-center gap-6 pt-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="text-sm text-slate-500 transition hover:text-[color:var(--lp-hero-accent)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} Petrokens. PETROLENZ™ Engineering Intelligence Platform.
            </p>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}
