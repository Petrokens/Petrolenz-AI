/**
 * Convert AI markdown-style replies into plain professional chat text.
 */
export function toPlainChatText(text) {
  let value = String(text || '').trim();
  if (!value) return value;

  value = value.replace(/\r\n/g, '\n');
  value = value.replace(/```[\s\S]*?```/g, (block) =>
    block.replace(/```[^\n]*\n?/g, '').replace(/```/g, '').trim(),
  );
  value = value.replace(/`([^`]+)`/g, '$1');
  value = value.replace(/\*\*([^*]+)\*\*/g, '$1');
  value = value.replace(/__([^_]+)__/g, '$1');
  value = value.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1');
  value = value.replace(/(?<!_)_([^_\n]+)_(?!_)/g, '$1');
  value = value.replace(/^#{1,6}\s+/gm, '');
  value = value.replace(/^[\t ]*[-*•]\s+/gm, '');
  value = value.replace(/^\d+\.\s+/gm, '');
  value = value.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  value = value.replace(/\n*\[Content truncated[^\]]*\]\s*/gi, '');
  value = value.replace(/\n{3,}/g, '\n\n');

  return value.trim();
}
