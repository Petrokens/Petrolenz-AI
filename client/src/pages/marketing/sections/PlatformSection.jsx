import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  ChevronRight,
  Cloud,
  Database,
  FileText,
  HardDrive,
  Layers,
  Network,
  Server,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { EcosystemExplorer } from '../components/EcosystemExplorer';
import { MARKETING_PAGES } from '../config';
import { ecosystemDomains } from '../data';
import { useDemoRequest } from '../context/DemoRequestContext';

const DEPLOYMENT_OPTIONS = [
  { icon: Cloud, label: 'Cloud', description: 'Managed SaaS with global availability' },
  { icon: Server, label: 'Private Cloud', description: 'Dedicated tenant isolation' },
  { icon: Network, label: 'Hybrid', description: 'Bridge on-premise and cloud workloads' },
  { icon: HardDrive, label: 'On-Premise', description: 'Full control within your perimeter' },
];

const SECURITY_FEATURES = [
  'Role-Based Access Control',
  'Audit Trails',
  'Data Governance',
  'Secure Data Management',
];

const DATA_SOURCES = [
  {
    icon: FileText,
    title: 'Engineering deliverables',
    items: ['P&IDs', 'Datasheets', 'Specifications', 'Models'],
  },
  {
    icon: Calendar,
    title: 'Project information',
    items: ['Schedules', 'Cost reports', 'Risk reports'],
  },
  {
    icon: Database,
    title: 'Enterprise systems',
    items: ['DMS', 'ERP', 'Project controls'],
  },
];

const INTELLIGENCE_LAYERS = [
  {
    icon: Layers,
    label: 'Engineering Knowledge',
    detail: 'Deliverables, standards, and technical validation',
    accent: '#2563eb',
  },
  {
    icon: Database,
    label: 'Project Information',
    detail: 'Schedules, controls, procurement, and enterprise data',
    accent: '#0891b2',
  },
  {
    icon: Brain,
    label: 'Decision Intelligence',
    detail: 'Insights, risk visibility, and actionable outcomes',
    accent: '#7c3aed',
  },
];

const STAKEHOLDERS = [
  {
    icon: Users,
    role: 'Engineering / Project Directors',
    benefit: 'Improve quality, governance, and delivery predictability.',
  },
  {
    icon: Building2,
    role: 'Engineering / Construction Managers',
    benefit: 'Improve coordination, review efficiency, and constructability.',
  },
  {
    icon: Briefcase,
    role: 'Procurement / Controls Managers',
    benefit: 'Accelerate evaluations and improve forecasting.',
  },
  {
    icon: Sparkles,
    role: 'Digital Leaders & Owner Operators',
    benefit: 'Enable intelligent execution and improve operational readiness.',
  },
];

