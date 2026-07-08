import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  ChevronRight,
  Globe2,
  Lightbulb,
  Shield,
  Target,
  Workflow,
} from 'lucide-react';
import logo from '@/assets/logo.png';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { TEAM_GROUPS, TEAM_MEMBERS } from '../teamData';
import { SuccessStoryTimelineSection } from './SuccessStoryTimelineSection';

const WHY_DIFFERENTIATORS = [
  {
    icon: Workflow,
    title: 'Engineering-Centric',
    description: 'Petrolenz is developed around real engineering workflows.',
  },
  {
    icon: Briefcase,
    title: 'Industry Expertise',
    description: 'Petrokens brings deep understanding of complex capital projects.',
  },
  {
    icon: Lightbulb,
    title: 'Practical Innovation',
    description: 'Focused on solving real business challenges.',
  },
  {
    icon: BarChart3,
    title: 'Measurable Outcomes',
    description: 'Designed to improve quality, productivity, and visibility.',
  },
];

const EXPERTISE_AREAS = [
  'Process',
  'Mechanical',
  'Piping',
  'Electrical',
  'I&C',
  'Civil / Structural',
  'Project Controls',
  'Digital Engineering',
];

export function AboutSection() {
  return (
    <>
      {/* Hero — editorial split with values grid */}
      <section className="landing-about-hero scroll-mt-28 pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="landing-about-hero__mesh" aria-hidden />
        <div className="relative mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
            <motion.div {...fadeUp} className="text-center lg:text-left">
              <SectionLabel tone="hero">About us</SectionLabel>
              <h1 className="mt-5 text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                Empowering the Future of{' '}
                <span className="landing-about-hero-accent">Engineering and Project Execution</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
                Petrokens is a technology-driven engineering company transforming how industrial
                projects are planned, executed, and delivered. Our flagship platform, Petrolenz,
                enables organizations to make better decisions and achieve superior business outcomes
                through project intelligence.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  to={MARKETING_PAGES.platform}
                  className="landing-footer-cta-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
                >
                  Explore Petrolenz
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a
                  href="mailto:info@petrolenz.com?subject=Speak%20With%20Petrokens%20Experts"
                  className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
                >
                  Speak with experts
                  <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
                </a>
              </div>
              <div className="landing-about-hero-brand-bar mt-8 inline-flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">
                <img src={logo} alt="Petrokens" className="h-8 w-auto" />
                <span className="text-left text-xs leading-snug text-slate-500">
                  <span className="block font-bold uppercase tracking-wider text-slate-700">
                    Petrokens
                  </span>
                  Chennai, India · Developer of Petrolenz™
                </span>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {WHY_DIFFERENTIATORS.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="landing-about-hero-value rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_12px_32px_-20px_rgba(15,23,42,0.12)] sm:p-5"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h2 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Company Overview */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-about-overview mx-auto max-w-4xl rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/40 p-8 sm:p-10 lg:p-12"
          >
            <SectionLabel>Company overview</SectionLabel>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built around engineering realities
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Petrokens developed Petrolenz on a simple belief: engineering organizations deserve
              technology built around engineering realities. Unlike generic software providers, we
              understand real project workflows, technical requirements, and execution demands,
              creating solutions that deliver measurable business value.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Our vision & mission</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Purpose that guides every decision
            </h2>
          </motion.div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <motion.article
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.06 }}
              className="landing-about-vision-card rounded-[1.35rem] border border-slate-200/90 bg-white p-8 shadow-[0_20px_48px_-28px_rgba(15,23,42,0.12)] sm:p-10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                <Target className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">Vision</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                To be the leading provider of engineering and project intelligence solutions for the
                global energy, industrial, and infrastructure sectors through Petrolenz.
              </p>
            </motion.article>

            <motion.article
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.12 }}
              className="landing-about-vision-card rounded-[1.35rem] border border-slate-200/90 bg-white p-8 shadow-[0_20px_48px_-28px_rgba(15,23,42,0.12)] sm:p-10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                <Shield className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">Mission</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Help organizations improve engineering quality, reduce risk, accelerate delivery,
                enhance productivity, strengthen governance, and preserve knowledge.
              </p>
            </motion.article>
          </div>
        </div>
      </section>

      {/* Why Petrolenz & Petrokens */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Why Petrolenz & Petrokens</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Engineering intelligence with industry depth
            </h2>
          </motion.div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_DIFFERENTIATORS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.li
                  key={item.title}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.06 + i * 0.05 }}
                  className="landing-about-value-card rounded-2xl border border-slate-200/90 bg-slate-50/80 p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Development Team */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
            <SectionLabel>Development team</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              The people behind Petrolenz
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Petrolenz is built by the Petrokens team — leadership with deep EPC industry insight,
              and engineers who deliver AI, security, and full-stack platform excellence.
            </p>
          </motion.div>

          <div className="mt-14 space-y-14">
            {TEAM_GROUPS.map((group, groupIndex) => {
              const members = TEAM_MEMBERS.filter((m) => m.group === group.id);
              return (
                <motion.div
                  key={group.id}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.06 + groupIndex * 0.05 }}
                >
                  <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 sm:text-xl">{group.label}</h3>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
                        {group.description}
                      </p>
                    </div>
                    <span className="landing-about-team-count shrink-0 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-semibold text-slate-500">
                      {members.length} {members.length === 1 ? 'member' : 'members'}
                    </span>
                  </div>

                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                    {members.map((member, i) => (
                        <motion.li
                          key={member.name}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.04 + i * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="landing-about-team-card group flex h-full flex-col rounded-[1.25rem] border border-slate-200/90 bg-white p-6 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.1)]"
                        >
                          <div className="flex items-start gap-4">
                            <span
                              className="landing-about-team-avatar flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-wide text-white shadow-sm"
                              style={{ background: `linear-gradient(135deg, ${member.accent} 0%, color-mix(in srgb, ${member.accent} 72%, #0f172a) 100%)` }}
                              aria-hidden
                            >
                              {member.initials}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="inline-flex rounded-full border border-slate-200/90 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                {member.discipline}
                              </span>
                              <h4 className="mt-2 text-lg font-bold leading-snug text-slate-900">
                                {member.name}
                              </h4>
                              <p className="mt-0.5 text-sm font-semibold text-[#0b4d99]">
                                {member.role}
                              </p>
                            </div>
                          </div>
                          <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                            {member.bio}
                          </p>
                          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${member.name} focus areas`}>
                            {member.focus.map((item) => (
                              <li
                                key={item}
                                className="rounded-md bg-slate-100/90 px-2 py-1 text-[11px] font-medium text-slate-600"
                              >
                                {item}
                              </li>
                            ))}
                          </ul>
                        </motion.li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <SuccessStoryTimelineSection />

      {/* Global Delivery & Expertise */}
      <section className="scroll-mt-28 bg-[#f4f7fc] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-about-global relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
          >
            <div className="landing-why-panel__bg" aria-hidden />
            <div className="landing-why-panel__grid" aria-hidden />

            <div className="relative p-8 sm:p-10 lg:p-12">
              <div className="mx-auto max-w-3xl text-center">
                <SectionLabel dark>Global delivery & expertise</SectionLabel>
                <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Worldwide support across the project lifecycle
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Petrokens supports clients worldwide through engineering services, digital
                  transformation consulting, Petrolenz implementation, and managed services. Our
                  core expertise spans the disciplines that drive complex capital projects.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {EXPERTISE_AREAS.map((area, i) => (
                  <motion.span
                    key={area}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.04 + i * 0.03, duration: 0.35 }}
                    className="landing-about-discipline-chip inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm font-medium text-slate-200 backdrop-blur-sm"
                  >
                    <Globe2 className="h-3.5 w-3.5 text-[#93c5fd]" aria-hidden />
                    {area}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Our Commitment */}
      <section className="scroll-mt-28 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.blockquote
            {...fadeUp}
            className="landing-about-commitment mx-auto max-w-4xl rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-white to-slate-50 px-8 py-10 text-center sm:px-12 sm:py-14"
          >
            <SectionLabel>Our commitment</SectionLabel>
            <p className="mt-6 text-xl font-semibold leading-relaxed text-slate-800 sm:text-2xl sm:leading-relaxed">
              Technology should empower engineers, strengthen decision-making, and improve project
              outcomes.
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600">
              Petrokens is committed to helping clients execute projects with greater confidence,
              visibility, and success using Petrolenz.
            </p>
          </motion.blockquote>
        </div>
      </section>

      {/* Call to Action */}
      <section className="scroll-mt-28 pb-16 sm:pb-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <motion.div
            {...fadeUp}
            className="landing-about-cta rounded-[1.35rem] border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/50 p-8 text-center shadow-[0_28px_64px_-32px_rgba(15,23,42,0.12)] sm:p-10 lg:p-12"
          >
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Ready to learn more?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Discover how Petrolenz transforms project execution—or speak directly with Petrokens
              experts about your engineering and delivery challenges.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={MARKETING_PAGES.platform}
                className="landing-footer-cta-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
              >
                Learn more about Petrolenz
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="mailto:info@petrolenz.com?subject=Speak%20With%20Petrokens%20Experts"
                className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
              >
                Speak with Petrokens experts
                <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
