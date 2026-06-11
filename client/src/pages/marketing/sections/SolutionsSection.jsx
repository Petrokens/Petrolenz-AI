import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Brain,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  HardHat,
  Lightbulb,
  Link2,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { EcosystemExplorer } from '../components/EcosystemExplorer';
import { MARKETING_PAGES } from '../config';

const SOLUTIONS_MODULES = [
  { abbr: 'DQI', label: 'Deliverable quality' },
  { abbr: 'CDI', label: 'Cross-document consistency' },
  { abbr: 'EDI', label: 'Engineering decisions' },
  { abbr: 'TEI', label: 'Technical evaluation' },
  { abbr: 'RII', label: 'Revision impact' },
  { abbr: 'CRI', label: 'Construction review' },
  { abbr: 'PRI', label: 'Project risk' },
  { abbr: 'PCI', label: 'Project controls' },
];

const EXCELLENCE_AREAS = [
  {
    id: 'engineering',
    title: 'Engineering Excellence',
    icon: Settings2,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    challenge:
      'Manual reviews, inconsistent deliverables, and late-stage design corrections.',
    solution: 'DQI (quality assurance), CDI (multidisciplinary consistency), and EDI (knowledge support).',
    outcome:
      'Improved quality, reduced rework, faster review cycles, and higher productivity.',
    modules: ['DQI', 'CDI', 'EDI'],
  },
  {
    id: 'procurement',
    title: 'Procurement Excellence',
    icon: Briefcase,
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.12)',
    challenge:
      'Lengthy vendor evaluations, large bid packages, and manual compliance reviews.',
    solution:
      'TEI (technical compliance assessment, deviation identification, and bid evaluation support).',
    outcome: 'Faster vendor selection, improved procurement quality, and accelerated cycles.',
    modules: ['TEI'],
  },
  {
    id: 'change-management',
    title: 'Change Management Excellence',
    icon: GitBranch,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
    challenge: 'Hidden revision impacts, missed updates, and change-related rework.',
    solution:
      'RII (engineering dependency analysis, impact mapping, and change-risk evaluation).',
    outcome: 'Reduced change-related risk, faster implementation, and better stakeholder alignment.',
    modules: ['RII'],
  },
  {
    id: 'construction',
    title: 'Construction Excellence',
    icon: HardHat,
    accent: '#ea580c',
    accentSoft: 'rgba(234, 88, 12, 0.12)',
    challenge: 'Construction rework, installation conflicts, and execution delays.',
    solution: 'CRI (constructability assessments, installation reviews, and sequencing reviews).',
    outcome: 'Reduced site rework, improved installation efficiency, and faster delivery.',
    modules: ['CRI'],
  },
  {
    id: 'project-performance',
    title: 'Project Performance Excellence',
    icon: BarChart3,
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
    challenge: 'Limited visibility, late risk identification, and reactive decision-making.',
    solution: 'PRI (risk prediction, early warnings) and PCI (schedule analysis, forecasting, earned value insights).',
    outcome: 'Improved predictability, enhanced executive visibility, and better forecasting accuracy.',
    modules: ['PRI', 'PCI'],
  },
  {
    id: 'enterprise-knowledge',
    title: 'Enterprise Knowledge Excellence',
    icon: Brain,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.12)',
    challenge: 'Knowledge loss, retirement of experts, and inconsistent decision-making.',
    solution: 'EDI (technical guidance, lessons learned, and knowledge retention).',
    outcome: 'Improved consistency, faster onboarding, and long-term knowledge preservation.',
    modules: ['EDI'],
  },
];

function ExcellenceCard({ area, index }) {
  const AreaIcon = area.icon;

  return (
    <motion.article
      id={area.id}
      {...fadeUp}
      transition={{ ...fadeUp.transition, delay: 0.04 + index * 0.05 }}
      className="landing-solutions-excellence-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition"
      style={{ '--solution-accent': area.accent }}
    >
      <span className="landing-solutions-excellence-card__accent" aria-hidden />
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-60 blur-2xl"
        style={{ background: area.accentSoft }}
        aria-hidden
      />

      <div className="relative p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm transition duration-300 group-hover:scale-105"
              style={{ backgroundColor: area.accentSoft, color: area.accent }}
            >
              <AreaIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900 sm:text-xl">{area.title}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {area.modules.map((mod) => (
                  <span
                    key={mod}
                    className="inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: area.accentSoft, color: area.accent }}
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <dl className="mt-6 space-y-4">
          <div className="landing-solutions-excellence-row rounded-xl border border-rose-100/90 bg-rose-50/50 p-4">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-rose-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
              Challenge
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate-700">{area.challenge}</dd>
          </div>

          <div
            className="landing-solutions-excellence-row rounded-xl border p-4"
            style={{
              borderColor: `color-mix(in srgb, ${area.accent} 18%, #e2e8f0)`,
              backgroundColor: `color-mix(in srgb, ${area.accent} 6%, white)`,
            }}
          >
            <dt
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]"
              style={{ color: area.accent }}
            >
              <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
              Solution
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate-700">{area.solution}</dd>
          </div>

          <div className="landing-solutions-excellence-row rounded-xl border border-emerald-100/90 bg-emerald-50/50 p-4">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
              Outcome
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate-700">{area.outcome}</dd>
          </div>
        </dl>
      </div>
    </motion.article>
  );
}

