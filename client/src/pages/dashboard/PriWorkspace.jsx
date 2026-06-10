import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { callOpenRouterAPI, ensureBackendAI } from '@/api/openRouter';
import {
  PriBriefingPanel,
  PriCommandBar,
  PriCommandHeader,
  PriHealthRadar,
  PriIntakePanel,
  PriLookaheadStrip,
  PriModeStrip,
} from '@/components/Dashboard/PriWorkspacePanels';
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

export default function PriWorkspace() {
  const [domain, setDomain] = useState('all');
  const [mode, setMode] = useState('health');
  const [projectType, setProjectType] = useState('Oil & Gas');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: PRI_WELCOME_MESSAGE, timestamp: new Date().toISOString() },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const hasAnalysis = messages.some((m) => m.role === 'user');
  const domainLabel = PRI_RISK_DOMAINS.find((d) => d.id === domain)?.label || domain;
  const modeLabel = PRI_ANALYSIS_MODES.find((m) => m.id === mode)?.label || mode;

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
      toast.success(`${processed.length} evidence file(s) ingested`);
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

    const modeHint = buildModePrompt(mode);
    const contextPrefix = [
      `Project type: ${projectType}`,
      `Risk domain focus: ${domainLabel}`,
      modeHint,
    ]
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
      if (!ready) {
        throw new Error('OpenAI is not configured on the server. Set OPENAI_API_KEY in server/.env.');
      }

      const attachmentContext = buildAttachmentContext();
      const enrichedPrompt = attachmentContext
        ? `${contextPrefix}\n\nUser question:\n${question}`
        : `${contextPrefix}\n\n${question}`;

      const responseText = await callOpenRouterAPI(enrichedPrompt, attachmentContext, null, {
        systemPrompt: PRI_SYSTEM_PROMPT,
        conversationHistory: buildConversationHistory(),
        maxTokens: 3500,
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
      { role: 'assistant', content: PRI_WELCOME_MESSAGE, timestamp: new Date().toISOString() },
    ]);
    setAttachments([]);
    toast.success('Session reset');
  };

  return (
    <div className="mx-auto w-full max-w-[min(100%,88rem)] space-y-4 pb-10">
      <PriCommandHeader
        projectType={projectType}
        onProjectTypeChange={setProjectType}
        projectTypes={PRI_PROJECT_TYPES}
        hasBriefing={hasAnalysis}
        onReset={clearSession}
      />

      <PriHealthRadar hasAnalysis={hasAnalysis} />
      <PriLookaheadStrip hasAnalysis={hasAnalysis} />
      <PriModeStrip mode={mode} onModeChange={setMode} />

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4 xl:col-span-3">
          <PriIntakePanel
            domain={domain}
            onDomainChange={setDomain}
            attachments={attachments}
            uploading={uploading}
            dragActive={dragActive}
            onDragActive={setDragActive}
            onProcessFiles={(files) => void processFiles(files)}
            fileInputRef={fileInputRef}
            onRemoveFile={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
            onQuickScan={(prompt) => void handleSend(prompt)}
            loading={loading}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
          <PriBriefingPanel
            messages={messages}
            loading={loading}
            modeLabel={modeLabel}
            domainLabel={domainLabel}
          />
          <PriCommandBar
            input={input}
            onInputChange={setInput}
            onSubmit={() => void handleSend()}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
