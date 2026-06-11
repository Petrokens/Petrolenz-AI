import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { HOME_INDUSTRIES } from '../data';

export function HomeIndustriesSection() {
  return (
    <section id="industries" className="scroll-mt-28 py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel>Industries we serve</SectionLabel>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Purpose-Built for Complex Industrial Projects
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Purpose-built for complex industrial projects across oil &amp; gas, LNG, refining,
            petrochemicals, offshore facilities, energy &amp; power, marine &amp; shipbuilding,
            hydrogen, carbon capture &amp; storage, renewables, and industrial infrastructure.
          </p>
        </motion.div>

        <motion.ul
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.08 }}
          className="mt-10 flex flex-wrap justify-center gap-2.5 sm:gap-3"
        >
          {HOME_INDUSTRIES.map((industry) => (
            <li key={industry}>
              <span className="inline-flex items-center rounded-full border border-slate-200/90 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                {industry}
              </span>
            </li>
          ))}
        </motion.ul>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.12 }}
          className="mt-10 text-center"
        >
          <Link
            to={MARKETING_PAGES.industries}
            className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-6 py-3.5 text-sm font-semibold transition hover:gap-2.5"
          >
            View all industries
            <ArrowRight className="h-4 w-4 opacity-60" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
