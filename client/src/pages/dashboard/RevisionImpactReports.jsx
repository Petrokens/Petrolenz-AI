import { FileDiff, GitBranch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { REVISION_IMPACT_DASHBOARD } from '@/lib/dashboardPaths';

export default function RevisionImpactReports() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,48rem)] space-y-6 pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
          Stored revision impact analyses
        </h1>
        <p className="mt-2 max-w-xl text-sm text-neutral-600 dark:text-zinc-400">
          Saved comparisons, delta reports, and discipline impact registers will appear here once backend storage is
          connected.
        </p>
      </header>

      <div className="rounded-2xl border border-dashed border-amber-300/80 bg-gradient-to-br from-amber-50/50 via-white to-indigo-50/40 p-10 text-center dark:border-amber-800 dark:from-amber-950/20 dark:via-zinc-950 dark:to-indigo-950/20">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-600 to-indigo-600 text-white shadow-md">
          <FileDiff className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-4 text-lg font-semibold text-neutral-900 dark:text-zinc-100">No stored analyses yet</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500 dark:text-zinc-500">
          Run a revision comparison from the workspace. Reports will be listed for re-open, PDF export, and change
          control tracking.
        </p>
        <Link
          to={REVISION_IMPACT_DASHBOARD}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          <GitBranch className="h-4 w-4" aria-hidden />
          Go to workspace
        </Link>
      </div>
    </div>
  );
}
