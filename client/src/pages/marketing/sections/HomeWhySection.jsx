import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { WHY_PILLARS } from '../data';

export function HomeWhySection() {
  return (
    <section className="scroll-mt-28 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12">
          <motion.div {...fadeUp}>
            <SectionLabel>Why Petrolenz</SectionLabel>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built for Real-World Engineering Workflows
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Unlike generic enterprise software, Petrolenz is built by Petrokens around real
              engineering workflows and construction challenges, backed by decades of industry
              experience for measurable value.
            </p>
            <Link
              to={MARKETING_PAGES.whyPetrolenz}
              className="landing-footer-cta-btn mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
            >
              Learn why Petrolenz
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1"
          >
            {WHY_PILLARS.map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
                <li
                  key={pillar.title}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 sm:p-5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b4d99]/10 text-[#0b4d99]">
                    <PillarIcon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 sm:text-base">{pillar.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {pillar.description}
                  </p>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
