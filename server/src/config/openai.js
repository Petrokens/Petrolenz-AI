const OpenAI = require('openai');

let client = null;
const DEFAULT_OPENAI_MODEL = 'gpt-5.4';

function getOpenAIClient() {
  const apiKey = String(process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) {
    return null;
  }

  if (!client) {
    client = new OpenAI({ apiKey });
  }

  return client;
}

function getOpenAIModel() {
  return String(process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL).trim();
}

module.exports = {
  getOpenAIClient,
  getOpenAIModel,
  DEFAULT_OPENAI_MODEL,
};
