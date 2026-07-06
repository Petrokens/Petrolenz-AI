const { generateCopilotChat } = require('../services/copilotChatService');

exports.chat = async (req, res) => {
  try {
    const { prompt, content, systemPrompt, conversationHistory, maxTokens, contentLimit } = req.body || {};

    if (!String(prompt || '').trim()) {
      return res.status(400).json({ error: 'prompt is required.' });
    }

    const result = await generateCopilotChat({
      prompt,
      content,
      systemPrompt,
      conversationHistory,
      maxTokens,
      contentLimit,
    });

    return res.json({
      text: result.text,
      model: result.model,
      provider: result.provider,
    });
  } catch (error) {
    const message = error?.message || 'AI chat request failed.';
    const status = /prompt is required/i.test(message) ? 400 : 500;
    return res.status(status).json({ error: message });
  }
};
