const OpenAI = require('openai');

let client = null;
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

function getGroqApiKey() {
  return String(process.env.GROQ_API_KEY || '').trim();
}

function getGroqModel() {
  return String(process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
}

function getGroqClient() {
  const apiKey = getGroqApiKey();
  if (!apiKey) return null;

  if (!client) {
    client = new OpenAI({
      apiKey,
      baseURL: GROQ_BASE_URL,
    });
  }

  return client;
}

function isGroqConfigured() {
  return Boolean(getGroqApiKey());
}

module.exports = {
  getGroqClient,
  getGroqModel,
  getGroqApiKey,
  isGroqConfigured,
  DEFAULT_GROQ_MODEL,
  GROQ_BASE_URL,
};
