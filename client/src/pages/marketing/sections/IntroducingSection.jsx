import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Briefcase, HardHat, Settings2, Workflow } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';

const INTELLIGENCE_DOMAINS = [
  { icon: Settings2, label: 'Engineering intelligence', accent: '#2563eb' },
  { icon: Briefcase, label: 'Procurement intelligence', accent: '#d97706' },
  { icon: HardHat, label: 'Construction intelligence', accent: '#ea580c' },
  { icon: Workflow, label: 'Project intelligence', accent: '#7c3aed' },
  { icon: Brain, label: 'Decision intelligence', accent: '#4f46e5' },
];

export function IntroducingSection() {
  return (
    <section className="landing-platform-section scroll-mt-28 py-16 sm:py-24">
      <div className="landing-platform-shell mx-auto max-w-[1280px] px-5 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
          <motion.div {...fadeUp}>
            <SectionLabel mutedLines tone="hero">
              Introducing Petrolenz by Petrokens
            </SectionLabel>
            <h2 className="landing-showcase-heading mt-5 text-3xl font-bold tracking-tight text-[color:var(--lp-hero-ink)] sm:text-4xl">
              One Integrated Intelligence Platform
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Petrolenz unifies engineering, procurement, construction, project, and decision
              intelligence. It continuously analyzes project information, deliverables, revisions,
              and schedules to provide greater visibility, confidence, and control. Teams can identify
              risks and improve quality before project performance is impacted.
            </p>
            <Link
              to={MARKETING_PAGES.platform}
              className="landing-footer-cta-btn mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
            >
              Explore the platform
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
          >
            {INTELLIGENCE_DOMAINS.map((domain) => {
              const DomainIcon = domain.icon;
              return (
                <li
                  key={domain.label}
                  className="flex items-center gap-4 rounded-2xl border border-white/90 bg-white p-5 shadow-sm"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${domain.accent}14`, color: domain.accent }}
                  >
                    <DomainIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <p className="text-sm font-semibold text-slate-800 sm:text-base">{domain.label}</p>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
