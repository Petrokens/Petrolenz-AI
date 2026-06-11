import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { PROJECT_CHALLENGES } from '../data';

export function ChallengeSection() {
  return ( 
    <section id="the-challenge" className="scroll-mt-28 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel>The challenge</SectionLabel>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Complex Projects Demand Better Intelligence
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Engineering organizations must deliver projects faster, with higher quality, lower risk,
            and greater cost certainty. However, teams face significant challenges:
          </p>
        </motion.div>

        <motion.ul
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.08 }}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PROJECT_CHALLENGES.map((challenge) => (
            <li
              key={challenge}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-5 sm:p-6"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
                <AlertTriangle className="h-4 w-4" strokeWidth={2.25} aria-hidden />
              </span>
              <p className="text-sm font-medium leading-relaxed text-slate-700 sm:text-[0.9375rem]">
                {challenge}
              </p>
            </li>
          ))}
        </motion.ul>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.14 }}
          className="mx-auto mt-10 max-w-3xl text-center text-base font-medium leading-relaxed text-slate-600 sm:text-lg"
        >
          These challenges create rework, delays, and cost overruns. The industry requires a new
          approach.
        </motion.p>
      </div>
    </section>
  );
}
