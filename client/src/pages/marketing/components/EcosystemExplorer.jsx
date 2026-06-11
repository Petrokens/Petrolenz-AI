import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ecosystemDomains } from '../data';
import { fadeUp } from '../motion';

export function EcosystemExplorer() {
  const [active, setActive] = useState(0);
  const current = ecosystemDomains[active];
  const CurrentIcon = current.icon;

  return (
    <motion.div
      {...fadeUp}
      transition={{ ...fadeUp.transition, delay: 0.08 }}
      className="landing-ecosystem-shell mt-14 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-28px_rgba(11,77,153,0.22)]"
    >
      <div className="grid lg:grid-cols-[minmax(0,17.5rem)_1fr]">
        <div
          className="landing-ecosystem-rail flex gap-2 overflow-x-auto border-b border-slate-100 p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
          role="tablist"
          aria-label="Lifecycle domains"
        >
          {ecosystemDomains.map((domain, i) => {
            const DomainIcon = domain.icon;
            const isActive = i === active;
            return (
              <button
                key={domain.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(i)}
                className={`landing-ecosystem-tab group flex min-w-[11.5rem] shrink-0 items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition lg:min-w-0 lg:w-full ${
                  isActive ? 'landing-ecosystem-tab--active' : 'hover:bg-slate-50'
                }`}
                style={
                  isActive
                    ? {
                        '--eco-accent': domain.accent,
                        '--eco-accent-soft': domain.accentSoft,
                      }
                    : undefined
                }
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                  style={{
                    backgroundColor: isActive ? domain.accentSoft : 'rgba(148, 163, 184, 0.12)',
                    color: isActive ? domain.accent : '#64748b',
                  }}
                >
                  <DomainIcon className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-semibold leading-tight ${
                      isActive ? 'text-slate-900' : 'text-slate-700'
                    }`}
                  >
                    {domain.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {domain.items.length} capabilities
                  </span>
                </span>
                <span
                  className={`hidden text-[10px] font-bold tabular-nums tracking-wider lg:block ${
                    isActive ? 'text-slate-400' : 'text-slate-300'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative min-h-[18rem] p-6 sm:p-8 lg:min-h-[20rem] lg:p-10">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60 blur-3xl"
            style={{ backgroundColor: current.accentSoft }}
            aria-hidden
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="flex flex-wrap items-start gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                  style={{ backgroundColor: current.accentSoft, color: current.accent }}
                >
                  <CurrentIcon className="h-7 w-7" strokeWidth={1.6} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: current.accent }}
                  >
                    Domain {String(active + 1).padStart(2, '0')} · {ecosystemDomains.length}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.65rem]">
                    {current.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {current.blurb}
                  </p>
                </div>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {current.items.map((item) => (
                  <li
                    key={item}
                    className="landing-ecosystem-capability flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3.5 text-sm font-medium text-slate-800"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: current.accentSoft, color: current.accent }}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
        <p className="text-xs text-slate-500 sm:text-sm">
          <span className="font-semibold text-slate-700">{ecosystemDomains.length} domains</span>
          {' · '}
          One intelligence layer across the full project lifecycle
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ecosystemDomains.map((domain, i) => (
            <button
              key={domain.title}
              type="button"
              aria-label={`Show ${domain.title}`}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all ${
                i === active ? 'w-6' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
              style={i === active ? { backgroundColor: domain.accent } : undefined}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
