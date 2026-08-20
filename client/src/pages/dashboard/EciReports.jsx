import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileStack, MessageSquare, Printer, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { ECI_DISCIPLINES, ECI_RESPONSE_MODES } from '@/config/eciConfig';
import { eciWorkspacePath, ECI_WORKSPACE } from '@/lib/dashboardPaths';
import { deleteEciSession, hasEciUserMessages, listEciSessions } from '@/lib/eciSessionStorage';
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

export default function EciReports() {
  const [sessions, setSessions] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(null);

  const refresh = useCallback(() => {
    setSessions(listEciSessions());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleDelete = (id, title) => {
    setPendingDelete({ id, title });
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteEciSession(pendingDelete.id);
    setPendingDelete(null);
    refresh();
    toast.success('Session deleted');
  };

  const handlePrint = (session) => {
    const modeLabel = ECI_RESPONSE_MODES.find((m) => m.id === session.mode)?.label || session.mode;
    const disciplineLabel =
      ECI_DISCIPLINES.find((d) => d.id === session.discipline)?.label || session.discipline;
    printSessionReport({
      session,
      productLabel: 'ECI Engineering Intelligence',
      assistantLabel: 'Engineering intelligence',
      requestLabel: 'Request',
      responseLabel: 'Response',
      meta: [
        { label: 'Discipline', value: disciplineLabel },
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
          <h1 className="text-2xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50 sm:text-3xl">
            Stored engineering sessions
          </h1>
          <p className="mt-2 text-sm text-[#5a6b7d] dark:text-zinc-400">
            Sessions are saved automatically in your browser. Re-open any session to continue where you left off.
          </p>
        </div>
        <Link
          to={`${ECI_WORKSPACE}?new=1`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1a47b8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153a9a]"
        >
          New session
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </header>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dbe4f0] bg-[#f8fafc] p-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2f7] text-[#1a47b8] dark:bg-zinc-800 dark:text-blue-300">
            <FileStack className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-lg font-semibold text-[#0c2340] dark:text-zinc-100">No stored sessions yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#5a6b7d] dark:text-zinc-500">
            Start a session in the engineering workspace. Each conversation is saved automatically.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
            const modeLabel = ECI_RESPONSE_MODES.find((m) => m.id === session.mode)?.label || session.mode;
            const disciplineLabel =
              ECI_DISCIPLINES.find((d) => d.id === session.discipline)?.label || session.discipline;
            const messageCount = session.messages?.length || 0;
            const hasChat = hasEciUserMessages(session.messages);

            return (
              <li
                key={session.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#e5eaf2] bg-white p-4 shadow-sm transition hover:border-[#1a47b8]/30 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef2f7] text-[#1a47b8] dark:bg-zinc-900 dark:text-blue-300">
                    <MessageSquare className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0c2340] dark:text-zinc-100">
                      {session.title || 'Engineering session'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5a6b7d] dark:text-zinc-500">
                      {disciplineLabel} · {modeLabel} · {session.projectType || 'Oil & Gas'}
                    </p>
                    <p className="mt-1 text-[11px] text-[#7a8794] dark:text-zinc-600">
                      {hasChat ? `${messageCount} messages` : 'No messages yet'} · Updated{' '}
                      {formatSessionDate(session.updatedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                  <Link
                    to={eciWorkspacePath(session.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a47b8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#153a9a]"
                  >
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => handlePrint(session)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4f0] px-3 py-2 text-xs font-medium text-[#5a6b7d] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    aria-label={`Print ${session.title || 'session'}`}
                    title="Print session"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(session.id, session.title)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4f0] px-3 py-2 text-xs font-medium text-[#5a6b7d] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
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
