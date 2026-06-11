import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { MARKETING_PAGES } from '../config';
import { MODULE_ACCENTS } from '../data';
import { fadeUp } from '../motion';

export function FeaturedModuleCard({ mod, delay = 0.06 }) {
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
        <Link
          to={MARKETING_PAGES.platform}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
        >
          See platform
          <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
        </Link>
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
