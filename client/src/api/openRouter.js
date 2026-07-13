/**
 * AI client — routes ECI / PCI / PRI chat through the backend OpenAI path.
 * Uses server OPENAI_API_KEY and OPENAI_MODEL (not Groq).
 */

import api from '@/lib/axios';

const SERVER_MANAGED = 'server-managed';
/** OpenAI chat can take well over the default axios 20s timeout. */
const AI_CHAT_TIMEOUT_MS = 180000;

let backendOpenAiReady = null;

async function refreshBackendAiStatus() {
  try {
    const { data } = await api.get('/health');
    backendOpenAiReady = Boolean(data?.integrations?.openai);
    return backendOpenAiReady;
  } catch {
    backendOpenAiReady = true;
    return true;
  }
}

/** Returns a sentinel when the backend has OpenAI configured (no client API key needed). */
export function getAPIKey() {
  if (backendOpenAiReady === false) return '';
  return SERVER_MANAGED;
}

export async function ensureBackendAI() {
  if (backendOpenAiReady !== true) {
    await refreshBackendAiStatus();
  }
  return true;
}

export function detectProvider() {
  return 'openai';
}

export function getCheapModels() {
  return ['gpt-5.4', 'gpt-4o-mini'];
}

function aiRequestErrorMessage(error) {
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(error?.message || ''))) {
    return 'AI request timed out. Please try again — large prompts can take longer.';
  }
  return (
    error?.response?.data?.error ||
    error?.message ||
    'AI request failed. Check that the API server is running.'
  );
}

/**
 * @param {string} prompt
 * @param {string} content
 * @param {string} [_apiKey] - ignored; backend uses server/.env
 * @param {object} [options]
 */
export async function callOpenRouterAPI(prompt, content, _apiKey, options = {}) {
  await ensureBackendAI();

  try {
    const { data } = await api.post(
      '/ai/chat',
      {
        prompt,
        content: content || '',
        systemPrompt: options.systemPrompt || '',
        conversationHistory: options.conversationHistory || [],
        maxTokens: options.maxTokens,
        contentLimit: options.contentLimit,
      },
      { timeout: options.timeout ?? AI_CHAT_TIMEOUT_MS },
    );

    const text = String(data?.text || '').trim();
    if (!text) {
      throw new Error('AI returned an empty response.');
    }
    return text;
  } catch (error) {
    throw new Error(aiRequestErrorMessage(error));
  }
}

export async function testAPIKey() {
  await ensureBackendAI();

  try {
    const { data } = await api.post(
      '/ai/chat',
      {
        prompt: 'Reply with exactly: OK',
        systemPrompt: 'You are a connectivity test. Reply with exactly: OK',
        maxTokens: 32,
      },
      { timeout: AI_CHAT_TIMEOUT_MS },
    );
    const ok = String(data?.text || '').trim().length > 0;
    const provider = data?.provider || 'server';
    return {
      valid: ok,
      message: ok
        ? `Server AI connection OK (${provider} / ${data?.model || 'configured model'}).`
        : 'Server responded but returned no text.',
      provider,
    };
  } catch (error) {
    return {
      valid: false,
      message: aiRequestErrorMessage(error),
      provider: 'server',
    };
  }
}
