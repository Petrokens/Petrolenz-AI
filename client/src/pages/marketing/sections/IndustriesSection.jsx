import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, CheckCircle2, ChevronRight, Settings2, Shield, TrendingUp } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { INDUSTRIES_DETAILED } from '../data';

const LEADER_PILLARS = [
  {
    icon: Settings2,
    title: 'Engineering-centric',
    description: 'Built around real-world workflows, multidisciplinary coordination, and construction challenges.',
  },
  {
    icon: Shield,
    title: 'Quality & safety focus',
    description: 'Every capability targets industries where reliability and execution certainty drive performance.',
  },
  {
    icon: TrendingUp,
    title: 'Measurable outcomes',
    description: 'Designed to improve quality, reduce risk, and accelerate delivery across the asset lifecycle.',
  },
];

export function IndustriesSection() {
  return (
    <>
      {/* Hero — warm sector mosaic */}
      <section className="landing-industries-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-industries-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">Industries</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Purpose-Built for{' '}
                <span className="landing-industries-hero-accent">Engineering-Intensive</span>{' '}
                Industries
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                Successful project delivery in complex facilities requires intelligent project
                execution. Petrolenz transforms information into actionable intelligence to improve
                quality, reduce risk, and accelerate delivery across the asset lifecycle.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#industries-we-serve"
                  className="landing-industries-hero-cta inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
                >
                  Explore industries
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Industry%20Demonstration%20Request"
                  className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
                >
                  Request industry demo
                  <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
                </a>
              </div>
              <p className="mt-6 text-sm font-medium text-slate-500">
                <span className="font-bold text-[#d97706]">{INDUSTRIES_DETAILED.length}</span> sectors
                · Oil &amp; Gas to Hydrogen &amp; CCUS
              </p>
            </motion.div>

            <div className="landing-industries-hero-mosaic grid grid-cols-3 gap-2.5 sm:gap-3">
              {INDUSTRIES_DETAILED.map((industry, i) => {
                const IndustryIcon = industry.icon;
                return (
                  <motion.a
                    key={industry.title}
                    href="#industries-we-serve"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.08 + i * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="landing-industries-hero-tile group flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-2 py-4 text-center shadow-[0_10px_28px_-18px_rgba(15,23,42,0.12)] sm:px-3 sm:py-5"
                    style={{ '--tile-accent': industry.accent }}
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11"
                      style={{ backgroundColor: industry.accentSoft, color: industry.accent }}
                    >
                      <IndustryIcon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="mt-2.5 text-[10px] font-bold leading-tight text-slate-700 sm:text-xs">
                      {industry.title}
                    </span>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Industries grid */}
      <section
        id="industries-we-serve"
        className="landing-industries-section scroll-mt-28 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Industries we serve</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Sector expertise across the industrial landscape
            </h2>
            <p className="mt-5 text-base text-slate-600 sm:text-lg">
              From upstream energy to emerging decarbonization projects—Petrolenz is tailored to the
              execution challenges of each sector.
            </p>
          </motion.div>

          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-2">
            {INDUSTRIES_DETAILED.map((industry, i) => {
              const IndustryIcon = industry.icon;
              return (
                <motion.li
                  key={industry.title}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.04 + i * 0.04 }}
                  className="landing-industry-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_32px_-16px_rgba(15,23,42,0.1)] sm:p-7"
                  style={{ '--industry-accent': industry.accent, '--industry-accent-soft': industry.accentSoft }}
                >
                  <div className="landing-industry-card__accent" aria-hidden />
                  <div className="relative flex gap-4 sm:gap-5">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset"
                      style={{
                        backgroundColor: industry.accentSoft,
                        color: industry.accent,
                        boxShadow: `0 0 0 1px ${industry.accent}22`,
                      }}
                    >
                      <IndustryIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                        {industry.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{industry.scope}</p>
                      <div className="mt-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Key benefits
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-2">
                          {industry.benefits.map((benefit) => (
                            <li
                              key={benefit}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-xs font-medium text-slate-700"
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0"
                                style={{ color: industry.accent }}
                                strokeWidth={2.5}
                                aria-hidden
                              />
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Why industry leaders */}
      <section className="landing-why-section scroll-mt-28 py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-why-panel relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative grid gap-10 p-8 sm:p-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 lg:p-12 xl:p-14">
              <div className="text-center lg:text-left">
                <SectionLabel dark>Why industry leaders choose Petrolenz</SectionLabel>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.15rem] lg:leading-tight">
                  Built by engineers, for engineering organizations
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 lg:mx-0 lg:text-lg">
                  Developed by Petrokens, built by engineers for engineering organizations. Every
                  capability of Petrolenz is developed specifically for industries where quality, safety,
                  reliability, and execution certainty directly impact business performance.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur-sm">
                  <Award className="h-4 w-4 text-[#7eb8ff]" aria-hidden />
                  Decades of complex capital project experience
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {LEADER_PILLARS.map((pillar, i) => {
                  const PillarIcon = pillar.icon;
                  return (
                    <motion.li
                      key={pillar.title}
                      {...fadeUp}
                      transition={{ ...fadeUp.transition, delay: 0.08 + i * 0.06 }}
                      className="landing-why-pillar rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm sm:p-5"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#93c5fd] ring-1 ring-white/10">
                        <PillarIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                      </span>
                      <h3 className="mt-3 text-sm font-bold text-white sm:text-base">{pillar.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {pillar.description}
                      </p>
                    </motion.li>
                  );
                })}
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
            className="landing-industries-cta relative overflow-hidden rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-amber-50/40 p-8 text-center shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-10 lg:p-14"
          >
            <div className="landing-industries-cta__mesh" aria-hidden />
            <div className="relative">
              <SectionLabel>Get started</SectionLabel>
              <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Explore How Petrolenz Supports Your Industry
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                See how intelligent project execution can improve quality, reduce risk, and accelerate
                delivery for your sector.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="mailto:info@petrolenz.com?subject=Industry%20Demonstration%20Request"
                  className="landing-cta-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition hover:scale-[1.02]"
                >
                  Request Industry Demonstration
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="mailto:info@petrolenz.com?subject=Speak%20with%20a%20Petrokens%20Specialist"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Speak with a Petrokens Specialist
                  <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
                </a>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Or explore{' '}
                <Link to={MARKETING_PAGES.solutions} className="font-semibold text-[#0b4d99] underline">
                  intelligent solutions
                </Link>{' '}
                across engineering, procurement, and construction.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
