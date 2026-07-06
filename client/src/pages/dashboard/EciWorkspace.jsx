import { useCallback, useEffect, useRef, useState } from 'react';

import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import {

  ChevronDown,

  Loader2,

  Paperclip,

  Plus,

  Send,

  Trash2,

  X,

} from 'lucide-react';

import toast from 'react-hot-toast';

import { callOpenRouterAPI } from '@/api/openRouter';

import { eciWorkspacePath } from '@/lib/dashboardPaths';

import {

  createEciSession,

  getActiveEciSessionId,

  getEciSession,

  saveEciSession,

  setActiveEciSessionId,

} from '@/lib/eciSessionStorage';

import { extractTextFromFile } from '@/utils/documentClassifier';

import { toPlainChatText } from '@/utils/plainChatText';

import {

  ECI_DISCIPLINES,

  ECI_MAX_ATTACHMENT_CHARS,

  ECI_PROJECT_TYPES,

  ECI_RESPONSE_MODES,

  ECI_SYSTEM_PROMPT,

  ECI_WELCOME_MESSAGE,

  getEciCasualReply,

} from '@/config/eciConfig';



function buildModePrompt(modeId) {

  const hints = {

    review:

      'Apply Engineering Review Mode: check technical accuracy, code compliance, engineering logic, completeness, constructability, operability, maintainability, safety, cost optimization, and schedule impact.',

    decision:

      'Apply Engineering Decision Support: provide recommended solution, alternatives, advantages, disadvantages, risks, and cost/schedule/operational/maintainability implications.',

    troubleshoot:

      'Apply Troubleshooting Mode: define problem statement, possible causes, root causes, verification methods, recommended actions, temporary mitigation, permanent solution, and lessons learned.',

    deliverable:

      'Apply Document Generation capability: produce a structured engineering deliverable (report, technical note, calculation summary, TBE/TQ draft, method statement, or commissioning procedure as appropriate).',

    general: '',

  };

  return hints[modeId] || '';

}



function ComposerDropdown({ id, label, value, options, onChange, renderOption }) {

  const [open, setOpen] = useState(false);

  const rootRef = useRef(null);



  useEffect(() => {

    if (!open) return undefined;

    const onPointerDown = (e) => {

      if (!rootRef.current?.contains(e.target)) setOpen(false);

    };

    const onKeyDown = (e) => {

      if (e.key === 'Escape') setOpen(false);

    };

    document.addEventListener('pointerdown', onPointerDown);

    document.addEventListener('keydown', onKeyDown);

    return () => {

      document.removeEventListener('pointerdown', onPointerDown);

      document.removeEventListener('keydown', onKeyDown);

    };

  }, [open]);



  const selected = options.find((o) => o.id === value || o.value === value || o === value);

  const display =

    renderOption?.(selected) ||

    selected?.label ||

    selected?.hint ||

    (typeof selected === 'string' ? selected : value);



  return (

    <div ref={rootRef} className="relative">

      <button

        type="button"

        id={id}

        aria-haspopup="listbox"

        aria-expanded={open}

        onClick={() => setOpen((v) => !v)}

        className="inline-flex max-w-[11rem] items-center gap-1.5 rounded-lg border border-[#dbe4f0] bg-white px-3 py-1.5 text-xs font-medium text-[#0c2340] shadow-sm transition hover:border-[#1a47b8]/40 hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:max-w-none"

      >

        <span className="truncate">{label}: {display}</span>

        <ChevronDown className={`h-3.5 w-3.5 shrink-0 opacity-60 transition ${open ? 'rotate-180' : ''}`} aria-hidden />

      </button>

      {open ? (

        <ul

          role="listbox"

          aria-labelledby={id}

          className="absolute bottom-full left-0 z-30 mb-2 max-h-64 w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#e5eaf2] bg-white py-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"

        >

          {options.map((option) => {

            const optionId = option.id ?? option.value ?? option;

            const optionLabel =

              renderOption?.(option) || option.label || option.hint || (typeof option === 'string' ? option : optionId);

            const isSelected = optionId === value || option === value;

            return (

              <li key={optionId} role="option" aria-selected={isSelected}>

                <button

                  type="button"

                  onClick={() => {

                    onChange(optionId === option ? option : optionId);

                    setOpen(false);

                  }}

                  className={`flex w-full flex-col gap-0.5 px-3 py-2 text-left text-xs transition ${

                    isSelected

                      ? 'bg-[#eef2f7] text-[#0c2340] dark:bg-zinc-800 dark:text-zinc-100'

                      : 'text-[#4a5563] hover:bg-[#f8fafc] dark:text-zinc-300 dark:hover:bg-zinc-800/60'

                  }`}

                >

                  <span className="font-semibold">{option.label || optionLabel}</span>

                  {option.hint ? (

                    <span className="text-[10px] font-normal text-[#7a8794] dark:text-zinc-500">{option.hint}</span>

                  ) : null}

                </button>

              </li>

            );

          })}

        </ul>

      ) : null}

    </div>

  );

}



