import TbeTqLogPanel from '@/components/Dashboard/TbeTqLogPanel';
import { useTbeTqShell } from '@/context/TbeTqShellContext';

/** Activity log — layout right rail (swapped from workspace tips). */
export default function TbeTqRightRail() {
  const { shell } = useTbeTqShell();
  const logs = shell?.logs ?? [];
  const logStatus = shell?.logStatus ?? 'Standby';
  const activityRef = shell?.activityRef;

  return (
    <aside
      className="hidden w-[min(18rem,22vw)] shrink-0 flex-col border-l border-neutral-200/90 bg-[#f4f4f5] p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:flex"
      aria-label="Run log"
    >
      <TbeTqLogPanel
        logs={logs}
        logStatus={logStatus}
        activityRef={activityRef}
        className="min-h-0 flex-1 rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-50 to-white shadow-sm dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-950"
        listClassName="max-h-[min(48rem,78vh)]"
      />
    </aside>
  );
}
