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

function allowDemoFallback(workflow, allowDemo) {
  if (allowDemo === true) return true;
  if (allowDemo === false) return false;
  if (String(process.env.ALLOW_DEMO_REPORTS || '').trim() === '1') return true;
  const w = String(workflow || '').toLowerCase().replace(/-/g, '_');
  // TBE/TQ and constructability must use a live AI engine unless explicitly allowed.
  if (
    w === 'tbe_tq' ||
    w === 'tbe' ||
    w === 'tq' ||
    w === 'tgi_tbr' ||
    w === 'constructability' ||
    w === 'cri' ||
    w === 'constructability_review'
  ) {
    return false;
  }
  return true;
}

/**
 * OpenAI → Groq → optional structured demo report.
 * @returns {{ markdown: string, provider: 'openai'|'groq'|'demo' }}
 */
async function completeReport({
  input,
  workflow,
  onProgress,
  progressLabel = 'Petrolenz Report Engine',
  reportContext = {},
  allowDemo,
}) {
  const openaiClient = getOpenAIClient();
  const openaiModel = getOpenAIModel();
  const emit = typeof onProgress === 'function' ? onProgress : () => {};
  let lastError = '';

  if (openaiClient) {
    try {
      emit(`Calling AI engine: ${progressLabel} (${openaiModel})...`);
      const markdown = await requestOpenAi(openaiClient, openaiModel, input);
      if (markdown) {
        emit(`AI engine response received (OpenAI / ${openaiModel}).`);
        return { markdown, provider: 'openai' };
      }
      lastError = `OpenAI (${openaiModel}) returned an empty response.`;
    } catch (error) {
      lastError = String(error?.message || error || 'OpenAI request failed').trim();
      emit(`OpenAI unavailable (${lastError}). Switching to alternate AI provider...`);
    }
  } else {
    emit('OPENAI_API_KEY not configured. Switching to alternate AI provider...');
    lastError = 'OPENAI_API_KEY is not configured.';
  }

  const groqClient = getGroqClient();
  const groqModel = getGroqModel();
  if (groqClient) {
    try {
      emit(`Running analysis with Groq (${groqModel})...`);
      const markdown = await requestGroq(groqClient, groqModel, input);
      if (markdown) {
        emit(`AI engine response received (Groq / ${groqModel}).`);
        return { markdown, provider: 'groq' };
      }
      lastError = `Groq (${groqModel}) returned an empty response.`;
    } catch (error) {
      lastError = String(error?.message || error || 'Groq request failed').trim();
      emit(`Groq unavailable (${lastError}).`);
    }
  } else if (!openaiClient) {
    lastError = 'Neither OPENAI_API_KEY nor GROQ_API_KEY is configured.';
  }

  if (!allowDemoFallback(workflow, allowDemo)) {
    throw new Error(
      `AI engine unavailable for this workflow. ${lastError || 'Configure OPENAI_API_KEY (or GROQ_API_KEY) in server/.env.'}`,
    );
  }

  emit('Finalizing structured demo report from uploaded package context...');
  return {
    markdown: generateDummyReport(workflow, reportContext),
    provider: 'demo',
  };
}

/**
 * Copilot chat (ECI / PCI / PRI / PetroPilot) — OpenAI first, then Groq fallback.
 * @returns {{ text: string, provider: 'openai'|'groq', model: string }}
 */
async function completeChat({ input }) {
  const openaiClient = getOpenAIClient();
  const openaiModel = getOpenAIModel();
  let lastError = '';

  if (openaiClient) {
    try {
      const text = await requestOpenAi(openaiClient, openaiModel, input);
      if (text) {
        return { text, provider: 'openai', model: openaiModel };
      }
      lastError = `OpenAI (${openaiModel}) returned an empty response.`;
    } catch (error) {
      lastError = String(error?.message || error || 'Unknown OpenAI error').trim();
    }
  } else {
    lastError = 'OPENAI_API_KEY is not configured.';
  }

  const groqClient = getGroqClient();
  const groqModel = getGroqModel();
  if (groqClient) {
    try {
      const text = await requestGroq(groqClient, groqModel, input);
      if (text) {
        return { text, provider: 'groq', model: groqModel };
      }
      lastError = `Groq (${groqModel}) returned an empty response.`;
    } catch (error) {
      lastError = String(error?.message || error || 'Unknown Groq error').trim();
      throw new Error(`AI chat unavailable (OpenAI failed, Groq failed: ${lastError})`);
    }
  }

  if (/OPENAI_API_KEY|not configured/i.test(lastError) && !groqClient) {
    throw new Error(
      'No AI provider configured. Set OPENAI_API_KEY or GROQ_API_KEY in server/.env for ECI, PCI, and PRI.',
    );
  }

  throw new Error(
    `AI chat unavailable. ${lastError || 'Configure a valid OPENAI_API_KEY or GROQ_API_KEY in server/.env.'}`,
  );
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
