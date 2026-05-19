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
      className="hidden w-[min(18rem,22vw)] shrink-0 flex-col border-l border-zinc-800/90 bg-[#080c12] p-3 lg:flex"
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
