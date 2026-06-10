import { FileSearch, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRI_WORKSPACE } from '@/lib/dashboardPaths';

export default function PriReports() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,48rem)] space-y-6 pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
          Stored PRI risk reports
        </h1>
        <p className="mt-2 max-w-xl text-sm text-neutral-600 dark:text-zinc-400">
          Saved risk assessments, cascade analyses, delay predictions, and management action plans will appear here
          once session storage is connected.
        </p>
      </header>

      <div className="rounded-2xl border border-dashed border-rose-300/80 bg-gradient-to-br from-rose-50/50 via-white to-orange-50/40 p-10 text-center dark:border-rose-800 dark:from-rose-950/20 dark:via-zinc-950 dark:to-orange-950/20">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-orange-600 text-white shadow-md">
          <ShieldAlert className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-4 text-lg font-semibold text-neutral-900 dark:text-zinc-100">No stored risk reports yet</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500 dark:text-zinc-500">
          Start a risk session from the workspace. Saved top-20 risk registers, cascade matrices, and action plans
          will be listed here for re-open and export.
        </p>
        <Link
          to={PRI_WORKSPACE}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          <FileSearch className="h-4 w-4" aria-hidden />
          Go to workspace
        </Link>
      </div>
    </div>
  );
}
