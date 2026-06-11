import { motion } from 'framer-motion';
import { fadeUp } from '../motion';
import { SectionLabel } from './SectionLabel';

export function PageBanner({ label, subtitle, accent }) {
  return (
    <section className="landing-page-banner scroll-mt-28 border-b border-slate-200/80 bg-white pt-28 pb-12 sm:pb-14">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl text-center">
          <SectionLabel>{label}</SectionLabel>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.35rem]">
            {label}
          </h1>
          {subtitle ? (
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">{subtitle}</p>
          ) : null}
          <span
            className="mx-auto mt-8 block h-1 w-16 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden
          />
        </motion.div>
      </div>
    </section>
  );
}
