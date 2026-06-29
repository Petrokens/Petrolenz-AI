import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FileText,
  HelpCircle,
  Lightbulb,
  Mail,
  Newspaper,
  PlayCircle,
  Presentation,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';

const RESOURCE_TYPES = [
  {
    icon: FileText,
    title: 'White Papers',
    description:
      'In-depth analysis on Engineering Quality, Project Intelligence Frameworks, Digital Transformation, and Predictive Project Controls.',
    topics: ['Engineering Quality', 'Project Intelligence', 'Digital Transformation', 'Predictive Controls'],
    accent: '#0b4d99',
  },
  {
    icon: Presentation,
    title: 'Case Studies',
    description:
      'Real-world applications showing improvements in engineering review, procurement efficiency, and risk reduction.',
    topics: ['Engineering Review', 'Procurement Efficiency', 'Risk Reduction'],
    accent: '#0891b2',
    to: MARKETING_PAGES.caseStudies,
  },
  {
    icon: Lightbulb,
    title: 'Industry Insights',
    description:
      'Perspectives on emerging trends in Oil & Gas, LNG, Hydrogen, CCUS, and Industrial Manufacturing.',
    topics: ['Oil & Gas', 'LNG', 'Hydrogen', 'CCUS', 'Manufacturing'],
    accent: '#2563eb',
  },
  {
    icon: Newspaper,
    title: 'Blogs',
    description:
      'Expert commentary from Petrokens engineers on project execution excellence, risk management, and digital engineering.',
    topics: ['Project Execution', 'Risk Management', 'Digital Engineering'],
    accent: '#7c3aed',
  },
  {
    icon: BookOpen,
    title: 'Product Brochures',
    description:
      'Comprehensive information on Petrolenz, solution modules, and technology architecture.',
    topics: ['Petrolenz Platform', 'Solution Modules', 'Technology Architecture'],
    accent: '#059669',
  },
  {
    icon: PlayCircle,
    title: 'Webinars',
    description:
      'Technical and executive sessions on improving engineering quality, reducing risk, and construction readiness.',
    topics: ['Engineering Quality', 'Risk Reduction', 'Construction Readiness'],
    accent: '#d97706',
  },
  {
    icon: HelpCircle,
    title: 'FAQs',
    description:
      'Answers regarding Petrolenz functionality, deployment models, data security, system integration, and licensing.',
    topics: ['Deployment', 'Data Security', 'Integration', 'Licensing'],
    accent: '#4f46e5',
  },
];

const HERO_HIGHLIGHTS = [
  { label: 'White Papers & Case Studies', value: 'Practical frameworks' },
  { label: 'Industry Insights & Blogs', value: 'Expert perspectives' },
  { label: 'Webinars & Brochures', value: 'Actionable guidance' },
];

const CTA_ACTIONS = [
  {
    icon: FileText,
    label: 'Download Resources',
    description: 'Access white papers, case studies, and product brochures.',
    href: 'mailto:info@petrolenz.com?subject=Petrolenz%20Resource%20Download%20Request',
    accent: '#0b4d99',
  },
  {
    icon: Mail,
    label: 'Subscribe for Updates',
    description: 'Receive new insights, blogs, and industry perspectives.',
    href: 'mailto:info@petrolenz.com?subject=Subscribe%20to%20Petrolenz%20Resource%20Updates',
    accent: '#0891b2',
  },
  {
    icon: PlayCircle,
    label: 'Join Upcoming Webinars',
    description: 'Register for technical and executive learning sessions.',
    href: 'mailto:info@petrolenz.com?subject=Petrolenz%20Webinar%20Registration',
    accent: '#059669',
  },
];

function ResourceCard({ icon: Icon, title, description, topics, accent, index, to }) {
  const cardBody = (
    <>
      <div
        className="landing-resources-card-icon flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${accent}14`, color: accent }}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem]">
        {description}
      </p>
      {topics?.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li
              key={topic}
              className="rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
            >
              {topic}
            </li>
          ))}
        </ul>
      ) : null}
      {to ? (
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b4d99] transition group-hover:gap-2.5">
          View 8 module case studies
          <ChevronRight className="h-4 w-4" aria-hidden />
        </span>
      ) : null}
    </>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`landing-resources-card group flex h-full flex-col rounded-[1.35rem] border border-slate-200/90 bg-white p-6 shadow-[0_20px_48px_-28px_rgba(15,23,42,0.1)] sm:p-7 ${
        to === MARKETING_PAGES.caseStudies ? 'landing-resources-card--case-studies' : ''
      }`}
    >
      {to ? (
        <Link to={to} className="flex h-full flex-col">
          {cardBody}
        </Link>
      ) : (
        cardBody
      )}
    </motion.article>
  );
}

function CtaAction({ icon: Icon, label, description, href, accent }) {
  return (
    <a
      href={href}
      className="landing-resources-cta-action group flex flex-col rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15 sm:p-7"
    >
      <span
        className="flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
        style={{ backgroundColor: `${accent}22`, color: '#fff' }}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="mt-4 block text-base font-bold text-white">{label}</span>
      <span className="mt-2 block text-sm leading-relaxed text-white/75">{description}</span>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 transition group-hover:gap-2.5">
        Get started
        <ChevronRight className="h-4 w-4" aria-hidden />
      </span>
    </a>
  );
}

export function ResourcesSection() {
  return (
    <>
      {/* Hero */}
      <section className="landing-resources-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-resources-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 xl:gap-16">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">Resources</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Advancing Engineering and Project Excellence Through{' '}
                <span className="landing-resources-hero-accent">Knowledge</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                The Petrolenz Resource Center, powered by Petrokens, provides industry professionals
                with practical insights, technical knowledge, and best practices supporting better
                project outcomes.
              </p>
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Resource%20Center%20Inquiry"
                className="landing-footer-cta-btn mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
              >
                Explore available resources
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </motion.div>

            <div className="landing-resources-hero-panel relative">
              <div className="landing-resources-hero-panel__accent" aria-hidden />
              <div className="relative space-y-3 sm:space-y-4">
                <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:text-left">
                  What you&apos;ll find
                </p>
                {HERO_HIGHLIGHTS.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="landing-resources-hero-highlight flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.12)] sm:p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0891b2]/10 text-[#0891b2]">
                      <span className="text-sm font-bold">{i + 1}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-slate-900">{item.label}</span>
                      <span className="mt-0.5 block text-xs text-slate-500">{item.value}</span>
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Available resources */}
      <section className="scroll-mt-28 border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Available resources</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Knowledge for Better Project Outcomes
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Curated content from Petrokens engineers and industry specialists — designed to help
              teams improve quality, reduce risk, and accelerate delivery.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {RESOURCE_TYPES.map((resource, i) => (
              <ResourceCard key={resource.title} {...resource} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-resources-cta scroll-mt-28 py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="landing-resources-cta-inner relative overflow-hidden rounded-[1.75rem] px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <div className="landing-resources-cta__glow" aria-hidden />
            <div className="relative mx-auto max-w-3xl text-center">
              <SectionLabel dark>Stay informed</SectionLabel>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Discover New Insights and Practical Strategies
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">
                Access technical knowledge, industry perspectives, and best practices from the
                Petrolenz Resource Center.
              </p>
            </div>

            <div className="relative mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
              {CTA_ACTIONS.map((action) => (
                <CtaAction key={action.label} {...action} />
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