export function PlatformSection() {
  const { openDemoRequest } = useDemoRequest();

  return (
    <>
      {/* Hero — intelligence pipeline (centered flow diagram) */}
      <section className="landing-platform-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-platform-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-4xl text-center">
            <SectionLabel tone="hero">Platform</SectionLabel>
            <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
              Connecting{' '}
              <span className="landing-platform-hero-accent">Engineering Knowledge</span>, Project
              Information, and Decision Intelligence
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Despite investments in engineering systems, organizations struggle with fragmented
              information and delayed risk identification. Petrolenz serves as the intelligence layer
              across project execution—transforming data into actionable insights.
            </p>
          </motion.div>

          <div className="landing-platform-hero-flow mx-auto mt-10 max-w-5xl">
            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch md:gap-3">
              {INTELLIGENCE_LAYERS.map((layer, i) => {
                const LayerIcon = layer.icon;
                return (
                  <div key={layer.label} className="contents">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="landing-platform-hero-node flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 text-center shadow-[0_16px_40px_-24px_rgba(15,23,42,0.14)] sm:p-6"
                    >
                      <span
                        className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${layer.accent}14`, color: layer.accent }}
                      >
                        <LayerIcon className="h-6 w-6" aria-hidden />
                      </span>
                      <h2 className="mt-4 text-sm font-bold text-slate-900 sm:text-base">{layer.label}</h2>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        {layer.detail}
                      </p>
                      <span
                        className="mt-4 inline-flex self-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tabular-nums"
                        style={{ backgroundColor: `${layer.accent}12`, color: layer.accent }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </motion.div>
                    {i < INTELLIGENCE_LAYERS.length - 1 ? (
                      <div
                        className="landing-platform-hero-connector hidden items-center justify-center md:flex"
                        aria-hidden
                      >
                        <ChevronRight className="h-5 w-5 text-slate-300" />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.2 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => openDemoRequest('platform-hero-cta')}
              className="landing-footer-cta-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
            >
              Request demonstration
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            <Link
              to={MARKETING_PAGES.solutions}
              className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
            >
              Explore solutions
              <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Why Project Intelligence Matters */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Why it matters</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Why Project Intelligence Matters
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Modern projects involve thousands of deliverables, multiple disciplines, global teams,
              complex supply chains, and frequent design changes. While information grows, visibility
              decreases—leading to rework and inefficiencies. The industry requires intelligence-driven
              execution.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              { stat: '1,000+', label: 'Deliverables per major project' },
              { stat: 'Multi', label: 'Disciplines & global teams' },
              { stat: 'High', label: 'Design change frequency' },
              { stat: 'Low', label: 'Cross-functional visibility' },
            ].map((item) => (
              <div
                key={item.label}
                className="landing-platform-stat-card rounded-2xl border border-slate-200/90 bg-slate-50/80 p-6 text-center"
              >
                <p className="text-2xl font-bold tracking-tight text-[#0b4d99] sm:text-3xl">{item.stat}</p>
                <p className="mt-2 text-sm font-medium leading-snug text-slate-600">{item.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Intelligence Framework */}
      <section className="landing-platform-section scroll-mt-28 py-16 sm:py-20 lg:py-24">
        <div className="landing-platform-shell mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel mutedLines tone="hero">
              The Petrolenz Intelligence Framework
            </SectionLabel>
            <h2 className="landing-showcase-heading mt-5 text-3xl font-bold tracking-tight text-[color:var(--lp-hero-ink)] sm:text-4xl">
              Five interconnected domains supporting the complete project lifecycle
            </h2>
          </motion.div>

          <EcosystemExplorer />

          <motion.ol
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            {ecosystemDomains.map((domain, i) => {
              const DomainIcon = domain.icon;
              return (
                <li
                  key={domain.title}
                  className="landing-platform-domain-card rounded-2xl border border-white/90 bg-white p-5 shadow-sm"
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
                    style={{ backgroundColor: domain.accentSoft, color: domain.accent }}
                  >
                    {i + 1}
                  </span>
                  <div className="mt-3 flex items-center gap-2">
                    <DomainIcon className="h-4 w-4" style={{ color: domain.accent }} strokeWidth={2} aria-hidden />
                    <h3 className="text-sm font-bold text-slate-900">{domain.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{domain.blurb}</p>
                </li>
              );
            })}
          </motion.ol>
        </div>
      </section>

      {/* Platform Architecture */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Architecture</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Platform Architecture
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Petrolenz operates as an intelligence layer above existing systems—extracting knowledge
              without replacing established tools.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="landing-platform-architecture mt-12 overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-white shadow-[0_28px_64px_-32px_rgba(15,23,42,0.14)]"
          >
            <div className="landing-capabilities-panel__accent" aria-hidden />
            <div className="grid gap-0 lg:grid-cols-3">
              {DATA_SOURCES.map((source) => {
                const SourceIcon = source.icon;
                return (
                  <div
                    key={source.title}
                    className="landing-platform-arch-source border-b border-slate-100 p-8 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                      <SourceIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-slate-900">{source.title}</h3>
                    <ul className="mt-3 space-y-2">
                      {source.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-sm text-slate-600"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563eb]" aria-hidden />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="landing-platform-arch-layer flex flex-col items-center gap-4 border-t border-slate-200 bg-gradient-to-r from-slate-50 via-blue-50/40 to-slate-50 px-8 py-8 sm:flex-row sm:justify-center sm:gap-6">
              <div className="flex items-center gap-3 rounded-2xl border border-[#2563eb]/25 bg-white px-6 py-4 shadow-sm">
                <Layers className="h-6 w-6 text-[#2563eb]" strokeWidth={1.75} aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2563eb]">
                    Intelligence Layer
                  </p>
                  <p className="text-sm font-semibold text-slate-900">Petrolenz Platform</p>
                </div>
              </div>
              <ArrowRight className="hidden h-5 w-5 text-slate-400 sm:block" aria-hidden />
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
                <Brain className="h-6 w-6 text-[#7c3aed]" strokeWidth={1.75} aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7c3aed]">
                    Outcome
                  </p>
                  <p className="text-sm font-semibold text-slate-900">Actionable Intelligence</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Deployment Flexibility */}
      <section className="scroll-mt-28 py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Deployment</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Deployment Flexibility
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Enterprise-ready to meet global security and compliance requirements—deploy where your
              organization needs it.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.06 }}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {DEPLOYMENT_OPTIONS.map((option) => {
              const OptionIcon = option.icon;
              return (
                <div
                  key={option.label}
                  className="landing-platform-deploy-card rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-[#2563eb]/30 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563eb]/10 text-[#2563eb]">
                    <OptionIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{option.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{option.description}</p>
                </div>
              );
            })}
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            {SECURITY_FEATURES.map((feature) => (
              <span
                key={feature}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
              >
                <Shield className="h-4 w-4 text-[#0b4d99]/70" strokeWidth={2} aria-hidden />
                {feature}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Who Benefits */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Stakeholders</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Who Benefits
            </h2>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="mt-10 grid gap-4 sm:grid-cols-2"
          >
            {STAKEHOLDERS.map((stakeholder) => {
              const StakeholderIcon = stakeholder.icon;
              return (
                <li
                  key={stakeholder.role}
                  className="landing-platform-stakeholder flex gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-6 sm:p-7"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                    <StakeholderIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900">{stakeholder.role}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{stakeholder.benefit}</p>
                  </div>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </section>

      {/* Future + CTA */}
      <section className="landing-why-section scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-why-panel relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative p-8 text-center sm:p-10 lg:p-14">
              <SectionLabel dark>The future</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                The Future of Project Execution
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Organizations leveraging predictive insights and enterprise knowledge management will
                outperform those relying on manual coordination. Petrolenz provides the unified
                environment for this transformation.
              </p>

              <div className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-3 text-[#7eb8ff]">
                <TrendingUp className="h-5 w-5 shrink-0" aria-hidden />
                <p className="text-sm font-medium text-slate-400 sm:text-base">
                  Transform information into intelligence—at enterprise scale.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openDemoRequest('platform-executive-cta')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-slate-100"
                >
                  Request Petrolenz Demonstration
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <a
                  href="mailto:info@petrolenz.com?subject=Executive%20Consultation%20Request"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  Schedule Executive Consultation
                  <ChevronRight className="h-4 w-4 opacity-70" aria-hidden />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
