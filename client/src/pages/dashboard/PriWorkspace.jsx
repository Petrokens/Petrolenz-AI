import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Loader2, Paperclip, Plus, Radar, Send, ShieldAlert, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import WorkspaceComposerDropdown from '@/components/Dashboard/WorkspaceComposerDropdown';
import { callOpenRouterAPI } from '@/api/openRouter';
import ChatMessageContent from '@/components/Common/ChatMessageContent';
import { priWorkspacePath } from '@/lib/dashboardPaths';
import { typeAssistantReply } from '@/utils/typeAssistantReply';
import {
  createPriSession,
  getActivePriSessionId,
  getPriSession,
  savePriSession,
  setActivePriSessionId,
} from '@/lib/priSessionStorage';
import { extractTextFromFile } from '@/utils/documentClassifier';
import {
  PRI_ANALYSIS_MODES,
  PRI_MAX_ATTACHMENT_CHARS,
  PRI_PROJECT_TYPES,
  PRI_RISK_DOMAINS,
  PRI_SYSTEM_PROMPT,
  PRI_WELCOME_MESSAGE,
  getPriCasualReply,
  getPriResponseSizeGuidance,
} from '@/config/priConfig';

function buildModePrompt(modeId) {
  const hints = {
    health:
      'Focus area: project health (Green/Amber/Red). Scale depth to the user question — do not force a full dashboard for a narrow ask.',
    'critical-path':
      'Focus area: critical path risk and float. Scale depth to the user question.',
    engineering:
      'Focus area: engineering risk. Scale depth to the user question.',
    procurement:
      'Focus area: procurement / long-lead risk. Scale depth to the user question.',
    construction:
      'Focus area: construction risk. Scale depth to the user question.',
    commissioning:
      'Focus area: commissioning / startup readiness risk. Scale depth to the user question.',
    cascade:
      'Focus area: risk cascade (root cause → downstream impact → mitigation). Scale depth to the user question.',
    predictive:
      'Focus area: 30/60/90-day early warning. Scale depth to the user question.',
    executive:
      'Focus area: executive risk view. Use a full dashboard only if the user asked for broad/executive status; otherwise keep it concise.',
  };
  return hints[modeId] || '';
}

function defaultWelcomeMessages() {
  return [{ role: 'assistant', content: PRI_WELCOME_MESSAGE, timestamp: new Date().toISOString() }];
}

