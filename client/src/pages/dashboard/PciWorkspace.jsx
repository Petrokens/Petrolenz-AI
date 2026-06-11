import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Loader2, Paperclip, Plus, Send, Sparkles, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import WorkspaceComposerDropdown from '@/components/Dashboard/WorkspaceComposerDropdown';
import { callOpenRouterAPI, ensureBackendAI } from '@/api/openRouter';
import { pciWorkspacePath } from '@/lib/dashboardPaths';
import {
  createPciSession,
  getActivePciSessionId,
  getPciSession,
  savePciSession,
  setActivePciSessionId,
} from '@/lib/pciSessionStorage';
import { extractTextFromFile } from '@/utils/documentClassifier';
import {
  PCI_ANALYSIS_MODES,
  PCI_EPC_AREAS,
  PCI_MAX_ATTACHMENT_CHARS,
  PCI_PROJECT_TYPES,
  PCI_SYSTEM_PROMPT,
  PCI_WELCOME_MESSAGE,
} from '@/config/pciConfig';

function buildModePrompt(modeId) {
  const hints = {
    status:
      'Apply Project Status Assessment: evaluate Engineering, Procurement, Construction, Commissioning — planned vs actual vs variance. Identify ahead/on/behind schedule.',
    'critical-path':
      'Apply Critical Path Analysis: review critical and near-critical activities, total/free float, float erosion, emerging critical activities, and path changes.',
    progress:
      'Apply Progress Validation: compare claimed vs achieved vs earned progress. Challenge reported percentages against physical deliverables, POs, and installed quantities.',
    productivity:
      'Apply Productivity Analysis: assess engineering throughput, procurement cycle time, construction labor productivity. Identify bottlenecks and inefficiencies.',
    eva: 'Apply Earned Value Analysis: calculate and interpret PV, EV, AC, SV, CV, SPI, CPI. Explain management implications — do not merely calculate.',
    forecast:
      'Apply Forecasting Analysis: predict engineering, procurement, construction, MC, RFC, startup, and project completion — best case, most likely, worst case.',
    recovery:
      'Apply Recovery Analysis: identify fast-tracking, parallel execution, additional manpower, overtime, re-sequencing options with schedule gain and cost impact.',
    executive:
      'Apply Executive Dashboard format: project health scores, KPI table, top concerns ranked, early warnings (30/60/90 day), recovery action plan, and recommended management actions.',
  };
  return hints[modeId] || '';
}

function defaultWelcomeMessages() {
  return [{ role: 'assistant', content: PCI_WELCOME_MESSAGE, timestamp: new Date().toISOString() }];
}

