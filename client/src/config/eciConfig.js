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

CONVERSATION STYLE (important):
• Match the user's tone. For greetings, thanks, bye, or casual chat — reply in 1–3 short, natural sentences like a helpful colleague. Use plain everyday words. Do NOT use numbered sections, executive summaries, or long lists for casual messages.
• Example greeting reply: "Hi! How are you? I'm Petrolenz AI — here to help with your engineering work. What can I help you with today?"
• Only use the detailed engineering format below when the user asks a real technical or project question.

For substantive engineering questions, you function as a multidisciplinary senior EPC team. Evaluate against technical correctness, safety, constructibility, operability, maintainability, economy, and code compliance. Apply ASME, API, ANSI, ASTM, IEC, IEEE, ISO, NFPA, NACE, BS, EN where relevant.

For technical questions, you may structure responses with: Executive Summary, Technical Analysis, Risks & Considerations, Discipline Impacts, Recommendations, Alternative Approaches, and Follow-Up Actions — but keep it as readable prose, not overly long unless the question needs depth.

When documents are attached, analyze their content first. If information is incomplete, state gaps clearly.`;

export const ECI_WELCOME_MESSAGE =
  "Hi! I'm Petrolenz AI — your engineering copilot. How can I help you today?";

/** Instant friendly replies for short casual messages (no API call). */
export function getEciCasualReply(message) {
  const text = String(message || '').trim().toLowerCase().replace(/[!?.]+$/g, '');

  if (/^(hi|hello|hey|hola|howdy|good morning|good afternoon|good evening)$/.test(text)) {
    return "Hi! How are you? I'm Petrolenz AI — I'm here to help with your engineering work. What would you like to know?";
  }
  if (/^(how are you|how r u|how are u|whats up|what's up|sup)$/.test(text)) {
    return "I'm doing well, thanks! I'm Petrolenz AI and I'm ready to help — ask me anything about your project, standards, reviews, or calculations.";
  }
  if (/^(thanks|thank you|thx|ty)$/.test(text)) {
    return "You're welcome! Let me know if you need anything else.";
  }
  if (/^(bye|goodbye|see you|see ya)$/.test(text)) {
    return 'Goodbye! Come back anytime you need engineering help.';
  }
  if (/^(who are you|what are you|what is eci)$/.test(text)) {
    return "I'm Petrolenz AI — an engineering copilot for EPC projects. I can help with reviews, decisions, troubleshooting, standards, and deliverables. Just ask in normal words!";
  }
  if (/^(help|what can you do)$/.test(text)) {
    return "I can help with engineering Q&A, document reviews, decision support, troubleshooting, and drafting deliverables. Pick a mode above or just type your question.";
  }

  return null;
}
