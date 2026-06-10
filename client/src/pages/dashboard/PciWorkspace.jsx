import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CloudUpload,
  FileText,
  Gauge,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { callOpenRouterAPI, ensureBackendAI } from '@/api/openRouter';
import { extractTextFromFile } from '@/utils/documentClassifier';
import {
  PCI_ANALYSIS_MODES,
  PCI_EPC_AREAS,
  PCI_MAX_ATTACHMENT_CHARS,
  PCI_PROJECT_TYPES,
  PCI_QUICK_PROMPTS,
  PCI_SYSTEM_PROMPT,
  PCI_WELCOME_MESSAGE,
} from '@/config/pciConfig';

function formatBytes(n) {
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i ? 1 : 0)} ${u[i]}`;
}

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

export default function PciWorkspace() {
  const [area, setArea] = useState('all');
  const [mode, setMode] = useState('status');
  const [projectType, setProjectType] = useState('Oil & Gas');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: PCI_WELCOME_MESSAGE, timestamp: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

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
    messages
      .slice(-8)
      .map((msg) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }));

  const handleSend = async (presetMessage) => {
    const question = (presetMessage || input).trim();
    if (!question || loading) return;

    const areaLabel = PCI_EPC_AREAS.find((a) => a.id === area)?.label || area;
    const modeHint = buildModePrompt(mode);
    const contextPrefix = [
      `Project type: ${projectType}`,
      `EPC focus area: ${areaLabel}`,
      modeHint,
    ]
      .filter(Boolean)
      .join('\n');

    const userMessage = {
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const ready = await ensureBackendAI();
      if (!ready) {
        throw new Error('OpenAI is not configured on the server. Set OPENAI_API_KEY in server/.env.');
      }

      const attachmentContext = buildAttachmentContext();
      const enrichedPrompt = attachmentContext
        ? `${contextPrefix}\n\nUser question:\n${question}`
        : `${contextPrefix}\n\n${question}`;

      const responseText = await callOpenRouterAPI(enrichedPrompt, attachmentContext, null, {
        systemPrompt: PCI_SYSTEM_PROMPT,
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
    setMessages([
      { role: 'assistant', content: PCI_WELCOME_MESSAGE, timestamp: new Date().toISOString() },
    ]);
    setAttachments([]);
    toast.success('Session cleared');
  };

  return (
    <div className="mx-auto flex w-full max-w-[min(100%,80rem)] flex-col gap-6 pb-10 lg:flex-row lg:items-start">
      <aside className="w-full shrink-0 space-y-4 lg:w-80">
        <header className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/60 p-5 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-teal-950/20">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md">
              <Gauge className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700/80 dark:text-emerald-400">
                PCI · Project Controls
              </p>
              <h1 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">Controls workspace</h1>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-zinc-400">
            Advanced EPC project controls intelligence — schedule, cost, progress validation, forecasting, and
            recovery across the full project lifecycle.
          </p>
        </header>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <label className="block text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-zinc-500">
            Project type
          </label>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {PCI_PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <label className="mt-4 block text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-zinc-500">
            EPC focus area
          </label>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {PCI_EPC_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <label className="mt-4 block text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-zinc-500">
            Analysis mode
          </label>
          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
            {PCI_ANALYSIS_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                  mode === m.id
                    ? 'border-emerald-400 bg-emerald-50 ring-1 ring-emerald-500/20 dark:border-emerald-600 dark:bg-emerald-950/40'
                    : 'border-neutral-200 bg-white hover:border-emerald-200 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-emerald-800'
                }`}
              >
                <p className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">{m.label}</p>
                <p className="text-[10px] text-neutral-500 dark:text-zinc-500">{m.hint}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-zinc-500">
            Quick prompts
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PCI_QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void handleSend(prompt)}
                className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-1.5 text-left text-[11px] font-medium text-emerald-900 transition hover:border-emerald-400 disabled:opacity-50 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-[10px] font-bold uppercase tracking-wide text-neutral-500 dark:text-zinc-500">
            Project data attachments
          </p>
          <label
            className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
              dragActive
                ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/30'
                : 'border-neutral-200 hover:border-emerald-300 dark:border-zinc-700 dark:hover:border-emerald-700'
            }`}
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              if (e.currentTarget.contains(e.relatedTarget)) return;
              setDragActive(false);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void processFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.xer,.xml"
              multiple
              className="sr-only"
              disabled={uploading}
              onChange={(e) => void processFiles(e.target.files)}
            />
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" aria-hidden />
            ) : (
              <CloudUpload className="h-6 w-6 text-emerald-600" aria-hidden />
            )}
            <span className="text-xs font-medium text-neutral-700 dark:text-zinc-300">
              {uploading ? 'Reading files…' : 'Drop or browse project data'}
            </span>
            <span className="text-[10px] text-neutral-500">Schedules, reports, registers, cost data</span>
          </label>

          {attachments.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {attachments.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-neutral-900 dark:text-zinc-100">{file.name}</p>
                      <p className="text-[10px] text-neutral-500">{formatBytes(file.size)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== file.id))}
                    className="rounded p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700 dark:hover:bg-zinc-800"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[11px] text-neutral-500 dark:text-zinc-500">No attachments yet.</p>
          )}
        </div>
      </aside>

      <main className="flex min-h-[32rem] min-w-0 flex-1 flex-col rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Live controls session
            </p>
            <p className="text-sm text-neutral-500 dark:text-zinc-500">
              {PCI_EPC_AREAS.find((a) => a.id === area)?.label} ·{' '}
              {PCI_ANALYSIS_MODES.find((m) => m.id === mode)?.label}
            </p>
          </div>
          <button
            type="button"
            onClick={clearSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            Clear session
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((message, index) => (
            <article
              key={`${message.timestamp}-${index}`}
              className={`max-w-[95%] rounded-2xl px-4 py-3 ${
                message.role === 'assistant'
                  ? 'bg-emerald-50/80 text-neutral-800 dark:bg-emerald-950/30 dark:text-zinc-200'
                  : 'ml-auto bg-neutral-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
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

        <div className="border-t border-neutral-200 p-4 dark:border-zinc-800">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about schedule status, critical path, progress validation, EVA, forecasting, recovery…"
              rows={2}
              disabled={loading}
              className="min-h-[3rem] flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
            />
            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={loading || !input.trim()}
              className="flex h-auto shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
              aria-label="Send message"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </button>
          </div>
          <p className="mt-2 text-[10px] text-neutral-500 dark:text-zinc-500">
            Responses follow PCI format: executive summary, health scores, KPIs, critical path, concerns, and recovery
            actions. OpenAI is configured via server/.env.
          </p>
        </div>
      </main>
    </div>
  );
}