export function SolutionsSection() {
  return (
    <>
      {/* Hero */}
      <section className="landing-solutions-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-solutions-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">Solutions</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Transforming Every Stage of{' '}
                <span className="landing-solutions-hero-accent">Project Execution</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                The Petrolenz platform delivers specialized intelligence solutions addressing critical
                challenges across engineering, procurement, construction, and project management to
                improve quality, reduce risk, and increase productivity.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#solutions-excellence"
                  className="landing-solutions-hero-cta inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
                >
                  Explore solutions
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                  className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
                >
                  Request demonstration
                  <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
                </a>
              </div>
              <p className="mt-6 text-sm font-medium text-slate-500">
                <span className="font-bold text-[#2563eb]">6</span> excellence domains ·{' '}
                <span className="font-bold text-[#2563eb]">8</span> intelligence modules
              </p>
            </motion.div>

            <div className="landing-solutions-hero-mosaic grid grid-cols-4 gap-2.5 sm:gap-3">
              {SOLUTIONS_MODULES.map((mod, i) => (
                <motion.a
                  key={mod.abbr}
                  href="#solutions-excellence"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.08 + i * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="landing-solutions-hero-tile group flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-2 py-3.5 text-center shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:px-3 sm:py-4"
                >
                  <span className="text-sm font-extrabold tracking-tight text-[#2563eb] sm:text-base">
                    {mod.abbr}
                  </span>
                  <span className="mt-1.5 text-[9px] font-semibold leading-tight text-slate-500 sm:text-[10px]">
                    {mod.label}
                  </span>
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Excellence areas */}
      <section
        id="solutions-excellence"
        className="landing-solutions-section scroll-mt-28 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Intelligence solutions</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Specialized Solutions for Every Project Stage
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Each excellence domain pairs proven intelligence modules with measurable outcomes —
              from engineering quality through procurement, change management, construction, and
              enterprise knowledge.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {EXCELLENCE_AREAS.map((area, i) => (
              <ExcellenceCard key={area.id} area={area} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Integrated ecosystem */}
      <section className="landing-ecosystem-section scroll-mt-28 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Integrated intelligence ecosystem</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Connected Intelligence Across the Lifecycle
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Engineering quality influences procurement, which influences construction and project
              performance. Petrolenz creates a connected ecosystem where intelligence flows seamlessly
              across the lifecycle.
            </p>
          </motion.div>

          <EcosystemExplorer />

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.12 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-4 py-2 font-medium">
              <Link2 className="h-4 w-4 text-[#2563eb]" aria-hidden />
              Engineering → Procurement → Construction → Performance
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-4 py-2 font-medium">
              <Sparkles className="h-4 w-4 text-[#7c3aed]" aria-hidden />
              Knowledge retained across every phase
            </span>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-solutions-cta relative overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 p-8 text-center shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-10 lg:p-14"
          >
            <div className="landing-solutions-cta__mesh" aria-hidden />
            <div className="relative">
              <SectionLabel>Get started</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Explore the Intelligence Solutions Transforming Project Delivery
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                See how Petrolenz modules work together to improve quality, reduce risk, and accelerate
                delivery across your engineering and construction programs.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                  className="landing-solutions-hero-cta inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition hover:scale-[1.02]"
                >
                  Request Demonstration
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Consultation%20Request"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/50"
                >
                  <Calendar className="h-4 w-4 text-[#2563eb]" aria-hidden />
                  Schedule Consultation
                </a>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Or explore the{' '}
                <Link to={MARKETING_PAGES.platform} className="font-semibold text-[#2563eb] underline">
                  platform
                </Link>{' '}
                and{' '}
                <Link to={MARKETING_PAGES.whyPetrolenz} className="font-semibold text-[#2563eb] underline">
                  business outcomes
                </Link>{' '}
                that power these solutions.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
