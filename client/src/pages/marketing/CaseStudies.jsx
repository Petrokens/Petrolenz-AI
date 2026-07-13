import { Link } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Globe2,
  HardHat,
  MapPin,
  Play,
  TrendingUp,
} from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { SectionLabel } from './components/SectionLabel';
import DemoVideoModal from './components/DemoVideoModal';
import { fadeUp } from './motion';
import { MARKETING_PAGES } from './config';
import { intelligenceModules, MODULE_ACCENTS } from './data';
import { caseStudies } from './caseStudiesData';
import eciDemoVideo from '@/assets/vid/eci.mp4';
import pciDemoVideo from '@/assets/vid/pci.mp4';
import priDemoVideo from '@/assets/vid/pri.mp4';

const HERO_STATS = [
  { icon: Globe2, label: 'Global EPC projects', value: '8' },
  { icon: TrendingUp, label: 'Modules in production', value: '8' },
  { icon: Building2, label: 'Engineering disciplines', value: 'Multi' },
];

const DEMO_VIDEOS_BY_SLUG = {
  edi: eciDemoVideo,
  eci: eciDemoVideo,
  pci: pciDemoVideo,
  pri: priDemoVideo,
};

const previewBySlug = Object.fromEntries(
  intelligenceModules.flatMap((mod) => {
    const abbr = mod.title.match(/\(([A-Z]+)\)/)?.[1]?.toLowerCase();
    if (!abbr || !mod.previewImage) return [];
    return [[abbr, { image: mod.previewImage, alt: mod.previewAlt }]];
  }),
);

