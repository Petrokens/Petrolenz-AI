/**
 * Append an assistant message and reveal it with a ChatGPT-style typewriter effect.
 * Preserves markdown structure for readable headings / lists after typing completes.
 * @param {(updater: any) => void} setMessages
 * @param {string} fullText
 * @param {{ onFrame?: () => void }} [options]
 */
export async function typeAssistantReply(setMessages, fullText, options = {}) {
  const cleaned = String(fullText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n*\[Content truncated[^\]]*\]\s*/gi, '')
    .trim();

  const timestamp = new Date().toISOString();

  if (!cleaned) {
    setMessages((prev) => [...prev, { role: 'assistant', content: '', timestamp }]);
    return;
  }

  setMessages((prev) => [
    ...prev,
    { role: 'assistant', content: '', timestamp, typing: true },
  ]);

  const durationMs = Math.min(4500, Math.max(700, cleaned.length * 6));
  const tickMs = 18;
  const steps = Math.max(1, Math.ceil(durationMs / tickMs));
  const chunkSize = Math.max(1, Math.ceil(cleaned.length / steps));

  let index = 0;

  await new Promise((resolve) => {
    const tick = () => {
      index = Math.min(cleaned.length, index + chunkSize);
      const slice = cleaned.slice(0, index);
      const done = index >= cleaned.length;

      setMessages((prev) => {
        const next = [...prev];
        for (let i = next.length - 1; i >= 0; i -= 1) {
          if (next[i]?.typing) {
            next[i] = done
              ? { role: 'assistant', content: cleaned, timestamp: next[i].timestamp }
              : { ...next[i], content: slice };
            break;
          }
        }
        return next;
      });

      if (typeof options.onFrame === 'function') {
        options.onFrame();
      }

      if (done) {
        resolve();
        return;
      }

      window.setTimeout(tick, tickMs);
    };

    tick();
  });
}
