const { getOpenAIClient, getOpenAIModel } = require('../config/openai');
const { extractTextFromResponse } = require('./openaiService');

const DEFAULT_MAX_OUTPUT_CHARS = 12000;
const FALLBACK_MODEL = 'gpt-4o-mini';

function truncateText(text, maxChars) {
  const value = String(text || '');
  if (value.length <= maxChars) return value;
  return `${value.slice(0, maxChars)}\n\n[Content truncated — ${value.length} chars total.]`;
}

function buildInput({ systemPrompt, conversationHistory, prompt, content, contentLimit }) {
  const parts = [];

  if (systemPrompt) {
    parts.push(`System instructions:\n${systemPrompt}`);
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

async function requestChat(client, model, input) {
  return client.responses.create({
    model,
    input,
    temperature: 0.2,
  });
}

/**
 * Copilot chat via server-managed OpenAI (OPENAI_API_KEY in server/.env).
 */
async function generateCopilotChat({
  prompt,
  content = '',
  systemPrompt = '',
  conversationHistory = [],
  maxTokens,
  contentLimit = 25000,
}) {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error('OPENAI_API_KEY is missing. Set it in server/.env');
  }

  const primaryModel = getOpenAIModel();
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

  let response;
  try {
    response = await requestChat(client, primaryModel, input);
  } catch (primaryError) {
    if (primaryModel === FALLBACK_MODEL) {
      throw primaryError;
    }
    response = await requestChat(client, FALLBACK_MODEL, input);
  }

  const text = extractTextFromResponse(response);
  if (!text) {
    throw new Error('AI returned an empty response.');
  }

  const maxChars = Number(maxTokens) > 0 ? Number(maxTokens) * 4 : DEFAULT_MAX_OUTPUT_CHARS;
  return truncateText(text, maxChars);
}

module.exports = {
  generateCopilotChat,
};
