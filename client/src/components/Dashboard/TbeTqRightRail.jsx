import { BookOpen, FileStack, Lightbulb, ShieldCheck } from 'lucide-react';

const tips = [
  {
    title: 'Phase 1 — TBE',
    body: 'Upload the full vendor bid package (MR, proposal, datasheets, drawings, AVL, commercial terms, deviations) before running.',
    icon: FileStack,
  },
  {
    title: 'Phase 2 — TQ / CQ',
    body: 'After TBE completes, generate numbered technical and commercial queries aligned to gaps you approved.',
    icon: BookOpen,
  },
  {
    title: 'References',
    body: 'Attach MRs, datasheets, and specs as support files so gaps stay traceable to your standards.',
    icon: ShieldCheck,
  },
];

export default function TbeTqRightRail() {
  return (
    <aside
      className="hidden w-[min(18rem,22vw)] shrink-0 flex-col border-l border-neutral-200/90 bg-white/90 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/90 xl:flex"
      aria-label="Workspace tips"
    >
      <div className="border-b border-neutral-200/80 px-4 py-4 dark:border-zinc-800">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-zinc-500">
          Workspace
        </p>
        <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-zinc-100">TBE &amp; TQ desk</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {tips.map(({ title, body, icon: Icon }) => (
          <div
            key={title}
            className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <div className="flex gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">{title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-600 dark:text-zinc-400">{body}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-neutral-200/80 p-4 dark:border-zinc-800">
        <div className="flex items-start gap-2 rounded-xl border border-dashed border-neutral-300/90 bg-neutral-50/50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900/40">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <p className="text-[11px] leading-snug text-neutral-600 dark:text-zinc-400">
            Prefer one primary vendor package per run; split multi-vendor comparisons into separate evaluations.
          </p>
        </div>
      </div>
    </aside>
  );
}
