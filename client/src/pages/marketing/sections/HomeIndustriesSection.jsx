import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { HOME_INDUSTRIES } from '../data';

export function HomeIndustriesSection() {
  return (
    <section id="industries" className="scroll-mt-28 py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
          <SectionLabel>Industries we serve</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Purpose-Built for Complex Industrial Projects
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Built for engineering-intensive industries where document volume, change, and
            coordination risk are highest.
          </p>
        </motion.div>

        <motion.ul
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.08 }}
          className="mt-7 flex flex-wrap justify-center gap-2"
        >
          {HOME_INDUSTRIES.map((industry) => (
            <li key={industry}>
              <span className="inline-flex items-center rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm sm:text-sm">
                {industry}
              </span>
            </li>
          ))}
        </motion.ul>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.12 }}
          className="mt-7 text-center"
        >
          <Link
            to={MARKETING_PAGES.industries}
            className="landing-footer-cta-secondary inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3 text-sm font-semibold transition hover:gap-2.5"
          >
            View all industries
            <ArrowRight className="h-4 w-4 opacity-60" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
