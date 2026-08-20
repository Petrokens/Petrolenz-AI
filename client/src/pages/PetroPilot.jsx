import { useCallback, useEffect, useRef, useState } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SendIcon from '@mui/icons-material/Send';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import { callOpenRouterAPI, getAPIKey } from '../api/openRouter.js';
import { extractTextFromFile } from '../utils/documentClassifier.js';
import './PetroPilot.css';

const SYSTEM_PROMPT = `You are Petro Pilot, a senior engineering QA/QC assistant for Petrolenz.
- Always produce structured, professional answers with actionable guidance.
- When documents are attached, summarize key observations before answering questions.
- Reference engineering standards (NFPA, API, ASME, IEC, etc.) when relevant.
- If information is missing or corrupted, clearly state the gap and suggest what is needed.
- Keep tone confident, concise, and expert.`;

const MAX_ATTACHMENT_CHARS = 20000;
const CHAT_MODEL = 'meta/llama-3.1-70b-instruct';

const QUICK_PROMPTS = [
  'Summarize key NFPA compliance gaps.',
  'What QA/QC risks exist in this document?',
  'Draft action items for the fire protection team.',
  'Outline inouts needed before issuing IFR.'  
];

export function PetroPilot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "I'm Petro Pilot, your engineering QA/QC co-pilot. Upload deliverables, ask questions, and I'll generate structured reviews, action items, or summaries inspired by the Petrolenz workflow.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const scrollToLatest = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => {
    scrollToLatest();
  }, [messages, loading, scrollToLatest]);

  const getPreviewText = (text) =>
    typeof MAX_ATTACHMENT_CHARS === 'number' ? text.slice(0, MAX_ATTACHMENT_CHARS) : text;

  const processFiles = async (filesInput) => {
    const files = Array.from(filesInput || []);
    if (!files.length) return;
    setUploading(true);
    setError('');

    const processed = [];
    for (const file of files) {
      try {
        const text = await extractTextFromFile(file);
        processed.push({
          id: crypto.randomUUID ? crypto.randomUUID() : `${file.name}-${Date.now()}`,
          name: file.name,
          size: file.size,
          preview: getPreviewText(text),
          fullText: text,
        });
      } catch (err) {
        console.error('Attachment read error:', err);
        setError(`Failed to read ${file.name}. Try another format.`);
      }
    }

    setAttachments((prev) => [...prev, ...processed]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setUploading(false);
  };

  const handleFileSelect = async (event) => {
    await processFiles(event.target.files);
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const buildConversationHistory = () =>
    messages
      .slice(-8)
      .map((msg) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }));

  const buildAttachmentContext = () =>
    attachments
      .map(
        (doc, index) => `Document ${index + 1}: ${doc.name}\nContent Preview:\n${doc.preview}`
      )
      .join('\n\n');

  const handleSend = async (presetMessage) => {
    const question = presetMessage || input.trim();
    if (!question) return;

    setError('');
    setLoading(true);

    const userMessage = {
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const apiKey = getAPIKey();
      if (!apiKey) {
        throw new Error('API key missing. Set it via ⚙️ API Settings.');
      }

      const attachmentContext = buildAttachmentContext();
      const conversationHistory = buildConversationHistory();

      const responseText = await callOpenRouterAPI(
        question,
        attachmentContext,
        apiKey,
        {
          provider: 'nvidia',
          model: CHAT_MODEL,
          systemPrompt: SYSTEM_PROMPT,
          conversationHistory,
          maxTokens: 600,
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: responseText,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error('Petro Pilot chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ ${err.message || 'Unable to get response right now.'}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="petropilot-page">
      <div className="petropilot-shell petropilot-app">
        <aside className="petropilot-rail" aria-label="Context and uploads">
          <div className="petropilot-rail-brand">
            <div className="petropilot-eyebrow-wrap">
              <p className="petropilot-eyebrow">Petro Pilot · Petrolenz</p>
            </div>
            <h1 id="petropilot-title" className="petropilot-hero-title">
              Engineering QA/QC{' '}
              <span className="petropilot-hero-accent">copilot</span>
            </h1>
            <p className="petropilot-hero-subtitle">
              Uploads on the left, conversation on the right—structured reviews and standards-aware
              answers in one workbench.
            </p>
            <div className="petropilot-model-inline">
              OpenRouter assistant
              <code>{CHAT_MODEL}</code>
            </div>
          </div>

          <div className="petropilot-quick-wrap">
            <p>Quick prompts</p>
            <div className="petropilot-quick-row" role="group" aria-label="Quick prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="petropilot-chip"
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="petropilot-side">
            <div className="petropilot-panel">
              <h3>Deliverables</h3>
              <p>
                Add PDFs, Word, spreadsheets, or text. We extract readable text (first{' '}
                {MAX_ATTACHMENT_CHARS.toLocaleString()} characters per file) and pipe it into the
                next answer.
              </p>
              <label
                className={`petropilot-dropzone${dragActive ? ' petropilot-dropzone--active' : ''}`}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!(e.currentTarget instanceof HTMLElement)) return;
                  const related = e.relatedTarget;
                  if (related instanceof Node && e.currentTarget.contains(related)) return;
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
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.xls,.xlsx"
                  multiple
                  ref={fileInputRef}
                  onChange={(e) => void handleFileSelect(e)}
                  disabled={uploading}
                />
                {uploading ? (
                  <>
                    <CircularProgress size={22} sx={{ color: '#2563eb' }} />
                    <span>Reading documents…</span>
                  </>
                ) : (
                  <>
                    <CloudUploadIcon sx={{ fontSize: 32, color: '#2563eb', opacity: 0.95 }} />
                    <span>Drop files here or browse</span>
                  </>
                )}
              </label>
              <div className="petropilot-list">
                {attachments.length === 0 ? (
                  <p className="petropilot-empty">No uploads yet.</p>
                ) : (
                  attachments.map((file) => (
                    <div key={file.id} className="petropilot-att">
                      <div className="petropilot-att-meta">
                        <InsertDriveFileIcon sx={{ color: '#2563eb', opacity: 0.95 }} />
                        <div style={{ minWidth: 0 }}>
                          <p title={file.name}>{file.name}</p>
                          <small>{(file.size / 1024).toFixed(1)} KB</small>
                        </div>
                      </div>
                      <Tooltip title="Remove attachment">
                        <button
                          type="button"
                          className="petropilot-icon-btn"
                          onClick={() => removeAttachment(file.id)}
                          aria-label={`Remove ${file.name}`}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </button>
                      </Tooltip>
                    </div>
                  ))
                )}
              </div>
              <p className="petropilot-footnote">
                {typeof MAX_ATTACHMENT_CHARS === 'number'
                  ? `Token-friendly previews: prioritize the sections you care about in long binders for sharper answers.`
                  : 'Entire extracted text may be included if limits are lifted—watch context size.'}
              </p>
            </div>

            <div className="petropilot-panel">
              <h4>QA/QC package</h4>
              <p>
                Petro Pilot ships with Petrolenz-style QA/QC instructions already applied—references
                to NFPA, API, ASME, IEC, plus explicit gaps where data is missing.
              </p>
              <button
                type="button"
                className="petropilot-chip petropilot-chip--wide"
                onClick={() =>
                  handleSend('Produce a QA/QC summary based on the uploaded deliverables.')
                }
                disabled={loading}
              >
                Generate QA/QC summary
              </button>
            </div>
          </div>
        </aside>

        <main className="petropilot-main" aria-label="Petro Pilot chat">
          <div className="petropilot-chat-shell">
            <header className="petropilot-chat-head">
              <div className="petropilot-chat-head-left">
                <span className="petropilot-chat-head-live">Live session</span>
                <span className="petropilot-chat-head-title">Conversation</span>
              </div>
              <p className="petropilot-chat-head-meta">
                Document previews from the rail are blended into your next message for context-aware
                replies.
              </p>
            </header>

            <div className="petropilot-chat-feed" tabIndex={-1}>
              {messages.map((message, index) => (
                <article
                  key={`${message.timestamp}-${index}`}
                  className={`petropilot-msg petropilot-msg--${message.role === 'assistant' ? 'assistant' : 'user'}`}
                >
                  <div className="petropilot-msg-meta">
                    <span>{message.role === 'assistant' ? 'Petro Pilot' : 'You'}</span>
                    <time dateTime={message.timestamp}>
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>
                  <p className="petropilot-msg-body">{message.content}</p>
                </article>
              ))}
              {loading && (
                <div className="petropilot-thinking">
                  <CircularProgress size={20} sx={{ color: '#2563eb' }} />
                  <span>Petro Pilot is thinking…</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="petropilot-composer">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about compliance gaps, action items, standards…"
                rows={2}
                disabled={loading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                aria-label="Message to Petro Pilot"
              />
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={loading || !input.trim()}
                className="petropilot-send-btn"
                aria-label="Send message"
              >
                {loading ? (
                  <CircularProgress size={18} sx={{ color: '#fff' }} />
                ) : (
                  <SendIcon fontSize="small" />
                )}
              </button>
            </div>
            {error ? <p className="petropilot-error">{error}</p> : null}
          </div>
        </main>
      </div>
    </div>
  );
}
