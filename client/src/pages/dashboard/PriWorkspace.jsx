import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Loader2, Paperclip, Plus, Radar, Send, ShieldAlert, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import WorkspaceComposerDropdown from '@/components/Dashboard/WorkspaceComposerDropdown';
import { PriHealthRadar, PriLookaheadStrip, PriModeStrip } from '@/components/Dashboard/PriWorkspacePanels';
import { callOpenRouterAPI, ensureBackendAI } from '@/api/openRouter';
import { priWorkspacePath } from '@/lib/dashboardPaths';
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
} from '@/config/priConfig';

function buildModePrompt(modeId) {
  const hints = {
    health:
      'Apply Project Health Assessment: Green/Amber/Red for Engineering, Procurement, Construction, Cost, Schedule, Commissioning.',
    'critical-path':
      'Apply Critical Path Risk Analysis: critical/near-critical activities, float erosion, delayed approvals, long lead threats. Predict delay probability (Low/Medium/High/Critical).',
    engineering:
      'Apply Engineering Risk Analysis: overdue deliverables, revision frequency, open comments, design immaturity, discipline bottlenecks → procurement/construction/startup impact.',
    procurement:
      'Apply Procurement Risk Analysis: late vendor responses, long lead items, manufacturing/inspection/shipping risks → schedule and cost impact.',
    construction:
      'Apply Construction Risk Analysis: productivity shortfalls, resource/material shortages, access restrictions, permit delays → area completion and MC risks.',
    commissioning:
      'Apply Commissioning Risk Analysis: late subsystem handovers, punch list growth, vendor support gaps, incomplete documentation → startup readiness score.',
    cascade:
      'Apply Risk Cascade Analysis: for each major risk determine root cause, immediate impact, downstream impact, financial/schedule impact, probability, severity, mitigation.',
    predictive:
      'Apply Predictive Early Warning: 30-day, 60-day, 90-day risks, completion risks, startup risks, cost overrun risks, vendor failure risks.',
    executive:
      'Apply Executive Risk Dashboard: health scores, top 20 risks table, risk cascade matrix, delay prediction, cost overrun forecast, management action plan.',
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
  const [attachments, setAttachments] = useState([]);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const skipSaveRef = useRef(true);

  const hasAnalysis = messages.some((m) => m.role === 'user');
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
    if (!question || loading) return;

    const modeHint = buildModePrompt(mode);
    const contextPrefix = [`Project type: ${projectType}`, `Risk domain focus: ${domainLabel}`, modeHint]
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
        systemPrompt: PRI_SYSTEM_PROMPT,
        conversationHistory: buildConversationHistory(),
        maxTokens: 3000,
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
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-rose-200/50 bg-gradient-to-r from-[#1a0a0f]/95 via-[#2d1218]/95 to-[#1f0e14]/95 px-4 py-3 text-white sm:px-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-300">
              <Radar className="h-3.5 w-3.5 shrink-0" aria-hidden />
              Risk command center
            </p>
            <p className="truncate text-sm text-rose-100/80">
              {domainLabel} · {modeLabel} · {projectType}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={startNewSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              New scan
            </button>
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-white/10"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Clear
            </button>
          </div>
        </div>

        <div className="shrink-0 space-y-3 border-b border-rose-200/40 bg-rose-50/30 px-4 py-3 dark:border-rose-900/40 dark:bg-rose-950/20 sm:px-5">
          <div className="grid gap-3 lg:grid-cols-2">
            <PriHealthRadar hasAnalysis={hasAnalysis} />
            <PriLookaheadStrip hasAnalysis={hasAnalysis} />
          </div>
          <PriModeStrip mode={mode} onModeChange={setMode} />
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
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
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

        <div className="shrink-0 border-t border-rose-200/50 bg-[#0f0f12] px-4 py-4 sm:px-5">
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:border-rose-400/50 disabled:opacity-50"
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

            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-2">
              <span className="mb-3 ml-2 hidden font-mono text-xs text-rose-500/70 sm:inline">pri&gt;</span>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Run risk scan — top 20 risks, 90-day forecast, cascade on long-lead procurement…"
                rows={1}
                disabled={loading}
                className="max-h-40 min-h-[2.75rem] flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500 disabled:opacity-60"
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
                disabled={loading || !input.trim()}
                className="mb-0.5 flex h-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 px-4 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
                aria-label="Run scan"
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
