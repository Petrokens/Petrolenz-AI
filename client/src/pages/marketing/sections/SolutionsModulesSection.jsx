import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Brain } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import {
  MODULE_ACCENTS,
  MODULE_CAPABILITY_PILLS,
  intelligenceModules,
} from '../data';

export function SolutionsModulesSection() {
  return (
    <section className="landing-modules-section scroll-mt-28 py-12 sm:py-16">
      <div className="landing-modules-section__bg" aria-hidden />
      <div className="landing-modules-section__orb landing-modules-section__orb--a" aria-hidden />
      <div className="landing-modules-section__orb landing-modules-section__orb--b" aria-hidden />
      <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div
          {...fadeUp}
          className="flex flex-col gap-6 border-b border-slate-200/90 pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
        >
          <div className="max-w-2xl">
            <SectionLabel>Platform capabilities</SectionLabel>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Eight Intelligence Modules
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              From deliverable quality and bid evaluation to cross-document consistency, revision
              impact, constructability, risk, controls, and decision support.
            </p>
            <ul className="landing-modules-capability-row mt-4 flex flex-wrap gap-2">
              {MODULE_CAPABILITY_PILLS.map(({ icon: PillIcon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm"
                >
                  <PillIcon className="h-3 w-3 text-[#2563eb]" strokeWidth={2.25} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <span className="landing-modules-stat-pill landing-modules-stat-pill--glow">
              <span className="landing-modules-stat-pill__value">8</span>
              <span className="landing-modules-stat-pill__label">Intelligence modules</span>
            </span>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
              <span className="landing-modules-live-dot" aria-hidden />
              Modular · expandable
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {intelligenceModules.map((mod, i) => {
            const accent = MODULE_ACCENTS[mod.accent] ?? MODULE_ACCENTS.blue;
            const ModIcon = mod.icon;
            return (
              <motion.article
                key={mod.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.03 + i * 0.03 }}
                className="group flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.14)] transition hover:border-slate-300 hover:shadow-[0_14px_32px_-18px_rgba(15,23,42,0.2)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
                    style={{ background: `linear-gradient(135deg, ${accent.bar}, ${accent.bar}cc)` }}
                  >
                    <ModIcon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-[10px] font-bold tracking-wider text-slate-400">
                    {mod.num}
                  </span>
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {mod.moduleKind}
                </p>
                <h3 className="mt-1 text-sm font-bold leading-snug text-slate-900">{mod.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{mod.description}</p>
                {mod.highlights?.[0] ? (
                  <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] leading-snug text-slate-500">
                    {mod.highlights[0]}
                  </p>
                ) : null}
              </motion.article>
            );
          })}
        </div>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.2 }}
          className="landing-modules-footer-cta mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-gradient-to-r from-white via-slate-50/90 to-blue-50/40 px-5 py-4 sm:flex-row sm:px-6"
        >
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
              <Brain className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">One platform, every module</p>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Deploy what you need today, and expand as your program matures.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              to={MARKETING_PAGES.platform}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              See platform
            </Link>
            <Link
              to="/login"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0b4d99] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#093d7a]"
            >
              Get started
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
