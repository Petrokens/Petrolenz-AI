const HOW_IT_WORKS = [
  { step: 1, title: 'Upload package', detail: 'Layouts, isometrics, vendor GAs, lifting plans, 3D exports.' },
  { step: 2, title: 'Spatial review', detail: 'Clearances, access space, elevations, and reach paths.' },
  { step: 3, title: 'Rule engine', detail: 'Welding, valve, crane, and maintenance clearance rules.' },
  { step: 4, title: 'AI reasoning', detail: 'Site practicality, sequence, brownfield & shutdown logic.' },
  { step: 5, title: 'Findings report', detail: 'Prioritized constructability actions before IFC.' },
];

const MVP_CHECKS = [
  'Valve & instrument access',
  'Welding & NDT clearance',
  'Pump / motor removal path',
  'Crane & heavy lift path',
  'Cable tray accessibility',
];

/** Constructability review — onboarding & value props (right rail). */
export default function ConstructabilityRightRail() {
  return (
    <aside
      className="hidden w-[min(19rem,24vw)] shrink-0 flex-col gap-4 overflow-y-auto border-l border-teal-200/70 bg-gradient-to-b from-white via-teal-50/20 to-violet-50/15 p-4 lg:flex dark:border-teal-900/50 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20"
      aria-label="Constructability review guide"
    >
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50 via-white to-violet-50/60 p-4 dark:border-teal-800 dark:from-teal-950/30 dark:via-zinc-950 dark:to-violet-950/25">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-400">Philosophy</p>
        <p className="mt-2 text-xs leading-relaxed text-neutral-700 dark:text-zinc-300">
          Engineering asks: <span className="font-semibold">Is it technically correct?</span> Constructability AI asks:{' '}
          <span className="font-semibold text-teal-800 dark:text-teal-200">Can it be built and maintained on site?</span>
        </p>
      </div>

      <div className="rounded-2xl border border-[#e5eaf2] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-teal-800/70 dark:text-teal-500/80">How it works</h3>
        <ol className="mt-3 space-y-3">
          {HOW_IT_WORKS.map((item) => (
            <li key={item.step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-violet-600 text-[11px] font-bold text-white">
                {item.step}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-semibold text-[#0c2340] dark:text-zinc-100">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#5a6b7d] dark:text-zinc-400">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-violet-200/80 bg-violet-50/50 p-4 dark:border-violet-800/50 dark:bg-violet-950/25">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-violet-800/80 dark:text-violet-400/90">MVP checks</h3>
        <ul className="mt-2 space-y-1.5">
          {MVP_CHECKS.map((line) => (
            <li key={line} className="flex items-start gap-2 text-[11px] font-medium text-neutral-700 dark:text-zinc-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600 dark:bg-teal-400" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-rose-200/60 bg-rose-50/40 p-4 dark:border-rose-900/40 dark:bg-rose-950/20">
        <p className="text-xs font-bold text-neutral-900 dark:text-zinc-100">Not clash detection</p>
        <p className="mt-1 text-[11px] leading-snug text-neutral-600 dark:text-zinc-400">
          Clash tools flag intersecting geometry. This engine flags whether people can weld, erect, operate, maintain, and
          remove equipment safely and practically.
        </p>
      </div>
    </aside>
  );
}
