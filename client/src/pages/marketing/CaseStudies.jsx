import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { ResourcesSubNav } from './components/ResourcesSubNav';
import { SectionLabel } from './components/SectionLabel';
import { fadeUp } from './motion';
import { MARKETING_PAGES } from './config';
import { MODULE_ACCENTS } from './data';
import { caseStudies } from './caseStudiesData';

function CaseStudyModuleCard({ study, index }) {
  const accent = MODULE_ACCENTS[study.accent] ?? MODULE_ACCENTS.blue;
  const Icon = study.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="landing-resources-card group flex h-full flex-col"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="landing-resources-card-icon flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: accent.soft, color: accent.bar }}
        >
          <Icon className="h-6 w-6" aria-hidden />
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
          {study.num}
        </span>
      </div>

      <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        {study.moduleKind}
      </p>
      <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-900">{study.shortTitle}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{study.purpose}</p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: accent.soft, color: accent.bar }}
        >
          {study.metric}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            study.status === 'Production'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}
        >
          {study.status}
        </span>
      </div>

      <Link
        to={`${MARKETING_PAGES.caseStudies}/${study.slug}`}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0c2340] to-[#1e4d73] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:gap-2.5 hover:brightness-110"
      >
        Read case study
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Link>
    </motion.article>
  );
}

export default function CaseStudies() {
  return (
    <MarketingLayout showBanner={false}>
      <ResourcesSubNav />

      <section className="landing-resources-hero scroll-mt-28 pt-16 pb-12 sm:pb-16">
        <div className="landing-resources-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel tone="hero">Case studies</SectionLabel>
            <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
              Eight Intelligence Modules,{' '}
              <span className="landing-resources-hero-accent">Real Project Impact</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore how each Petrolenz intelligence module addresses a specific EPC challenge —
              from deliverable quality and technical bid evaluation to cross-document coordination,
              constructability, revision impact, decision support, controls, and risk.
            </p>
            <Link
              to={MARKETING_PAGES.resources}
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#0b4d99] transition hover:gap-2.5"
            >
              <ArrowRight className="h-4 w-4 rotate-180" aria-hidden />
              Back to all resources
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mb-10 text-center">
            <SectionLabel>Module case studies</SectionLabel>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Select a module to read its case study
            </h2>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {caseStudies.map((study, i) => (
              <CaseStudyModuleCard key={study.slug} study={study} index={i} />
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