export default function PciWorkspace() {
  const { sessionId: routeSessionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [area, setArea] = useState('all');
  const [mode, setMode] = useState('status');
  const [projectType, setProjectType] = useState('Oil & Gas');
  const [messages, setMessages] = useState(defaultWelcomeMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const skipSaveRef = useRef(true);

  const applySession = useCallback((session) => {
    setSessionId(session.id);
    setArea(session.area || 'all');
    setMode(session.mode || 'status');
    setProjectType(session.projectType || 'Oil & Gas');
    setMessages(session.messages?.length ? session.messages : defaultWelcomeMessages());
    setAttachments(session.attachments || []);
    setActivePciSessionId(session.id);
  }, []);

  useEffect(() => {
    skipSaveRef.current = true;
    const forceNew = searchParams.get('new') === '1';
    const requestedId = forceNew ? null : routeSessionId || getActivePciSessionId();
    let session = requestedId ? getPciSession(requestedId) : null;
    if (!session) session = createPciSession();
    applySession(session);
    if (forceNew || routeSessionId !== session.id) {
      navigate(pciWorkspacePath(session.id), { replace: true });
    }
    setSessionReady(true);
    skipSaveRef.current = false;
  }, [routeSessionId, searchParams, applySession, navigate]);

  useEffect(() => {
    if (!sessionReady || !sessionId || skipSaveRef.current) return;
    savePciSession({
      id: sessionId,
      area,
      mode,
      projectType,
      messages,
      attachments,
      createdAt: getPciSession(sessionId)?.createdAt,
    });
  }, [sessionReady, sessionId, area, mode, projectType, messages, attachments]);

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
        const preview = String(text || '').slice(0, PCI_MAX_ATTACHMENT_CHARS);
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
      toast.success(`${processed.length} document(s) attached`);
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
    if (!question || loading) return;

    const areaLabel = PCI_EPC_AREAS.find((a) => a.id === area)?.label || area;
    const modeHint = buildModePrompt(mode);
    const contextPrefix = [`Project type: ${projectType}`, `EPC focus area: ${areaLabel}`, modeHint]
      .filter(Boolean)
      .join('\n');

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: question, timestamp: new Date().toISOString() },
    ]);
    setInput('');
    setLoading(true);

    try {
      const ready = await ensureBackendAI();
      if (!ready) throw new Error('OpenAI is not configured on the server. Set OPENAI_API_KEY in server/.env.');

      const attachmentContext = buildAttachmentContext();
      const enrichedPrompt = attachmentContext
        ? `${contextPrefix}\n\nUser question:\n${question}`
        : `${contextPrefix}\n\n${question}`;

      const responseText = await callOpenRouterAPI(enrichedPrompt, attachmentContext, null, {
        systemPrompt: PCI_SYSTEM_PROMPT,
        conversationHistory: buildConversationHistory(),
        maxTokens: 2000,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: responseText, timestamp: new Date().toISOString() },
      ]);
    } catch (err) {
      const msg = err?.message || 'Unable to get response right now.';
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${msg}`, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearSession = () => {
    const welcome = defaultWelcomeMessages();
    setMessages(welcome);
    setAttachments([]);
    if (sessionId) {
      savePciSession({
        id: sessionId,
        area,
        mode,
        projectType,
        messages: welcome,
        attachments: [],
        createdAt: getPciSession(sessionId)?.createdAt,
      });
    }
    toast.success('Session cleared');
  };

  const startNewSession = () => {
    const session = createPciSession();
    applySession(session);
    navigate(pciWorkspacePath(session.id));
    toast.success('New session started');
  };

  const areaLabel = PCI_EPC_AREAS.find((a) => a.id === area)?.label || area;
  const modeLabel = PCI_ANALYSIS_MODES.find((m) => m.id === mode)?.label || mode;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <main className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-emerald-200/50 bg-white/50 px-4 py-3 backdrop-blur-sm dark:border-emerald-900/40 dark:bg-zinc-950/50 sm:px-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden />
              Live controls session
            </p>
            <p className="truncate text-sm text-neutral-500 dark:text-zinc-500">
              {areaLabel} · {modeLabel} · {projectType}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={startNewSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              New chat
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
                    ? 'bg-white/90 text-neutral-800 shadow-sm ring-1 ring-emerald-100/80 dark:bg-zinc-900/90 dark:text-zinc-200 dark:ring-emerald-900/40'
                    : 'ml-auto max-w-[90%] bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md'
                }`}
              >
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide opacity-70">
                  {message.role === 'assistant' ? 'PCI Controls' : 'You'}
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
              </article>
            ))}
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                PCI is analyzing…
              </div>
            ) : null}
            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-emerald-200/50 bg-white/60 px-4 py-4 backdrop-blur-md dark:border-emerald-900/40 dark:bg-zinc-950/70 sm:px-5">
          <div className="w-full">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <WorkspaceComposerDropdown
                id="pci-mode"
                label="Mode"
                value={mode}
                options={PCI_ANALYSIS_MODES}
                onChange={setMode}
                variant="emerald"
              />
              <WorkspaceComposerDropdown
                id="pci-area"
                label="EPC area"
                value={area}
                options={PCI_EPC_AREAS}
                onChange={setArea}
                variant="emerald"
              />
              <WorkspaceComposerDropdown
                id="pci-project"
                label="Project"
                value={projectType}
                options={PCI_PROJECT_TYPES.map((t) => ({ id: t, label: t }))}
                onChange={setProjectType}
                variant="emerald"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-emerald-300 hover:text-emerald-800 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300"
              >
                <Paperclip className="h-3.5 w-3.5" aria-hidden />
                {uploading ? 'Reading…' : attachments.length > 0 ? `${attachments.length} file(s)` : 'Attach'}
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

            <div className="flex items-end gap-2 rounded-2xl border border-emerald-200/80 bg-white p-2 shadow-lg ring-1 ring-emerald-100/50 dark:border-emerald-800/60 dark:bg-zinc-900 dark:ring-emerald-900/30">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about schedule status, critical path, progress validation, EVA, forecasting, recovery…"
                rows={1}
                disabled={loading}
                className="max-h-40 min-h-[2.75rem] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60 dark:text-zinc-100"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                aria-label="Message to PCI Controls"
              />
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={loading || !input.trim()}
                className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
                aria-label="Send message"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
