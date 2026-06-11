import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Brain,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Eye,
  FileSearch,
  Layers,
  Lightbulb,
  Link2,
  Network,
  Server,
  Shield,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';

const ARCHITECTURE_LAYERS = [
  {
    num: '01',
    title: 'Data Acquisition',
    description:
      'Captures engineering documents, project controls data, and operational documentation.',
    icon: Database,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.12)',
    items: ['Engineering documents', 'Project controls data', 'Operational documentation'],
  },
  {
    num: '02',
    title: 'Engineering Intelligence',
    description:
      'Transforms data into structured knowledge—content understanding, relationship mapping, and compliance assessment.',
    icon: Brain,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    items: ['Content understanding', 'Relationship mapping', 'Compliance assessment'],
  },
  {
    num: '03',
    title: 'Project Intelligence',
    description:
      'Transforms project data into actionable insights—performance analysis, risk prediction, and forecasting.',
    icon: BarChart3,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
    items: ['Performance analysis', 'Risk prediction', 'Forecasting'],
  },
  {
    num: '04',
    title: 'Decision Intelligence',
    description:
      'Supports decision-making with recommendations, risk mitigation guidance, and executive insights.',
    icon: Lightbulb,
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
    items: ['Recommendations', 'Risk mitigation guidance', 'Executive insights'],
  },
  {
    num: '05',
    title: 'Visualization',
    description:
      'Provides intuitive access through executive and engineering dashboards, risk heat maps, and compliance reports.',
    icon: Eye,
    accent: '#0b4d99',
    accentSoft: 'rgba(11, 77, 153, 0.12)',
    items: ['Executive dashboards', 'Risk heat maps', 'Compliance reports'],
  },
];

const CORE_FEATURES = [
  {
    title: 'Engineering Knowledge Engine',
    description:
      'Built by Petrokens around real engineering workflows, terminology, and discipline interfaces.',
    icon: Network,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
  },
  {
    title: 'Document Intelligence Framework',
    description:
      'Technical data extraction, cross-document correlation, version comparison, and consistency verification.',
    icon: FileSearch,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.12)',
  },
  {
    title: 'Project Analytics Engine',
    description:
      'Focuses on future outcomes via trend identification, critical path analysis, and delay prediction.',
    icon: Sparkles,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
  },
  {
    title: 'Enterprise Integration',
    description:
      'Enhances existing DMS, ERP, project controls, and digital twin environments without replacing them.',
    icon: Link2,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.12)',
  },
  {
    title: 'Security & Governance',
    description:
      'Role-based access, multi-level authorization, data encryption, audit trails, and compliance reporting.',
    icon: Shield,
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.12)',
  },
  {
    title: 'Deployment & Scalability',
    description:
      'Cloud, Private Cloud, Hybrid, or On-Premise. Scales for multi-project, multi-region, and global collaboration.',
    icon: Cloud,
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
  },
  {
    title: 'Digital Twin Readiness',
    description:
      'Designed for future integration with Asset Performance, Industrial IoT, and Predictive Maintenance systems.',
    icon: Cpu,
    accent: '#0b4d99',
    accentSoft: 'rgba(11, 77, 153, 0.12)',
  },
];

const DEPLOYMENT_OPTIONS = [
  { icon: Cloud, label: 'Cloud' },
  { icon: Server, label: 'Private Cloud' },
  { icon: Workflow, label: 'Hybrid' },
  { icon: Layers, label: 'On-Premise' },
];

const VISION_PIPELINE = [
  { label: 'Information', accent: '#64748b' },
  { label: 'Intelligence', accent: '#2563eb' },
  { label: 'Decisions', accent: '#7c3aed' },
  { label: 'Performance', accent: '#059669' },
];

