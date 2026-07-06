function extractTextFromResponse(response) {
  if (!response) return '';

  if (typeof response.output_text === 'string' && response.output_text.trim()) {
    return response.output_text.trim();
  }

  if (Array.isArray(response.output)) {
    const chunks = [];
    for (const item of response.output) {
      if (!Array.isArray(item?.content)) continue;
      for (const part of item.content) {
        if (part?.type === 'output_text' && part?.text) {
          chunks.push(part.text);
        }
      }
    }
    return chunks.join('\n').trim();
  }

  return '';
}

module.exports = { extractTextFromResponse };
