const { getOpenAIClient, getOpenAIModel } = require('../config/openai');
const { getGroqClient, getGroqModel } = require('../config/groq');
const { extractTextFromResponse } = require('../utils/aiResponseText');
const { generateDummyReport, generateDummyChatResponse } = require('./dummyReportService');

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

function isProviderFailure(error) {
  if (!error) return true;
  const msg = String(error?.message || error || '').toLowerCase();
  return (
    msg.includes('insufficient') ||
    msg.includes('quota') ||
    msg.includes('billing') ||
    msg.includes('credit') ||
    msg.includes('rate limit') ||
    msg.includes('429') ||
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('invalid api key') ||
    msg.includes('model') ||
    msg.includes('timeout') ||
    msg.includes('overloaded') ||
    msg.includes('unavailable')
  );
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
 * OpenAI → Groq → demo chat text. Never throws for provider outages.
 * @returns {{ text: string, provider: 'openai'|'groq'|'demo', model: string }}
 */
async function completeChat({ input, prompt }) {
  const openaiClient = getOpenAIClient();
  const openaiModel = getOpenAIModel();

  if (openaiClient) {
    try {
      const text = await requestOpenAi(openaiClient, openaiModel, input);
      if (text) {
        return { text, provider: 'openai', model: openaiModel };
      }
    } catch (error) {
      if (!isProviderFailure(error)) {
        /* still try groq/demo */
      }
    }
  }

  const groqClient = getGroqClient();
  const groqModel = getGroqModel();
  if (groqClient) {
    try {
      const text = await requestGroq(groqClient, groqModel, input);
      if (text) {
        return { text, provider: 'groq', model: groqModel };
      }
    } catch (_error) {
      /* demo below */
    }
  }

  return {
    text: generateDummyChatResponse(prompt),
    provider: 'demo',
    model: 'petrolenz-demo',
  };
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