function CaseStudyModuleCard({ study, index, onPlayVideo }) {
  const accent = MODULE_ACCENTS[study.accent] ?? MODULE_ACCENTS.blue;
  const Icon = study.icon;
  const meta = study.projectMeta;
  const preview = previewBySlug[study.slug];
  const moduleCode = study.slug.toUpperCase();
  const detailUrl = `${MARKETING_PAGES.caseStudies}/${study.slug}`;
  const imageLeft = index % 2 === 0;
  const demoVideoSrc = DEMO_VIDEOS_BY_SLUG[study.slug];

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: Math.min(index * 0.04, 0.2), duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to={detailUrl}
        className={`landing-case-study-card group relative flex flex-col overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-white lg:min-h-[22rem] lg:flex-row ${
          imageLeft ? '' : 'lg:flex-row-reverse'
        }`}
        style={{ '--case-study-accent': accent.bar, '--case-study-soft': accent.soft }}
      >
        <span className="landing-case-study-card__glow" aria-hidden />
        <span className="landing-case-study-card__topbar" aria-hidden />
        <span className="landing-case-study-card__num-watermark" aria-hidden>
          {study.num}
        </span>

        <div
          className={`landing-case-study-card__preview relative lg:w-[48%] lg:shrink-0 ${
            imageLeft ? 'lg:border-r lg:border-slate-100' : 'lg:border-l lg:border-slate-100'
          }`}
        >
          <span className="landing-case-study-card__grid" aria-hidden />
          <div className="relative z-[1] flex h-full flex-col px-4 pt-4 sm:px-5 sm:pt-5 lg:px-6 lg:pt-6 lg:pb-6">
            <div className="landing-case-study-card__browser flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm lg:rounded-2xl">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/90 px-3 py-2">
                <div className="landing-module-featured__preview-chrome !mb-0 !pl-0" aria-hidden>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="landing-case-study-card__preview-frame relative min-h-0 flex-1 overflow-hidden bg-slate-50">
                {preview ? (
                  <img
                    src={preview.image}
                    alt={preview.alt}
                    className="block h-48 w-full object-cover object-left-top transition duration-700 ease-out group-hover:scale-[1.04] sm:h-56 lg:h-full lg:min-h-[16rem]"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div
                    className="flex h-48 w-full items-center justify-center sm:h-56 lg:min-h-[16rem]"
                    style={{ backgroundColor: accent.soft }}
                  >
                    <Icon className="h-12 w-12 opacity-40" style={{ color: accent.bar }} aria-hidden />
                  </div>
                )}
                {demoVideoSrc ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onPlayVideo({
                        src: demoVideoSrc,
                        title: `${study.shortTitle} demo`,
                        slug: study.slug,
                      });
                    }}
                    className="absolute inset-0 z-[2] flex items-center justify-center bg-slate-900/25 transition hover:bg-slate-900/40"
                    aria-label={`Play ${study.shortTitle} demo video`}
                  >
                    <span
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 shadow-lg ring-1 ring-white/80 transition group-hover:scale-105 sm:h-16 sm:w-16"
                      style={{ color: accent.bar }}
                    >
                      <Play className="ml-0.5 h-6 w-6 fill-current sm:h-7 sm:w-7" aria-hidden />
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="absolute left-4 top-4 z-[3] sm:left-5 sm:top-5 lg:left-6 lg:top-6">
            <span
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-md backdrop-blur-sm"
              style={{ color: accent.bar }}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {moduleCode}
            </span>
          </div>
        </div>

        <div className="relative flex flex-1 flex-col justify-center px-5 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                {study.moduleKind} · Module {study.num}
              </p>
              <h3 className="mt-2 text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                {study.shortTitle}
              </h3>
            </div>
            <span className="shrink-0 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              {study.status}
            </span>
          </div>

          {meta ? (
            <div className="landing-case-study-card__meta mt-5 grid gap-2 sm:grid-cols-2">
              <div className="landing-case-study-card__meta-item">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Client</p>
                  <p className="truncate text-sm font-semibold text-slate-800">{meta.client}</p>
                </div>
              </div>
              <div className="landing-case-study-card__meta-item">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Location</p>
                  <p className="truncate text-sm font-semibold text-slate-800">{meta.location}</p>
                </div>
              </div>
              {meta.phase ? (
                <div className="landing-case-study-card__meta-item sm:col-span-2">
                  <HardHat className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phase</p>
                    <p className="text-sm font-semibold text-slate-800">{meta.phase}</p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="landing-case-study-card__metric mt-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  Value delivered
                </p>
                <p
                  className="mt-1 text-base font-bold leading-snug tracking-tight sm:text-lg"
                  style={{ color: accent.bar }}
                >
                  {study.metric}
                </p>
              </div>
              <span
                className="landing-case-study-card__metric-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: accent.soft, color: accent.bar }}
              >
                <TrendingUp className="h-4 w-4" aria-hidden />
              </span>
            </div>
          </div>

          <span className="landing-case-study-card__cta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold sm:w-auto sm:self-start">
            View EPC case study
            <ArrowUpRight
              className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

export default function CaseStudies() {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <MarketingLayout showBanner={false}>
      <section className="landing-case-studies-hero scroll-mt-28 pt-28 pb-12 sm:pb-14">
        <div className="landing-case-studies-hero__mesh" aria-hidden />
        <div className="landing-case-studies-hero__orb landing-case-studies-hero__orb--a" aria-hidden />
        <div className="landing-case-studies-hero__orb landing-case-studies-hero__orb--b" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">EPC case studies</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Engineering Intelligence for{' '}
                <span className="landing-case-studies-hero-accent">Real EPC Projects</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                Petrolenz modules deployed across oil &amp; gas, refining, offshore, and industrial
                EPC programs — from deliverable quality through construction readiness.
              </p>
              <Link
                to={MARKETING_PAGES.resources}
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#0b4d99] transition hover:gap-2.5"
              >
                <ArrowRight className="h-4 w-4 rotate-180" aria-hidden />
                Back to all resources
              </Link>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.08 }}
              className="landing-case-studies-hero-panel"
            >
              {HERO_STATS.map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div key={stat.label} className="landing-case-studies-hero-stat">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                      <StatIcon className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-xl font-extrabold tracking-tight text-slate-900">
                        {stat.value}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-slate-500">
                        {stat.label}
                      </span>
                    </span>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="landing-case-studies-grid scroll-mt-28 border-t border-slate-200/80 py-14 sm:py-16">
        <div className="landing-case-studies-grid__bg" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="mb-10 flex flex-col gap-4 border-b border-slate-200/80 pb-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <SectionLabel>Intelligence modules</SectionLabel>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                EPC Project Deployments
              </h2>
            </div>
            <span className="landing-case-studies-count inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              {caseStudies.length} live case studies
            </span>
          </motion.div>

          <div className="flex flex-col gap-8 lg:gap-10">
            {caseStudies.map((study, i) => (
              <CaseStudyModuleCard
                key={study.slug}
                study={study}
                index={i}
                onPlayVideo={setActiveVideo}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-case-studies-cta scroll-mt-28 py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-case-studies-cta__inner relative overflow-hidden rounded-[1.75rem] px-6 py-10 text-center sm:px-10 sm:py-12"
          >
            <div className="landing-case-studies-cta__glow" aria-hidden />
            <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Ready to explore
            </p>
            <h2 className="relative mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              See Petrolenz on your project data
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-base text-white/80">
              Request a demonstration tailored to your engineering, procurement, and construction
              workflows.
            </p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to={MARKETING_PAGES.contactUs}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0b4d99] shadow-lg transition hover:gap-2.5"
              >
                Request demonstration
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to={MARKETING_PAGES.solutions}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Explore modules
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <DemoVideoModal
        open={Boolean(activeVideo)}
        videoSrc={activeVideo?.src}
        title={activeVideo?.title}
        slug={activeVideo?.slug}
        onClose={() => setActiveVideo(null)}
      />
    </MarketingLayout>
  );
}
