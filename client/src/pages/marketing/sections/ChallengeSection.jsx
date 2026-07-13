import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { PROJECT_CHALLENGES } from '../data';

export function ChallengeSection() {
  return (
    <section id="the-challenge" className="scroll-mt-28 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel>The challenge</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Complex Projects Demand Better Intelligence
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Teams must deliver faster, with higher quality, lower risk, and greater cost certainty,
            yet face these barriers:
          </p>
        </motion.div>

        <motion.ul
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.08 }}
          className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PROJECT_CHALLENGES.map((challenge) => (
            <li
              key={challenge}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
              </span>
              <p className="text-sm font-medium leading-snug text-slate-700">{challenge}</p>
            </li>
          ))}
        </motion.ul>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.14 }}
          className="mx-auto mt-6 max-w-2xl text-center text-sm font-medium leading-relaxed text-slate-600 sm:text-base"
        >
          The result: rework, delays, and cost overruns. The industry needs a new approach.
        </motion.p>
      </div>
    </section>
  );
}
