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
      className="hidden w-[min(18rem,22vw)] shrink-0 flex-col border-l border-neutral-200/90 bg-white/90 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/90 lg:flex"
      aria-label="Run log"
    >
      <TbeTqLogPanel
        logs={logs}
        logStatus={logStatus}
        activityRef={activityRef}
        className="min-h-0 flex-1"
        listClassName="max-h-[min(48rem,78vh)]"
      />
    </aside>
  );
}
