import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { MARKETING_PAGES } from '../config';
import { WHY_PILLARS } from '../data';

export function HomeWhySection() {
  return (
    <section className="scroll-mt-28 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
          <motion.div {...fadeUp}>
            <SectionLabel>Why Petrolenz</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Real-World Engineering Workflows
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Unlike generic enterprise software, Petrolenz is developed by Petrokens around
              real-world engineering workflows, multidisciplinary coordination, and construction
              challenges. It reflects decades of Petrokens&apos; industry experience to ensure
              measurable business value.
            </p>
            <Link
              to={MARKETING_PAGES.whyPetrolenz}
              className="landing-footer-cta-btn mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:gap-2.5"
            >
              Learn why Petrolenz
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </motion.div>

          <motion.ul
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1"
          >
            {WHY_PILLARS.map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
                <li
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-5 sm:p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b4d99]/10 text-[#0b4d99]">
                    <PillarIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.description}</p>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