export default function PriWorkspace() {
  const { sessionId: routeSessionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [domain, setDomain] = useState('all');
  const [mode, setMode] = useState('health');
  const [projectType, setProjectType] = useState('Oil & Gas');
  const [messages, setMessages] = useState(defaultWelcomeMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const isBusy = loading || messages.some((m) => m.typing);
  const [attachments, setAttachments] = useState([]);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const skipSaveRef = useRef(true);

  const domainLabel = PRI_RISK_DOMAINS.find((d) => d.id === domain)?.label || domain;
  const modeLabel = PRI_ANALYSIS_MODES.find((m) => m.id === mode)?.label || mode;

  const applySession = useCallback((session) => {
    setSessionId(session.id);
    setDomain(session.domain || 'all');
    setMode(session.mode || 'health');
    setProjectType(session.projectType || 'Oil & Gas');
    setMessages(session.messages?.length ? session.messages : defaultWelcomeMessages());
    setAttachments(session.attachments || []);
    setActivePriSessionId(session.id);
  }, []);

  useEffect(() => {
    skipSaveRef.current = true;
    const forceNew = searchParams.get('new') === '1';
    const requestedId = forceNew ? null : routeSessionId || getActivePriSessionId();
    let session = requestedId ? getPriSession(requestedId) : null;
    if (!session) session = createPriSession();
    applySession(session);
    if (forceNew || routeSessionId !== session.id) {
      navigate(priWorkspacePath(session.id), { replace: true });
    }
    setSessionReady(true);
    skipSaveRef.current = false;
  }, [routeSessionId, searchParams, applySession, navigate]);

  useEffect(() => {
    if (!sessionReady || !sessionId || skipSaveRef.current) return;
    savePriSession({
      id: sessionId,
      domain,
      mode,
      projectType,
      messages,
      attachments,
      createdAt: getPriSession(sessionId)?.createdAt,
    });
  }, [sessionReady, sessionId, domain, mode, projectType, messages, attachments]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const processFiles = useCallback(async (fileList) => {
    if (!fileList?.length) return;
    setUploading(true);
    const processed = [];
    for (const file of Array.from(fileList)) {
      try {
        const text = await extractTextFromFile(file);
        const preview = String(text || '').slice(0, PRI_MAX_ATTACHMENT_CHARS);
        processed.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          name: file.name,
          size: file.size,
          preview,
        });
      } catch {
        toast.error(`Could not read ${file.name}`);
      }
    }
    if (processed.length) {
      setAttachments((prev) => [...prev, ...processed]);
      toast.success(`${processed.length} evidence file(s) attached`);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    setUploading(false);
  }, []);

  const buildAttachmentContext = () =>
    attachments
      .map((doc, index) => `Document ${index + 1}: ${doc.name}\nContent Preview:\n${doc.preview}`)
      .join('\n\n');

  const buildConversationHistory = () =>
    messages.slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    }));

  const handleSend = async () => {
    const question = input.trim();
    if (!question || isBusy) return;

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: question, timestamp: new Date().toISOString() },
    ]);
    setInput('');

    const casualReply = getPriCasualReply(question);
    if (casualReply) {
      await typeAssistantReply(setMessages, casualReply);
      return;
    }

    const modeHint = buildModePrompt(mode);
    const sizeHint = getPriResponseSizeGuidance(question);
    const contextPrefix = [
      `Project type: ${projectType}`,
      `Risk domain focus: ${domainLabel}`,
      modeHint,
      sizeHint,
    ]
      .filter(Boolean)
      .join('\n');

    setLoading(true);

    try {
      const attachmentContext = buildAttachmentContext();
      const enrichedPrompt = attachmentContext
        ? `${contextPrefix}\n\nUser question:\n${question}`
        : `${contextPrefix}\n\n${question}`;

      const responseText = await callOpenRouterAPI(enrichedPrompt, attachmentContext, null, {
        systemPrompt: PRI_SYSTEM_PROMPT,
        conversationHistory: buildConversationHistory(),
      });

      setLoading(false);
      await typeAssistantReply(setMessages, responseText);
    } catch (err) {
      setLoading(false);
      const msg = err?.message || 'Unable to get response right now.';
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${msg}`, timestamp: new Date().toISOString() },
      ]);
    }
  };

  const clearSession = () => {
    const welcome = defaultWelcomeMessages();
    setMessages(welcome);
    setAttachments([]);
    if (sessionId) {
      savePriSession({
        id: sessionId,
        domain,
        mode,
        projectType,
        messages: welcome,
        attachments: [],
        createdAt: getPriSession(sessionId)?.createdAt,
      });
    }
    toast.success('Session cleared');
  };

  const startNewSession = () => {
    const session = createPriSession();
    applySession(session);
    navigate(priWorkspacePath(session.id));
    toast.success('New session started');
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <main className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-rose-200/50 bg-white/50 px-4 py-3 backdrop-blur-sm dark:border-rose-900/40 dark:bg-zinc-950/50 sm:px-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-600 dark:text-rose-400">
              <Radar className="h-3.5 w-3.5 shrink-0" aria-hidden />
              Risk command center
            </p>
            <p className="truncate text-sm text-neutral-500 dark:text-zinc-500">
              {domainLabel} · {modeLabel} · {projectType}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={startNewSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/80 px-3 py-1.5 text-xs font-medium text-rose-800 transition hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              New scan
            </button>
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Clear
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
          <div className="flex w-full flex-col gap-4">
            {messages.map((message, index) => (
              <article
                key={`${message.timestamp}-${index}`}
                className={`rounded-2xl px-4 py-3 ${
                  message.role === 'assistant'
                    ? 'bg-white/90 text-neutral-800 shadow-sm ring-1 ring-rose-100/80 dark:bg-zinc-900/90 dark:text-zinc-200 dark:ring-rose-900/40'
                    : 'ml-auto max-w-[90%] bg-gradient-to-br from-rose-600 to-orange-600 text-white shadow-md'
                }`}
              >
                <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide opacity-70">
                  {message.role === 'assistant' ? (
                    <>
                      <ShieldAlert className="h-3 w-3" aria-hidden />
                      PRI Risk Intel
                    </>
                  ) : (
                    'You'
                  )}
                </p>
                <ChatMessageContent content={message.content} typing={Boolean(message.typing)} />
              </article>
            ))}
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                PRI is scanning risks…
              </div>
            ) : null}
            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-rose-200/50 bg-white/60 px-4 py-4 backdrop-blur-md dark:border-rose-900/40 dark:bg-zinc-950/70 sm:px-5">
          <div className="w-full">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <WorkspaceComposerDropdown
                id="pri-mode"
                label="Mode"
                value={mode}
                options={PRI_ANALYSIS_MODES}
                onChange={setMode}
                variant="rose"
              />
              <WorkspaceComposerDropdown
                id="pri-domain"
                label="Domain"
                value={domain}
                options={PRI_RISK_DOMAINS}
                onChange={setDomain}
                variant="rose"
              />
              <WorkspaceComposerDropdown
                id="pri-project"
                label="Project"
                value={projectType}
                options={PRI_PROJECT_TYPES.map((t) => ({ id: t, label: t }))}
                onChange={setProjectType}
                variant="rose"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-rose-300 hover:text-rose-800 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300"
              >
                <Paperclip className="h-3.5 w-3.5" aria-hidden />
                {uploading ? 'Reading…' : attachments.length > 0 ? `${attachments.length} file(s)` : 'Evidence'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.xer,.xml"
                multiple
                className="sr-only"
                disabled={uploading}
                onChange={(e) => void processFiles(e.target.files)}
              />
            </div>

            <div className="flex items-end gap-2 rounded-2xl border border-rose-200/80 bg-white p-2 shadow-lg ring-1 ring-rose-100/50 dark:border-rose-800/60 dark:bg-zinc-900 dark:ring-rose-900/30">
              <span className="mb-3 ml-2 hidden font-mono text-xs text-rose-500/80 dark:text-rose-400/70 sm:inline">pri&gt;</span>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Run risk scan top 20 risks, 90-day forecast, cascade on long-lead procurement…"
                rows={1}
                disabled={isBusy}
                className="max-h-40 min-h-[2.75rem] flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                aria-label="Risk command to PRI"
              />
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={isBusy || !input.trim()}
                className="mb-0.5 flex h-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-4 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
                aria-label="Run scan"
              >
                {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
