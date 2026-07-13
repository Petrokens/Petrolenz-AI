const { completeChat } = require('./aiOrchestrator');

function truncateText(text, maxChars) {
  const value = String(text || '');
  const limit = Number(maxChars);
  if (!Number.isFinite(limit) || limit <= 0 || value.length <= limit) return value;
  return value.slice(0, limit);
}

function buildInput({ systemPrompt, conversationHistory, prompt, content, contentLimit }) {
  const parts = [];

  if (systemPrompt) {
    parts.push(String(systemPrompt).trim());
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
 * Copilot chat for ECI / PCI / PRI — OpenAI only (OPENAI_API_KEY / OPENAI_MODEL).
 * Preserves markdown structure for readable UI rendering.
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

  const { text, provider, model } = await completeChat({ input });
  const maxChars = Number(maxTokens) > 0 ? Number(maxTokens) * 4 : 0;
  const plain = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n*\[Content truncated[^\]]*\]\s*/gi, '')
    .trim();
  const trimmed = maxChars > 0 ? truncateText(plain, maxChars) : plain;

  return { text: trimmed, provider, model };
}

module.exports = {
  generateCopilotChat,
};
