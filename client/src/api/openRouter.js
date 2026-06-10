/**
 * AI client — routes all chat/completion requests through the backend.
 * OpenAI is configured server-side via OPENAI_API_KEY and OPENAI_MODEL in server/.env.
 */

import api from '@/lib/axios';

const SERVER_MANAGED = 'server-managed';

let backendOpenAiReady = null;

async function refreshBackendAiStatus() {
  try {
    const { data } = await api.get('/health');
    backendOpenAiReady = Boolean(data?.integrations?.openai);
    return backendOpenAiReady;
  } catch {
    backendOpenAiReady = false;
    return false;
  }
}

/** Returns a sentinel when the backend has OpenAI configured (no client API key needed). */
export function getAPIKey() {
  if (backendOpenAiReady === false) return '';
  return SERVER_MANAGED;
}

export async function ensureBackendAI() {
  if (backendOpenAiReady === true) return true;
  return refreshBackendAiStatus();
}

export function detectProvider() {
  return 'openai';
}

export function getCheapModels() {
  return ['gpt-5.4', 'gpt-4o-mini'];
}

/**
 * @param {string} prompt
 * @param {string} content
 * @param {string} [_apiKey] - ignored; backend uses server/.env
 * @param {object} [options]
 */
export async function callOpenRouterAPI(prompt, content, _apiKey, options = {}) {
  const ready = await ensureBackendAI();
  if (!ready) {
    throw new Error(
      'OpenAI is not configured on the server. Set OPENAI_API_KEY in server/.env and restart the API.'
    );
  }

  try {
    const { data } = await api.post('/ai/chat', {
      prompt,
      content: content || '',
      systemPrompt: options.systemPrompt || '',
      conversationHistory: options.conversationHistory || [],
      maxTokens: options.maxTokens,
      contentLimit: options.contentLimit,
    });

    const text = String(data?.text || '').trim();
    if (!text) {
      throw new Error('AI returned an empty response.');
    }
    return text;
  } catch (error) {
    const message =
      error?.response?.data?.error ||
      error?.message ||
      'AI request failed. Check that the API server is running and OPENAI_API_KEY is set.';
    throw new Error(message);
  }
}

export async function testAPIKey() {
  const ready = await ensureBackendAI();
  if (!ready) {
    return {
      valid: false,
      message: 'OPENAI_API_KEY is not set in server/.env.',
      provider: 'openai',
    };
  }

  try {
    const { data } = await api.post('/ai/chat', {
      prompt: 'Reply with exactly: OK',
      systemPrompt: 'You are a connectivity test. Reply with exactly: OK',
      maxTokens: 32,
    });
    const ok = String(data?.text || '').trim().length > 0;
    return {
      valid: ok,
      message: ok
        ? `Server OpenAI connection OK (${data?.model || 'configured model'}).`
        : 'Server responded but returned no text.',
      provider: 'openai',
    };
  } catch (error) {
    return {
      valid: false,
      message: error?.response?.data?.error || error?.message || 'Server AI test failed.',
      provider: 'openai',
    };
  }
}