function defaultWelcomeMessages() {

  return [{ role: 'assistant', content: ECI_WELCOME_MESSAGE, timestamp: new Date().toISOString() }];

}



function formatTime(iso) {

  if (!iso) return '';

  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

}



export default function EciWorkspace() {

  const { sessionId: routeSessionId } = useParams();

  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState(null);

  const [sessionReady, setSessionReady] = useState(false);

  const [discipline, setDiscipline] = useState('multidisciplinary');

  const [mode, setMode] = useState('general');

  const [projectType, setProjectType] = useState('Oil & Gas');

  const [messages, setMessages] = useState(defaultWelcomeMessages);

  const [input, setInput] = useState('');

  const [loading, setLoading] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [attachments, setAttachments] = useState([]);

  const chatEndRef = useRef(null);

  const fileInputRef = useRef(null);

  const textareaRef = useRef(null);

  const skipSaveRef = useRef(true);



  const applySession = useCallback((session) => {

    setSessionId(session.id);

    setDiscipline(session.discipline || 'multidisciplinary');

    setMode(session.mode || 'general');

    setProjectType(session.projectType || 'Oil & Gas');

    setMessages(session.messages?.length ? session.messages : defaultWelcomeMessages());

    setAttachments(session.attachments || []);

    setActiveEciSessionId(session.id);

  }, []);



  useEffect(() => {

    skipSaveRef.current = true;

    const forceNew = searchParams.get('new') === '1';

    const requestedId = forceNew ? null : routeSessionId || getActiveEciSessionId();

    let session = requestedId ? getEciSession(requestedId) : null;



    if (!session) {

      session = createEciSession();

    }



    applySession(session);



    const targetPath = eciWorkspacePath(session.id);

    if (forceNew || routeSessionId !== session.id) {

      navigate(targetPath, { replace: true });

    }



    setSessionReady(true);

    skipSaveRef.current = false;

  }, [routeSessionId, searchParams, applySession, navigate]);



  useEffect(() => {

    if (!sessionReady || !sessionId || skipSaveRef.current) return;

    saveEciSession({

      id: sessionId,

      discipline,

      mode,

      projectType,

      messages,

      attachments,

      createdAt: getEciSession(sessionId)?.createdAt,

    });

  }, [sessionReady, sessionId, discipline, mode, projectType, messages, attachments]);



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

        const preview = String(text || '').slice(0, ECI_MAX_ATTACHMENT_CHARS);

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



  const removeAttachment = (id) => {

    setAttachments((prev) => prev.filter((a) => a.id !== id));

  };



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



    const disciplineLabel = ECI_DISCIPLINES.find((d) => d.id === discipline)?.label || discipline;

    const modeHint = buildModePrompt(mode);

    const contextPrefix = [

      `Project type: ${projectType}`,

      `Primary discipline: ${disciplineLabel}`,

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



    const casualReply = getEciCasualReply(question);

    if (casualReply) {

      setMessages((prev) => [

        ...prev,

        { role: 'assistant', content: casualReply, timestamp: new Date().toISOString() },

      ]);

      return;

    }



    setLoading(true);



    try {

      const attachmentContext = buildAttachmentContext();

      const enrichedPrompt = attachmentContext

        ? `${contextPrefix}\n\nUser question:\n${question}`

        : `${contextPrefix}\n\n${question}`;



      const responseText = await callOpenRouterAPI(enrichedPrompt, attachmentContext, null, {

        systemPrompt: ECI_SYSTEM_PROMPT,

        conversationHistory: buildConversationHistory(),

        maxTokens: 1200,

      });



      setMessages((prev) => [

        ...prev,

        {

          role: 'assistant',

          content: toPlainChatText(responseText),

          timestamp: new Date().toISOString(),

        },

      ]);

    } catch (err) {

      const msg = err?.message || 'Unable to process your request right now.';

      toast.error(msg);

      setMessages((prev) => [

        ...prev,

        { role: 'assistant', content: msg, timestamp: new Date().toISOString() },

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

      saveEciSession({

        id: sessionId,

        discipline,

        mode,

        projectType,

        messages: welcome,

        attachments: [],

        createdAt: getEciSession(sessionId)?.createdAt,

      });

    }

    toast.success('Session cleared');

  };



  const startNewSession = () => {

    const session = createEciSession();

    applySession(session);

    navigate(eciWorkspacePath(session.id));

    toast.success('New session started');

  };



  const disciplineLabel = ECI_DISCIPLINES.find((d) => d.id === discipline)?.label || discipline;

  const modeLabel = ECI_RESPONSE_MODES.find((m) => m.id === mode)?.label || mode;



  return (

    <div className="flex h-full min-h-0 w-full flex-col bg-[#f8f9fa] dark:bg-zinc-950">

      <main className="flex min-h-0 flex-1 flex-col">

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#e5eaf2] bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 sm:px-5">

          <div className="min-w-0">

            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a8794] dark:text-zinc-500">

              Active engineering session

            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">

              <span className="rounded-md border border-[#dbe4f0] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">

                {disciplineLabel}

              </span>

              <span className="rounded-md border border-[#dbe4f0] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">

                {modeLabel}

              </span>

              <span className="rounded-md border border-[#dbe4f0] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">

                {projectType}

              </span>

            </div>

          </div>

          <div className="flex shrink-0 items-center gap-2">

            <button

              type="button"

              onClick={startNewSession}

              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4f0] bg-white px-3 py-1.5 text-xs font-medium text-[#0c2340] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"

            >

              <Plus className="h-3.5 w-3.5" aria-hidden />

              New session

            </button>

            <button

              type="button"

              onClick={clearSession}

              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4f0] bg-white px-3 py-1.5 text-xs font-medium text-[#5a6b7d] transition hover:bg-[#f8fafc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"

            >

              <Trash2 className="h-3.5 w-3.5" aria-hidden />

              Clear

            </button>

          </div>

        </div>



        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">

          <div className="flex w-full flex-col gap-4">

            {messages.map((message, index) => (

              <article

                key={`${message.timestamp}-${index}`}

                className={

                  message.role === 'assistant'

                    ? 'rounded-xl border border-[#e5eaf2] border-l-[3px] border-l-[#1a47b8] bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:border-l-blue-500 dark:bg-zinc-900'

                    : 'ml-auto max-w-[min(100%,42rem)] rounded-xl bg-[#1a47b8] px-4 py-3 text-white shadow-sm'

                }

              >

                <div className="mb-1.5 flex items-center justify-between gap-2">

                  <p className="text-[10px] font-semibold uppercase tracking-wide opacity-70">

                    {message.role === 'assistant' ? 'Engineering intelligence' : 'You'}

                  </p>

                  <time className="text-[10px] opacity-60" dateTime={message.timestamp}>

                    {formatTime(message.timestamp)}

                  </time>

                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>

              </article>

            ))}

            {loading ? (

              <div className="flex items-center gap-2 rounded-lg border border-[#e5eaf2] bg-white px-4 py-3 text-sm text-[#5a6b7d] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">

                <Loader2 className="h-4 w-4 animate-spin text-[#1a47b8]" aria-hidden />

                Processing request…

              </div>

            ) : null}

            <div ref={chatEndRef} />

          </div>

        </div>



        <div className="shrink-0 border-t border-[#e5eaf2] bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">

          <div className="w-full">

            {attachments.length > 0 ? (

              <ul className="mb-2 flex flex-wrap gap-2">

                {attachments.map((file) => (

                  <li

                    key={file.id}

                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#dbe4f0] bg-[#f8fafc] px-2.5 py-1 text-[11px] text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"

                  >

                    <Paperclip className="h-3 w-3 shrink-0 opacity-60" aria-hidden />

                    <span className="truncate">{file.name}</span>

                    <button

                      type="button"

                      onClick={() => removeAttachment(file.id)}

                      className="rounded p-0.5 hover:bg-[#eef2f7] dark:hover:bg-zinc-800"

                      aria-label={`Remove ${file.name}`}

                    >

                      <X className="h-3 w-3" />

                    </button>

                  </li>

                ))}

              </ul>

            ) : null}



            <div className="mb-2 flex flex-wrap items-center gap-2">

              <ComposerDropdown

                id="eci-mode"

                label="Mode"

                value={mode}

                options={ECI_RESPONSE_MODES}

                onChange={setMode}

              />

              <ComposerDropdown

                id="eci-discipline"

                label="Discipline"

                value={discipline}

                options={ECI_DISCIPLINES}

                onChange={setDiscipline}

              />

              <ComposerDropdown

                id="eci-project"

                label="Project"

                value={projectType}

                options={ECI_PROJECT_TYPES.map((t) => ({ id: t, label: t }))}

                onChange={setProjectType}

              />

              <button

                type="button"

                onClick={() => fileInputRef.current?.click()}

                disabled={uploading}

                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe4f0] bg-white px-3 py-1.5 text-xs font-medium text-[#0c2340] transition hover:border-[#1a47b8]/40 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"

                aria-label="Attach documents"

              >

                <Paperclip className="h-3.5 w-3.5" aria-hidden />

                {uploading ? 'Reading…' : attachments.length > 0 ? `${attachments.length} attached` : 'Attach'}

              </button>

              <input

                ref={fileInputRef}

                type="file"

                accept=".pdf,.doc,.docx,.txt,.xls,.xlsx"

                multiple

                className="sr-only"

                disabled={uploading}

                onChange={(e) => void processFiles(e.target.files)}

              />

            </div>



            <div className="flex items-end gap-2 rounded-xl border border-[#dbe4f0] bg-[#f8fafc] p-2 dark:border-zinc-700 dark:bg-zinc-900/60">

              <textarea

                ref={textareaRef}

                value={input}

                onChange={(e) => setInput(e.target.value)}

                placeholder="Ask an engineering question — sizing, review, HAZOP action, constructability…"

                rows={1}

                disabled={loading}

                className="max-h-40 min-h-[2.75rem] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-[#0c2340] outline-none placeholder:text-[#7a8794] disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"

                onKeyDown={(e) => {

                  if (e.key === 'Enter' && !e.shiftKey) {

                    e.preventDefault();

                    void handleSend();

                  }

                }}

                aria-label="Engineering question"

              />

              <button

                type="button"

                onClick={() => void handleSend()}

                disabled={loading || !input.trim()}

                className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1a47b8] text-white transition hover:bg-[#153a9a] disabled:opacity-40"

                aria-label="Send message"

              >

                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}

              </button>

            </div>

            <p className="mt-2 text-center text-[10px] text-[#7a8794] dark:text-zinc-500">

              Enter to send · Shift+Enter for new line

            </p>

          </div>

        </div>

      </main>

    </div>

  );

}


