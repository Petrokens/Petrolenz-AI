import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { fadeUp } from '../motion';
import { SectionLabel } from '../components/SectionLabel';
import { PLATFORM_IMPACT_METRICS } from '../data';

export function ImpactSection() {
  return (
    <section className="scroll-mt-28 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel>Platform impact</SectionLabel>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Delivering Measurable Business Outcomes
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Quantifiable gains across engineering, procurement, and construction: less effort,
            rework, and risk at every stage.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {PLATFORM_IMPACT_METRICS.map((metric, i) => {
            const MetricIcon = metric.icon;
            return (
              <motion.article
                key={metric.label}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.04 + i * 0.04 }}
                className="group relative overflow-hidden rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition hover:shadow-[0_14px_36px_-20px_rgba(15,23,42,0.18)]"
              >
                <span
                  className="absolute inset-x-0 top-0 h-0.5"
                  style={{ background: metric.accent }}
                  aria-hidden
                />
                <div className="relative flex items-start justify-between gap-3">
                  <p
                    className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]"
                    style={{ color: metric.accent }}
                  >
                    {metric.value}
                  </p>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: metric.accentSoft, color: metric.accent }}
                  >
                    <MetricIcon className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </span>
                </div>
                <p className="relative mt-2 text-sm font-semibold leading-snug text-slate-800">
                  {metric.label}
                </p>
              </motion.article>
            );
          })}
        </div>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.16 }}
          className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-blue-100 bg-gradient-to-r from-[#0b4d99]/[0.06] via-blue-50/80 to-cyan-50/60 px-5 py-4 text-center sm:flex-row sm:px-6 sm:text-left"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0b4d99] to-[#2563eb] text-white shadow-md">
            <Sparkles className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </span>
          <p className="text-sm font-medium leading-relaxed text-slate-800">
            <strong className="font-bold text-[#0b4d99]">Significant improvement</strong> in
            project visibility, schedule predictability, and decision confidence.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
