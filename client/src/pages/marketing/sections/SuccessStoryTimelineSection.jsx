import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { MODULE_ACCENTS } from '../data';
import {
  getSuccessStoryTimeline,
  SUCCESS_STORY_SUMMARY,
} from '../successStoryTimeline';

const timeline = getSuccessStoryTimeline();

const FLOW_ICONS = [Target, Play, Zap, TrendingUp, CheckCircle2];

function JourneyRail({ activeSlug, onSelect }) {
  return (
    <div className="landing-success-journey-rail mt-10 overflow-x-auto pb-2">
      <div className="landing-success-journey-rail__track mx-auto flex min-w-max items-center gap-0 px-2">
        {timeline.map((entry, index) => {
          const accent = MODULE_ACCENTS[entry.accent] ?? MODULE_ACCENTS.blue;
          const Icon = entry.icon;
          const isActive = entry.slug === activeSlug;
          const isPast =
            timeline.findIndex((t) => t.slug === activeSlug) > index;

          return (
            <div key={entry.slug} className="flex items-center">
              <button
                type="button"
                onClick={() => onSelect(entry.slug)}
                className={`landing-success-journey-rail__node group flex flex-col items-center gap-2 rounded-2xl px-3 py-2 transition ${
                  isActive ? 'landing-success-journey-rail__node--active' : ''
                }`}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${entry.moduleKind} — ${entry.title}`}
              >
                <span
                  className="landing-success-journey-rail__dot flex h-11 w-11 items-center justify-center rounded-full border-2 text-white shadow-lg transition duration-300"
                  style={{
                    backgroundColor: isActive || isPast ? accent.bar : 'rgba(255,255,255,0.08)',
                    borderColor: isActive ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)',
                    boxShadow: isActive ? `0 0 0 4px ${accent.soft}, 0 8px 24px -6px ${accent.bar}` : undefined,
                  }}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 transition group-hover:text-white">
                  {entry.order}
                </span>
                <span
                  className={`max-w-[4.5rem] truncate text-center text-[10px] font-semibold leading-tight transition ${
                    isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                >
                  {entry.moduleKind}
                </span>
              </button>
              {index < timeline.length - 1 ? (
                <span
                  className="landing-success-journey-rail__connector mx-1 h-0.5 w-6 shrink-0 rounded-full sm:w-10"
                  style={{
                    background: isPast
                      ? `linear-gradient(90deg, ${accent.bar}, rgba(255,255,255,0.2))`
                      : 'rgba(255,255,255,0.12)',
                  }}
                  aria-hidden
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FlowPipeline({ flow, accentBar }) {
  return (
    <div className="landing-success-pipeline mt-5">
      <div className="landing-success-pipeline__line" aria-hidden />
      <ol className="landing-success-pipeline__steps">
        {flow.map((step, index) => {
          const StepIcon = FLOW_ICONS[index] ?? Target;
          return (
            <li key={step.label} className="landing-success-pipeline__step">
              <span
                className="landing-success-pipeline__node flex h-8 w-8 items-center justify-center rounded-full text-white shadow-sm"
                style={{ backgroundColor: accentBar }}
              >
                <StepIcon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              </span>
              <span className="landing-success-pipeline__label">{step.label}</span>
              <p className="landing-success-pipeline__text">{step.summary}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StoryCard({ entry, index, cardRef, isActive, onFocus }) {
  const accent = MODULE_ACCENTS[entry.accent] ?? MODULE_ACCENTS.blue;
  const Icon = entry.icon;
  const detailUrl = `${MARKETING_PAGES.caseStudies}/${entry.slug}`;
  const isLeft = index % 2 === 0;

  return (
    <motion.li
      ref={cardRef}
      id={`success-story-${entry.slug}`}
      initial={{ opacity: 0, x: isLeft ? -28 : 28 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={onFocus}
      className={`landing-success-story ${isLeft ? 'landing-success-story--left' : 'landing-success-story--right'} ${
        isActive ? 'landing-success-story--active' : ''
      }`}
      style={{ '--story-accent': accent.bar, '--story-soft': accent.soft }}
    >
      <span className="landing-success-story__spine-dot" aria-hidden>
        <Icon className="h-4 w-4" strokeWidth={2} />
      </span>

      <article className="landing-success-story__card group overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#1a2233]/80 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* Accent panel */}
          <div
            className="landing-success-story__accent relative overflow-hidden p-6 sm:p-7"
            style={{
              background: `linear-gradient(145deg, ${accent.bar} 0%, color-mix(in srgb, ${accent.bar} 65%, #0f172a) 100%)`,
            }}
          >
            <span className="landing-success-story__watermark" aria-hidden>
              {entry.order}
            </span>
            <div className="relative z-[1]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {entry.moduleKind}
              </span>
              <p className="mt-6 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[1.65rem]">
                {entry.metric.replace(' value delivered', '')}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                Value delivered
              </p>
              <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/15 bg-black/15 px-3 py-2.5 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-white/80" aria-hidden />
                <p className="text-xs font-medium leading-snug text-white/90">
                  {entry.flow[2]?.summary?.slice(0, 72)}…
                </p>
              </div>
            </div>
          </div>

          {/* Content panel */}
          <div className="relative bg-white/[0.03] p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#93c5fd]">
                  Module {entry.order} · {entry.status}
                </p>
                <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
                  {entry.title}
                </h3>
                {entry.client ? (
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-400">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
                    <span>
                      <span className="font-semibold text-slate-200">{entry.client}</span>
                      {entry.project ? ` · ${entry.project}` : ''}
                      {entry.location ? ` · ${entry.location}` : ''}
                    </span>
                  </p>
                ) : null}
              </div>
              <Link
                to={detailUrl}
                className="landing-success-story__cta flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:border-white/25 hover:bg-white/10"
                aria-label={`Open ${entry.title} case study`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            <FlowPipeline flow={entry.flow} accentBar={accent.bar} />

            <blockquote className="landing-success-story__quote mt-5 border-l-2 pl-4 text-sm italic leading-relaxed text-slate-400">
              &ldquo;{entry.marketingQuote}&rdquo;
            </blockquote>

            <Link
              to={detailUrl}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition hover:gap-2.5"
              style={{ color: accent.bar }}
            >
              Read full case study
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    </motion.li>
  );
}

export function SuccessStoryTimelineSection() {
  const [activeSlug, setActiveSlug] = useState(timeline[0]?.slug ?? 'dqi');
  const cardRefs = useRef({});

  const scrollToStory = (slug) => {
    setActiveSlug(slug);
    cardRefs.current[slug]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section className="landing-success-section scroll-mt-28 py-16 sm:py-20">
      <div className="landing-success-section__mesh" aria-hidden />
      <div className="landing-success-section__grid" aria-hidden />

      <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel dark>Success stories</SectionLabel>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Module journey — from challenge to outcome
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {SUCCESS_STORY_SUMMARY.subline}
          </p>
        </motion.div>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.06 }}
          className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-3"
        >
          <span className="landing-success-stat rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-center backdrop-blur-sm">
            <span className="block text-2xl font-extrabold text-white">
              {SUCCESS_STORY_SUMMARY.modules}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Modules
            </span>
          </span>
          <span className="landing-success-stat rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-center backdrop-blur-sm">
            <span className="block text-2xl font-extrabold text-[#93c5fd]">8</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Global projects
            </span>
          </span>
          <span className="landing-success-stat rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-center backdrop-blur-sm">
            <span className="block text-2xl font-extrabold text-emerald-400">5</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Step flow
            </span>
          </span>
        </motion.div>

        <JourneyRail activeSlug={activeSlug} onSelect={scrollToStory} />

        <ol className="landing-success-spine relative mt-14 space-y-12 lg:mt-16 lg:space-y-0">
          {timeline.map((entry, index) => (
            <StoryCard
              key={entry.slug}
              entry={entry}
              index={index}
              cardRef={(el) => {
                cardRefs.current[entry.slug] = el;
              }}
              isActive={activeSlug === entry.slug}
              onFocus={() => setActiveSlug(entry.slug)}
            />
          ))}
        </ol>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="mt-14 text-center"
        >
          <Link
            to={MARKETING_PAGES.caseStudies}
            className="landing-footer-cta-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
          >
            Explore all EPC case studies
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
