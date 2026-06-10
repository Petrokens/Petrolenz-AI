const { generateCopilotChat } = require('../services/copilotChatService');
const { getOpenAIModel } = require('../config/openai');

exports.chat = async (req, res) => {
  try {
    const { prompt, content, systemPrompt, conversationHistory, maxTokens, contentLimit } = req.body || {};

    if (!String(prompt || '').trim()) {
      return res.status(400).json({ error: 'prompt is required.' });
    }

    const text = await generateCopilotChat({
      prompt,
      content,
      systemPrompt,
      conversationHistory,
      maxTokens,
      contentLimit,
    });

    return res.json({
      text,
      model: getOpenAIModel(),
      provider: 'openai',
    });
  } catch (error) {
    const message = error?.message || 'AI chat request failed.';
    const status = /OPENAI_API_KEY is missing/i.test(message) ? 503 : 500;
    return res.status(status).json({ error: message });
  }
};
