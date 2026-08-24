import { motion } from 'framer-motion';
import { fadeUp } from '../motion';
import { SectionLabel } from './SectionLabel';

export function LegalPageSection({ eyebrow, title, subtitle, sections, lastUpdated }) {
  return (
    <section className="scroll-mt-28 bg-[#f4f7fc] pt-28 pb-16 sm:pb-20">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <motion.div {...fadeUp} className="text-center">
          <SectionLabel>{eyebrow}</SectionLabel>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
          {subtitle ? (
            <p className="mx-auto mt-4 max-w-4xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {subtitle}
            </p>
          ) : null}
          {lastUpdated ? (
            <p className="mt-3 text-sm text-slate-500">Last updated: {lastUpdated}</p>
          ) : null}
        </motion.div>

        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="mt-10 w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:p-10 xl:p-12"
        >
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {paragraph}
                  </p>
                ))}
                {section.list?.length ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600 sm:text-base">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
