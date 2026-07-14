import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { WHY_BUSINESS_BENEFITS, WHY_ROI_VALUES } from '../data';

const HERO_HIGHLIGHTS = [
  { value: '40-70%', label: 'Less review effort' },
  { value: '50-80%', label: 'Faster bid evaluation' },
  { value: '20-40%', label: 'Less construction rework' },
  { value: '20-50%', label: 'Productivity gains' },
];

export function WhySection() {
  return (
    <>
      {/* Hero */}
      <section className="landing-why-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-why-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">Why Petrolenz</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                From Project Information to{' '}
                <span className="landing-why-hero-accent">Business Performance</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                The Petrolenz platform converts project information into actionable intelligence,
                delivering measurable improvement across engineering, procurement, construction, and
                executive decision-making.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#key-benefits"
                  className="landing-why-hero-cta inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
                >
                  Explore benefits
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
            </motion.div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {HERO_HIGHLIGHTS.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="landing-why-hero-stat rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.12)] sm:p-5"
                >
                  <p className="text-2xl font-extrabold tracking-tight text-[#7c3aed] sm:text-[1.75rem]">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold leading-snug text-slate-600 sm:text-sm">
                    {item.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Key Business Benefits */}
      <section
        id="key-benefits"
        className="landing-why-benefits scroll-mt-28 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Key business benefits</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Measurable Outcomes Across the Project Lifecycle
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              Petrolenz transforms how engineering organizations work—reducing effort, preventing
              rework, and improving visibility from design through construction.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {WHY_BUSINESS_BENEFITS.map((benefit, i) => {
              const BenefitIcon = benefit.icon;
              return (
                <motion.article
                  key={benefit.title}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.05 + i * 0.04 }}
                  className="landing-why-benefit-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition sm:p-7"
                  style={{ '--benefit-accent': benefit.accent }}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: benefit.accent }}
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-70 blur-2xl"
                    style={{ background: benefit.accentSoft }}
                    aria-hidden
                  />
                  <div className="relative">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl shadow-sm transition duration-300 group-hover:scale-105"
                      style={{ backgroundColor: benefit.accentSoft, color: benefit.accent }}
                    >
                      <BenefitIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {benefit.description}
                    </p>
                    {benefit.metric ? (
                      <p
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: benefit.accentSoft,
                          color: benefit.accent,
                        }}
                      >
                        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        {benefit.metric}
                      </p>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Return on Investment */}
      <section className="landing-why-section scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-why-panel relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative grid gap-10 p-8 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14 lg:p-12 xl:p-14">
              <div className="text-center lg:text-left">
                <SectionLabel dark>Return on investment</SectionLabel>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.15rem] lg:leading-tight">
                  Value Beyond Operational Efficiency
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 lg:mx-0 lg:text-lg">
                  Value extends beyond operational efficiency to include lower execution costs, faster
                  delivery, improved resource utilization, enhanced governance, and stronger
                  operational readiness.
                </p>
                <div className="mt-8 flex items-center justify-center gap-3 lg:justify-start">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#c4b5fd] ring-1 ring-white/10">
                    <BarChart3 className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                  </span>
                  <p className="max-w-xs text-left text-sm leading-relaxed text-slate-400">
                    Intelligence-driven execution that compounds across every project phase.
                  </p>
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2">
                {WHY_ROI_VALUES.map((value, i) => (
                  <motion.li
                    key={value}
                    {...fadeUp}
                    transition={{ ...fadeUp.transition, delay: 0.08 + i * 0.05 }}
                    className="landing-why-pillar flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm sm:p-5"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#a78bfa]"
                      strokeWidth={2}
                      aria-hidden
                    />
                    <span className="text-sm font-semibold text-white sm:text-base">{value}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-why-cta relative overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-violet-50/50 p-8 text-center shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-10 lg:p-14"
          >
            <div className="landing-why-cta__mesh" aria-hidden />
            <div className="relative">
              <SectionLabel>Get started</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Realize the Full Value of Petrolenz
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                See how intelligent project execution delivers measurable improvement across your
                engineering, procurement, and construction workflows.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                  className="landing-why-hero-cta inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition hover:scale-[1.02]"
                >
                  Request Demonstration
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Petrolenz%20ROI%20Assessment%20Request"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-violet-200 hover:bg-violet-50/50"
                >
                  <Calculator className="h-4 w-4 text-[#7c3aed]" aria-hidden />
                  Calculate Potential ROI
                </a>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Or explore the{' '}
                <Link to={MARKETING_PAGES.platform} className="font-semibold text-[#7c3aed] underline">
                  platform
                </Link>{' '}
                and{' '}
                <Link to={MARKETING_PAGES.solutions} className="font-semibold text-[#7c3aed] underline">
                  intelligent solutions
                </Link>{' '}
                that power these outcomes.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
