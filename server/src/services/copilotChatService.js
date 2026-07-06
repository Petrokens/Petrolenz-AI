const { completeChat } = require('./aiOrchestrator');
const { toPlainChatText } = require('../utils/plainChatText');

const DEFAULT_MAX_OUTPUT_CHARS = 12000;

function truncateText(text, maxChars) {
  const value = String(text || '');
  if (value.length <= maxChars) return value;
  return `${value.slice(0, maxChars)}\n\n[Content truncated — ${value.length} chars total.]`;
}

function buildInput({ systemPrompt, conversationHistory, prompt, content, contentLimit }) {
  const parts = [];

  if (systemPrompt) {
    parts.push(
      `${systemPrompt}\n\nAlways reply in plain professional prose. Never use markdown, asterisks, bold, bullets, or code fences.`,
    );
  }

  if (Array.isArray(conversationHistory) && conversationHistory.length) {
    const historyLines = conversationHistory
      .slice(-8)
      .map((msg) => {
        const role = msg?.role === 'assistant' ? 'Assistant' : 'User';
        return `${role}: ${String(msg?.content || '').trim()}`;
      })
      .filter((line) => line.length > 8);
    if (historyLines.length) {
      parts.push(`Recent conversation:\n${historyLines.join('\n\n')}`);
    }
  }

  parts.push(`User request:\n${String(prompt || '').trim()}`);

  const doc = String(content || '').trim();
  if (doc) {
    parts.push(`Reference documents:\n${truncateText(doc, contentLimit)}`);
  }

  return parts.join('\n\n---\n\n');
}

/**
 * Copilot chat — OpenAI → Groq → demo response (never fails on provider outage).
 */
async function generateCopilotChat({
  prompt,
  content = '',
  systemPrompt = '',
  conversationHistory = [],
  maxTokens,
  contentLimit = 25000,
}) {
  const input = buildInput({
    systemPrompt,
    conversationHistory,
    prompt,
    content,
    contentLimit,
  });

  if (!input.trim()) {
    throw new Error('Prompt is required.');
  }

  const { text, provider, model } = await completeChat({ input, prompt });
  const maxChars = Number(maxTokens) > 0 ? Number(maxTokens) * 4 : DEFAULT_MAX_OUTPUT_CHARS;
  const trimmed = truncateText(toPlainChatText(text), maxChars);

  return { text: trimmed, provider, model };
}

module.exports = {
  generateCopilotChat,
};
