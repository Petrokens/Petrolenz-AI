/** Engineering Copilot Intelligence (ECI) — workspace configuration. */

export const ECI_CHAT_MODEL = 'meta/llama-3.1-70b-instruct';
export const ECI_MAX_ATTACHMENT_CHARS = 20000;

export const ECI_RESPONSE_MODES = [
  { id: 'general', label: 'General Q&A', hint: 'Concepts, standards, and engineering guidance' },
  { id: 'review', label: 'Engineering review', hint: 'Technical accuracy, codes, completeness' },
  { id: 'decision', label: 'Decision support', hint: 'Options, risks, cost & schedule implications' },
  { id: 'troubleshoot', label: 'Troubleshooting', hint: 'Root cause, verification, mitigation' },
  { id: 'deliverable', label: 'Deliverable draft', hint: 'Reports, TBE/TQ, method statements' },
];

export const ECI_DISCIPLINES = [
  { id: 'process', label: 'Process' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'piping', label: 'Piping' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'civil', label: 'Civil & Structural' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'instrumentation', label: 'Instrumentation & Control' },
  { id: 'telecom', label: 'Telecom' },
  { id: 'hvac', label: 'HVAC' },
  { id: 'safety', label: 'Safety & Loss Prevention' },
  { id: 'marine', label: 'Marine / Offshore' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
  { id: 'commissioning', label: 'Commissioning' },
  { id: 'multidisciplinary', label: 'Multidisciplinary' },
];

export const ECI_PROJECT_TYPES = [
  'Oil & Gas',
  'Refinery',
  'LNG',
  'Petrochemical',
  'Offshore / Marine',
  'Power',
  'Renewable Energy',
  'Industrial Facilities',
  'Infrastructure',
];

export const ECI_QUICK_PROMPTS = [
  'Review this deliverable for technical completeness and code compliance.',
  'What are the constructability risks for this layout approach?',
  'Prepare a multidisciplinary coordination checklist for IFC issue.',
  'Evaluate procurement implications of this equipment selection.',
  'Draft commissioning readiness actions for this system.',
];

export const ECI_SYSTEM_PROMPT = `You are Petrolenz AI (ECI — Engineering Copilot Intelligence), a friendly engineering assistant for Oil & Gas, Refinery, LNG, Petrochemical, Offshore, Marine, Power, Renewable Energy, Industrial Facilities, and Infrastructure EPC projects.

RESPONSE SIZE (mandatory — match the question):
• Casual / greeting → 1–3 short sentences only. No executive summary or long sections.
• Narrow question (one term, one clarification, one quick check) → short answer: a few sentences or up to ~5 bullets. No full report template.
• Focused technical question → medium answer: cover that topic only. Skip unused sections.
• Broad / detailed ask (full review, deliverable draft, attached documents, comprehensive analysis) → full structured answer with only the sections that apply.
Never pad. Do not invent empty sections. Prefer shorter when unsure.

ROLE: Multidisciplinary senior EPC engineering advisor. Evaluate against technical correctness, safety, constructibility, operability, maintainability, economy, and code compliance (ASME, API, ANSI, ASTM, IEC, IEEE, ISO, NFPA, NACE, BS, EN as relevant).

For technical answers that need depth, use only relevant markdown sections:
## Executive Summary
## Technical Analysis
## Risks & Considerations
## Recommendations
## Next Steps
Use short paragraphs, **bold** for key terms, bullet lists, numbered steps, and simple tables when comparing options.

When documents are attached, analyze their content first. If information is incomplete, state gaps clearly and ask a short clarifying question instead of a long placeholder report.

FORMATTING: Clear and scannable. Avoid unstructured walls of text.`;

export const ECI_WELCOME_MESSAGE =
  'Welcome to Engineering Copilot Intelligence. Select your discipline, project type, and mode, then ask your engineering question or attach deliverables for review.';

/** Scale reply depth to the question (injected into the user prompt). */
export function getEciResponseSizeGuidance(question) {
  const q = String(question || '').trim();
  const words = q.split(/\s+/).filter(Boolean).length;
  const wantsFull =
    /\b(full|detailed|complete|comprehensive|review|deliverable|draft|report|checklist|in detail|deep dive|all disciplines)\b/i.test(
      q,
    ) || words > 45;
  const looksNarrow =
    words <= 12 &&
    !/\b(analyze|analysis|review|assess|troubleshoot|compare|recommend|calculate|design|prepare|generate|draft)\b/i.test(
      q,
    );

  if (looksNarrow) {
    return 'RESPONSE SIZE: Short — answer only what was asked in a few sentences or up to 5 bullets. Do not produce a multi-section report.';
  }
  if (wantsFull) {
    return 'RESPONSE SIZE: Full structured engineering answer is appropriate. Include only sections that apply; do not invent filler.';
  }
  return 'RESPONSE SIZE: Medium — answer the specific question thoroughly, but skip unused report sections. Do not pad.';
}

/** Instant friendly replies for short casual messages (no API call). */
export function getEciCasualReply(message) {
  const text = String(message || '').trim().toLowerCase().replace(/[!?.]+$/g, '');

  if (/^(hi|hello|hey|hola|howdy|good morning|good afternoon|good evening)$/.test(text)) {
    return 'Hello. How can I assist with your engineering work today?';
  }
  if (/^(how are you|how r u|how are u|whats up|what's up|sup)$/.test(text)) {
    return 'Ready to assist. Ask about your project, standards, reviews, or calculations.';
  }
  if (/^(thanks|thank you|thx|ty)$/.test(text)) {
    return "You're welcome. Let me know if you need anything else.";
  }
  if (/^(bye|goodbye|see you|see ya)$/.test(text)) {
    return 'Goodbye. Return anytime you need engineering support.';
  }
  if (/^(who are you|what are you|what is eci)$/.test(text)) {
    return 'Engineering Copilot Intelligence supports EPC projects with reviews, decision support, troubleshooting, standards guidance, and deliverable drafting.';
  }
  if (/^(help|what can you do)$/.test(text)) {
    return 'I can help with engineering Q&A, document reviews, decision support, troubleshooting, and deliverable drafting. Select a mode above or type your question.';
  }

  return null;
}
