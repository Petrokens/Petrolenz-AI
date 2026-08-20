import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileSearch, Gauge, MessageSquare, Printer, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PCI_ANALYSIS_MODES, PCI_EPC_AREAS } from '@/config/pciConfig';
import { PCI_WORKSPACE, pciWorkspacePath } from '@/lib/dashboardPaths';
import { deletePciSession, hasPciUserMessages, listPciSessions } from '@/lib/pciSessionStorage';
import { printSessionReport } from '@/utils/printSessionReport';
import ConfirmDialog from '@/components/Common/ConfirmDialog';

function formatSessionDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PciReports() {
  const [sessions, setSessions] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(null);

  const refresh = useCallback(() => {
    setSessions(listPciSessions());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleDelete = (id, title) => {
    setPendingDelete({ id, title });
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deletePciSession(pendingDelete.id);
    setPendingDelete(null);
    refresh();
    toast.success('Session deleted');
  };

  const handlePrint = (session) => {
    const modeLabel = PCI_ANALYSIS_MODES.find((m) => m.id === session.mode)?.label || session.mode;
    const areaLabel = PCI_EPC_AREAS.find((a) => a.id === session.area)?.label || session.area;
    printSessionReport({
      session,
      productLabel: 'PCI Project Controls Intelligence',
      assistantLabel: 'Controls intelligence',
      requestLabel: 'Request',
      responseLabel: 'Response',
      meta: [
        { label: 'EPC area', value: areaLabel },
        { label: 'Mode', value: modeLabel },
        { label: 'Project type', value: session.projectType || 'Oil & Gas' },
      ],
    }).catch((err) => {
      toast.error(err?.message || 'Could not open print dialog');
    });
  };

  return (
    <div className="w-full space-y-6 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-zinc-50 sm:text-3xl">
            Stored PCI analyses
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-zinc-400">
            Controls sessions are saved automatically. Re-open any analysis to continue schedule, cost, and recovery work.
          </p>
        </div>
        <Link
          to={`${PCI_WORKSPACE}?new=1`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105"
        >
          <FileSearch className="h-4 w-4" aria-hidden />
          New controls session
        </Link>
      </header>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-300/80 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/40 p-10 text-center dark:border-emerald-800 dark:from-emerald-950/20 dark:via-zinc-950 dark:to-teal-950/20">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md">
            <Gauge className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-lg font-semibold text-neutral-900 dark:text-zinc-100">No stored analyses yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500 dark:text-zinc-500">
            Start a controls session from the workspace each session is saved automatically in your browser.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const modeLabel = PCI_ANALYSIS_MODES.find((m) => m.id === session.mode)?.label || session.mode;
            const areaLabel = PCI_EPC_AREAS.find((a) => a.id === session.area)?.label || session.area;
            const messageCount = session.messages?.length || 0;
            const hasChat = hasPciUserMessages(session.messages);

            return (
              <li
                key={session.id}
                className="flex flex-col gap-3 rounded-2xl border border-emerald-200/70 bg-white p-4 shadow-sm transition hover:border-emerald-300 dark:border-emerald-900/50 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <MessageSquare className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-neutral-900 dark:text-zinc-100">
                      {session.title || 'Controls session'}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-zinc-500">
                      {areaLabel} · {modeLabel} · {session.projectType || 'Oil & Gas'}
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-400 dark:text-zinc-600">
                      {hasChat ? `${messageCount} messages` : 'No messages yet'} · Updated{' '}
                      {formatSessionDate(session.updatedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                  <Link
                    to={pciWorkspacePath(session.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
                  >
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => handlePrint(session)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    aria-label={`Print ${session.title || 'session'}`}
                    title="Print session"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(session.id, session.title)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    aria-label={`Delete ${session.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete session?"
        message={pendingDelete ? `Delete session "${pendingDelete.title || 'Untitled'}"?` : ''}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
