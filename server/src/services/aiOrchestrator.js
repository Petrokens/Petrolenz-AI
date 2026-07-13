const { getOpenAIClient, getOpenAIModel } = require('../config/openai');
const { getGroqClient, getGroqModel } = require('../config/groq');
const { extractTextFromResponse } = require('../utils/aiResponseText');
const { generateDummyReport } = require('./dummyReportService');

async function requestOpenAi(client, model, input) {
  const response = await client.responses.create({
    model,
    input,
    temperature: 0.2,
  });
  return extractTextFromResponse(response);
}

async function requestGroq(client, model, input) {
  const response = await client.chat.completions.create({
    model,
    messages: [{ role: 'user', content: input }],
    temperature: 0.2,
  });
  return String(response?.choices?.[0]?.message?.content || '').trim();
}

/**
 * OpenAI → Groq → structured demo report. Never throws for provider outages.
 * @returns {{ markdown: string, provider: 'openai'|'groq'|'demo' }}
 */
async function completeReport({
  input,
  workflow,
  onProgress,
  progressLabel = 'Petrolenz Report Engine',
  reportContext = {},
}) {
  const openaiClient = getOpenAIClient();
  const openaiModel = getOpenAIModel();

  if (openaiClient) {
    try {
      if (typeof onProgress === 'function') {
        onProgress(`Calling model: ${progressLabel}`);
      }
      const markdown = await requestOpenAi(openaiClient, openaiModel, input);
      if (markdown) {
        return { markdown, provider: 'openai' };
      }
    } catch (_error) {
      if (typeof onProgress === 'function') {
        onProgress('Switching to alternate AI provider...');
      }
    }
  } else if (typeof onProgress === 'function') {
    onProgress('Switching to alternate AI provider...');
  }

  const groqClient = getGroqClient();
  const groqModel = getGroqModel();
  if (groqClient) {
    try {
      if (typeof onProgress === 'function') {
        onProgress(`Running analysis with Groq (${groqModel})...`);
      }
      const markdown = await requestGroq(groqClient, groqModel, input);
      if (markdown) {
        return { markdown, provider: 'groq' };
      }
    } catch (_error) {
      if (typeof onProgress === 'function') {
        onProgress('Finalizing report from uploaded package context...');
      }
    }
  } else if (typeof onProgress === 'function') {
    onProgress('Finalizing report from uploaded package context...');
  }

  return {
    markdown: generateDummyReport(workflow, reportContext),
    provider: 'demo',
  };
}

/**
 * Copilot chat (ECI / PCI / PRI / PetroPilot) — OpenAI only (OPENAI_API_KEY).
 * Does not fall back to Groq.
 * @returns {{ text: string, provider: 'openai', model: string }}
 */
async function completeChat({ input }) {
  const openaiClient = getOpenAIClient();
  const openaiModel = getOpenAIModel();

  if (!openaiClient) {
    throw new Error(
      'OpenAI is not configured. Set OPENAI_API_KEY in server/.env for ECI, PCI, and PRI.',
    );
  }

  try {
    const text = await requestOpenAi(openaiClient, openaiModel, input);
    if (!text) {
      throw new Error(`OpenAI (${openaiModel}) returned an empty response.`);
    }
    return { text, provider: 'openai', model: openaiModel };
  } catch (error) {
    const detail = String(error?.message || error || 'Unknown OpenAI error').trim();
    if (/OPENAI_API_KEY|not configured/i.test(detail)) {
      throw error;
    }
    throw new Error(`OpenAI request failed (${openaiModel}): ${detail}`);
  }
}

function isAnyAiConfigured() {
  return Boolean(getOpenAIClient() || getGroqClient());
}

module.exports = {
  completeReport,
  completeChat,
  isAnyAiConfigured,
  requestOpenAi,
  requestGroq,
};