export function TechnologySection() {
  return (
    <>
      {/* Hero */}
      <section className="landing-tech-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-tech-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-4xl text-center">
            <SectionLabel tone="hero">Technology</SectionLabel>
            <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
              Enterprise Technology Built for{' '}
              <span className="landing-tech-hero-accent">Project Intelligence</span>
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Petrolenz serves as the intelligence layer across the project ecosystem, combining
              engineering intelligence, document intelligence, project analytics, and knowledge
              management within a scalable enterprise architecture.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="landing-tech-hero-pillars mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              { icon: Brain, label: 'Engineering intelligence' },
              { icon: FileSearch, label: 'Document intelligence' },
              { icon: BarChart3, label: 'Project analytics' },
              { icon: Layers, label: 'Knowledge management' },
            ].map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className="landing-tech-hero-pillar flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white/80 px-4 py-3.5 shadow-sm backdrop-blur-sm"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0b4d99]/10 text-[#0b4d99]">
                    <PillarIcon className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="text-left text-xs font-semibold leading-snug text-slate-700 sm:text-sm">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Technology Vision */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-tech-vision relative overflow-hidden rounded-[1.35rem] border border-slate-200/90 p-8 sm:p-10 lg:p-12"
          >
            <div className="landing-tech-vision__bg" aria-hidden />
            <div className="relative mx-auto max-w-3xl text-center">
              <SectionLabel>The Petrolenz technology vision</SectionLabel>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Most systems store information—Petrolenz understands it
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                Developed by Petrokens, Petrolenz transforms information into intelligence,
                intelligence into decisions, and decisions into project performance.
              </p>
            </div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.08 }}
              className="relative mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
            >
              {VISION_PIPELINE.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2 sm:gap-3">
                  <span
                    className="landing-tech-vision-step rounded-full px-4 py-2 text-sm font-bold text-white shadow-sm"
                    style={{ backgroundColor: step.accent }}
                  >
                    {step.label}
                  </span>
                  {i < VISION_PIPELINE.length - 1 ? (
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
                  ) : null}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Platform Architecture — 5 Layers */}
      <section className="landing-tech-arch scroll-mt-28 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Platform architecture</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Five-Layer Intelligence Architecture
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              A progressive stack from raw data acquisition to decision-ready visualization—each
              layer building on the last to deliver enterprise project intelligence.
            </p>
          </motion.div>

          <div className="landing-tech-arch-stack mx-auto mt-12 max-w-3xl">
            {ARCHITECTURE_LAYERS.map((layer, i) => {
              const LayerIcon = layer.icon;
              return (
                <motion.div
                  key={layer.title}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="landing-tech-arch-layer group relative"
                  style={{ '--layer-accent': layer.accent, '--layer-accent-soft': layer.accentSoft }}
                >
                  <div className="landing-tech-arch-layer__inner flex gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:gap-5 sm:p-6">
                    <div className="flex shrink-0 flex-col items-center gap-2">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-xl transition duration-300 group-hover:scale-105"
                        style={{ backgroundColor: layer.accentSoft, color: layer.accent }}
                      >
                        <LayerIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
                      </span>
                      <span
                        className="font-mono text-[10px] font-bold tabular-nums"
                        style={{ color: layer.accent }}
                      >
                        {layer.num}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg">{layer.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {layer.description}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {layer.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-md px-2.5 py-1 text-[11px] font-semibold"
                            style={{ backgroundColor: layer.accentSoft, color: layer.accent }}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {i < ARCHITECTURE_LAYERS.length - 1 ? (
                    <div className="landing-tech-arch-connector flex justify-center py-1.5" aria-hidden>
                      <div className="h-6 w-px bg-gradient-to-b from-slate-300 to-slate-200" />
                    </div>
                  ) : null}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Technology Features */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Core technology features</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Enterprise-Ready Intelligence Stack
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Purpose-built capabilities that integrate with your existing systems while delivering
              the intelligence layer your projects demand.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {CORE_FEATURES.map((feature, i) => {
              const FeatureIcon = feature.icon;
              return (
                <motion.article
                  key={feature.title}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.04 + i * 0.04 }}
                  className="landing-tech-feature-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] sm:p-7"
                  style={{ '--feature-accent': feature.accent, '--feature-accent-soft': feature.accentSoft }}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: feature.accent }}
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-60 blur-2xl"
                    style={{ background: feature.accentSoft }}
                    aria-hidden
                  />
                  <div className="relative">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl shadow-sm transition duration-300 group-hover:scale-105"
                      style={{ backgroundColor: feature.accentSoft, color: feature.accent }}
                    >
                      <FeatureIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.15 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            {DEPLOYMENT_OPTIONS.map((option) => {
              const OptionIcon = option.icon;
              return (
                <span
                  key={option.label}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  <OptionIcon className="h-4 w-4 text-[#0b4d99]/70" strokeWidth={2} aria-hidden />
                  {option.label}
                </span>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-tech-section scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-tech-cta relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-tech-cta__bg" aria-hidden />
            <div className="landing-tech-cta__grid" aria-hidden />

            <div className="relative p-8 text-center sm:p-10 lg:p-14">
              <SectionLabel dark>Get started</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Discover the Technology Behind Petrolenz
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                See how the five-layer architecture and core intelligence engines work together to
                transform project information into measurable performance outcomes.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Technical%20Demonstration%20Request"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-slate-100"
                >
                  Request Technical Demonstration
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Architecture%20Workshop%20Request"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  Schedule Architecture Workshop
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
