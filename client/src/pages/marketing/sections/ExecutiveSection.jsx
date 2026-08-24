import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { useDemoRequest } from '../context/DemoRequestContext';

export function ExecutiveSection() {
  const { openDemoRequest } = useDemoRequest();

  return (
    <section className="landing-why-section scroll-mt-28 py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div
          {...fadeUp}
          className="landing-why-panel relative overflow-hidden rounded-[1.25rem] border border-[#222a3b]/60"
        >
          <div className="landing-why-panel__bg" aria-hidden />
          <div className="landing-why-panel__grid" aria-hidden />

          <div className="relative p-7 text-center sm:p-9 lg:p-12">
            <SectionLabel dark>Executive perspective</SectionLabel>
            <h2 className="mx-auto mt-3 max-w-3xl text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-3xl">
              Converting Engineering Information Into Actionable Intelligence
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Petrolenz connects knowledge, controls, and readiness so complex capital projects
              run on intelligence, not fragmented information.
            </p>

            <div className="mx-auto mt-7 flex max-w-xl items-center justify-center gap-2.5 text-[#7eb8ff]">
              <TrendingUp className="h-4 w-4 shrink-0" aria-hidden />
              <p className="text-sm font-medium text-slate-400">
                Intelligence-driven execution for complex capital projects.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openDemoRequest('executive-cta')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-slate-100"
              >
                Request Petrolenz Demonstration
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
