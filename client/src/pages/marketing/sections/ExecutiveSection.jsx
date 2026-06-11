import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';

export function ExecutiveSection() {
  return (
    <section className="landing-why-section scroll-mt-28 py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div
          {...fadeUp}
          className="landing-why-panel relative overflow-hidden rounded-[1.35rem] border border-[#222a3b]/60"
        >
          <div className="landing-why-panel__bg" aria-hidden />
          <div className="landing-why-panel__grid" aria-hidden />

          <div className="relative p-8 text-center sm:p-10 lg:p-14">
            <SectionLabel dark>Executive perspective</SectionLabel>
            <h2 className="mx-auto mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Converting Engineering Information Into Actionable Intelligence
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              The future of project delivery depends on converting engineering information into
              actionable intelligence. Petrolenz provides the foundation for this transformation,
              connecting knowledge, controls, and readiness for successful delivery in complex
              environments.
            </p>

            <div className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-3 text-[#7eb8ff]">
              <TrendingUp className="h-5 w-5 shrink-0" aria-hidden />
              <p className="text-sm font-medium text-slate-400 sm:text-base">
                Intelligence-driven execution for complex capital projects.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:info@petrolenz.com?subject=Petrolenz%20Demonstration%20Request"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-slate-100"
              >
                Request Petrolenz Demonstration
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
