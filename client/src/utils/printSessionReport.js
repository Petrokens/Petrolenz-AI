/** Open a print-friendly transcript for ECI / PCI / PRI stored sessions.
 * Prints each user request paired with its assistant response.
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatWhen(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return String(iso);
  }
}

const TABLE_LINE = /^\s*\|.+\|\s*$/;

function splitTableCells(line) {
  return String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isDividerRow(line) {
  const t = String(line || '').trim();
  if (!t) return false;
  // Standard or malformed divider rows: |---|---|, |---:---:---:|
  if (/^\|?[\s\-:|]+\|?$/.test(t) && /-{3,}/.test(t)) return true;
  const cells = splitTableCells(t);
  return (
    cells.length > 0 &&
    cells.every((c) => !c || /^:?-{2,}:?$/.test(c) || /^[\s\-:]+$/.test(c))
  );
}

function isTableLine(line) {
  const t = String(line || '').trim();
  if (!t.includes('|')) return false;
  if (isDividerRow(t)) return true;
  if (TABLE_LINE.test(t)) return true;
  return t.split('|').length >= 3;
}

function colClassForHeader(header, index) {
  const h = String(header || '').toLowerCase();
  if (/^(item|no\.?|#|id|s\.?\s*no)$/i.test(h) || (index === 0 && h.length <= 6)) return 'col-item';
  if (/status|remark|comment|note/i.test(h)) return 'col-status';
  if (/interface|discipline/i.test(h)) return 'col-iface';
  if (/checkpoint|check\s*point|description|deliverable/i.test(h)) return 'col-check';
  return 'col-default';
}

function renderMarkdownTable(tableLines) {
  if (!tableLines.length) return '';
  const rows = tableLines
    .map((line) => splitTableCells(line))
    .filter((cells) => cells.some((c) => c && !isDividerRow(`|${c}|`)));

  if (!rows.length) return '';

  const headers = rows[0];
  const bodyRows = rows.slice(1);
  const colCount = Math.max(headers.length, ...bodyRows.map((r) => r.length), 1);

  const pad = (cells) => {
    const next = [...cells];
    while (next.length < colCount) next.push('');
    return next.slice(0, colCount);
  };

  const classes = pad(headers).map((h, idx) => colClassForHeader(h, idx));

  // If only one row, treat as a data row under generic headers when it looks like an item id
  let head = headers;
  let body = bodyRows;
  if (bodyRows.length === 0 && /^(?:\d+\.)+\d+$|^[A-Z]?\d+(\.\d+)*/.test(String(headers[0] || '').trim())) {
    head = Array.from({ length: colCount }, (_, i) => ['Item', 'Checkpoint', 'Interface Discipline', 'Status/Remarks'][i] || `Col ${i + 1}`);
    body = [headers];
  }

  const headHtml = pad(head)
    .map((cell, idx) => `<th class="${classes[idx] || 'col-default'}">${inlineFormat(cell)}</th>`)
    .join('');
  const bodyHtml = body
    .map(
      (row) =>
        `<tr>${pad(row)
          .map((cell, idx) => `<td class="${classes[idx] || 'col-default'}">${inlineFormat(cell)}</td>`)
          .join('')}</tr>`
    )
    .join('');

  return `<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
}

/** Collect a full markdown table, allowing blank lines between rows. */
function collectTableLines(lines, startIndex) {
  const tableLines = [];
  let i = startIndex;

  while (i < lines.length) {
    const peek = lines[i].trim();

    if (!peek) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j += 1;
      if (j < lines.length && isTableLine(lines[j].trim()) && !/^(#{1,4})\s+/.test(lines[j].trim())) {
        i = j;
        continue;
      }
      break;
    }

    if (/^(#{1,4})\s+/.test(peek)) break;
    if (!isTableLine(peek)) break;

    if (!isDividerRow(peek)) tableLines.push(peek);
    i += 1;
  }

  return { tableLines, nextIndex: i };
}

/** Merge consecutive same-width tables (rows split by blank lines into separate tables). */
function mergeAdjacentTables(htmlParts) {
  const merged = [];
  for (const part of htmlParts) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      typeof prev === 'string' &&
      typeof part === 'string' &&
      prev.includes('class="table-wrap"') &&
      part.includes('class="table-wrap"')
    ) {
      const prevCols = (prev.match(/<th\b/g) || []).length;
      const nextCols = (part.match(/<th\b/g) || []).length;
      const nextBody = part.match(/<tbody>([\s\S]*?)<\/tbody>/i);
      if (prevCols > 0 && prevCols === nextCols && nextBody) {
        // Append next table body rows into previous table; drop duplicate header
        merged[merged.length - 1] = prev.replace(
          /<\/tbody>\s*<\/table>\s*<\/div>\s*$/i,
          `${nextBody[1]}</tbody></table></div>`
        );
        continue;
      }
    }
    merged.push(part);
  }
  return merged;
}

/** Light markdown → HTML for print (headings, lists, tables, bold, paragraphs). */
function formatContentHtml(raw) {
  const text = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n*\[Content truncated[^\]]*\]\s*/gi, '')
    .trim();
  if (!text) return '<p class="empty">—</p>';

  const lines = text.split('\n');
  const parts = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const level = Math.min(3, heading[1].length);
      parts.push(`<h${level + 2}>${inlineFormat(heading[2])}</h${level + 2}>`);
      i += 1;
      continue;
    }

    if (isTableLine(trimmed)) {
      const { tableLines, nextIndex } = collectTableLines(lines, i);
      parts.push(renderMarkdownTable(tableLines));
      i = nextIndex;
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${inlineFormat(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      parts.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(`<li>${inlineFormat(lines[i].trim().replace(/^[-*•]\s+/, ''))}</li>`);
        i += 1;
      }
      parts.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    parts.push(`<p>${inlineFormat(trimmed)}</p>`);
    i += 1;
  }

  return mergeAdjacentTables(parts.filter(Boolean)).join('') || `<pre class="content">${escapeHtml(text)}</pre>`;
}

function inlineFormat(text) {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/**
 * Build request/response exchange pairs from session messages.
 * Skips standalone welcome messages that have no following user request.
 */
function buildExchanges(messages) {
  const list = Array.isArray(messages) ? messages : [];
  const exchanges = [];
  let i = 0;

  while (i < list.length) {
    const msg = list[i];
    if (!msg) {
      i += 1;
      continue;
    }

    if (msg.role === 'user') {
      const request = msg;
      const responses = [];
      i += 1;
      while (i < list.length && list[i]?.role === 'assistant') {
        responses.push(list[i]);
        i += 1;
      }
      exchanges.push({ request, responses });
      continue;
    }

    // Leading assistant welcome / orphan assistant — keep only if no exchanges yet
    // and there is later user content; otherwise include as note when alone.
    if (msg.role === 'assistant') {
      const hasLaterUser = list.slice(i + 1).some((m) => m.role === 'user');
      if (!hasLaterUser && exchanges.length === 0) {
        exchanges.push({ request: null, responses: [msg] });
      }
      i += 1;
      continue;
    }

    i += 1;
  }

  return exchanges;
}

/**
 * @param {object} options
 * @param {object} options.session - Stored session with messages[]
 * @param {string} options.productLabel - e.g. "ECI Engineering"
 * @param {string} [options.assistantLabel]
 * @param {string} [options.requestLabel]
 * @param {string} [options.responseLabel]
 * @param {Array<{label: string, value: string}>} [options.meta]
 * @returns {Promise<void>}
 */
export function printSessionReport({
  session,
  productLabel,
  assistantLabel = 'Response',
  requestLabel = 'Request',
  responseLabel = 'Response',
  meta = [],
}) {
  if (!session) {
    return Promise.reject(new Error('No session to print'));
  }

  const title = session.title || `${productLabel} session`;
  const messages = Array.isArray(session.messages) ? session.messages : [];
  const exchanges = buildExchanges(messages);
  const requestCount = exchanges.filter((e) => e.request).length;
  const responseCount = exchanges.reduce((n, e) => n + (e.responses?.length || 0), 0);

  const metaRows = [
    { label: 'Product', value: productLabel },
    ...meta,
    { label: 'Created', value: formatWhen(session.createdAt) },
    { label: 'Updated', value: formatWhen(session.updatedAt) },
    { label: 'Requests', value: String(requestCount) },
    { label: 'Responses', value: String(responseCount) },
  ]
    .filter((row) => row.value)
    .map(
      (row) =>
        `<tr><th>${escapeHtml(row.label)}</th><td>${escapeHtml(row.value)}</td></tr>`
    )
    .join('');

  const body =
    exchanges.length === 0
      ? '<p class="empty">No request / response pairs in this session.</p>'
      : exchanges
          .map((exchange, index) => {
            const num = index + 1;
            const requestBlock = exchange.request
              ? `
                <section class="block request">
                  <header>
                    <span class="role">${escapeHtml(requestLabel)} ${num}</span>
                    <time>${escapeHtml(formatWhen(exchange.request.timestamp))}</time>
                  </header>
                  <div class="body">${formatContentHtml(exchange.request.content)}</div>
                </section>`
              : '';

            const responseBlocks = (exchange.responses || [])
              .map(
                (resp, rIndex) => `
                <section class="block response">
                  <header>
                    <span class="role">${escapeHtml(responseLabel)}${
                      exchange.responses.length > 1 ? ` ${rIndex + 1}` : ''
                    }</span>
                    <time>${escapeHtml(formatWhen(resp.timestamp))}</time>
                  </header>
                  <div class="body">${formatContentHtml(resp.content)}</div>
                </section>`
              )
              .join('');

            return `
              <article class="exchange">
                <h2 class="exchange-title">Exchange ${num}</h2>
                ${requestBlock}
                ${responseBlocks || `<p class="empty">No ${escapeHtml(responseLabel.toLowerCase())} recorded.</p>`}
              </article>`;
          })
          .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — Petrolenz</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: "Segoe UI", system-ui, sans-serif;
      color: #0c2340;
      line-height: 1.5;
      background: #fff;
    }
    .brand {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #1a47b8;
      margin: 0 0 4px;
    }
    h1 {
      margin: 0 0 16px;
      font-size: 20px;
      font-weight: 700;
    }
    .meta {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      font-size: 12px;
    }
    .meta th {
      text-align: left;
      width: 120px;
      padding: 4px 8px 4px 0;
      color: #5a6b7d;
      font-weight: 600;
      vertical-align: top;
    }
    .meta td { padding: 4px 0; }
    .exchange {
      margin-bottom: 14px;
    }
    .exchange-title {
      margin: 0 0 6px;
      font-size: 12px;
      font-weight: 700;
      color: #1a47b8;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .block {
      border: 1px solid #e5eaf2;
      border-radius: 6px;
      padding: 8px 12px;
      margin: 0 0 6px;
    }
    .block.request {
      border-left: 3px solid #64748b;
      background: #f8fafc;
      margin-bottom: 4px;
    }
    .block.response {
      border-left: 3px solid #1a47b8;
      background: #fff;
      margin-top: 0;
    }
    .block header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 4px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #5a6b7d;
    }
    .block .role { font-weight: 700; color: #0c2340; }
    .body { margin: 0; }
    .body p { margin: 0 0 6px; font-size: 13px; }
    .body p:last-child { margin-bottom: 0; }
    .body h3, .body h4, .body h5, .body h6 {
      margin: 6px 0 4px;
      font-size: 13px;
      font-weight: 700;
    }
    .body ul, .body ol {
      margin: 0 0 6px;
      padding-left: 1.2rem;
      font-size: 13px;
    }
    .body li { margin-bottom: 2px; }
    .body strong { font-weight: 700; }
    .table-wrap {
      width: 100%;
      margin: 8px 0 10px;
      overflow: visible;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      border-spacing: 0;
      font-size: 10.5px;
      table-layout: fixed;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 5px 6px;
      text-align: left;
      vertical-align: top;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    th {
      background: #e8eef7;
      font-weight: 700;
      color: #0c2340;
      white-space: nowrap;
    }
    td.col-item, th.col-item {
      width: 9%;
      white-space: nowrap;
    }
    td.col-check, th.col-check {
      width: 38%;
    }
    td.col-iface, th.col-iface {
      width: 22%;
    }
    td.col-status, th.col-status {
      width: 20%;
      white-space: normal;
    }
    th.col-status {
      white-space: normal;
    }
    tbody tr:nth-child(even) td {
      background: #f8fafc;
    }
    tr {
      page-break-inside: avoid;
    }
    .content {
      margin: 0;
      white-space: pre-wrap;
      word-wrap: break-word;
      font-family: inherit;
      font-size: 13px;
    }
    .empty { color: #5a6b7d; font-size: 13px; margin: 0; }
    .footer {
      margin-top: 16px;
      padding-top: 10px;
      border-top: 1px solid #e5eaf2;
      font-size: 10px;
      color: #7a8794;
    }
    @media print {
      body { padding: 10px; }
      /* Allow content to flow across pages — avoid large blank gaps after Request */
      .exchange, .block, .block.request, .block.response {
        break-inside: auto;
        page-break-inside: auto;
      }
      .block.request {
        break-after: avoid-page;
        page-break-after: avoid;
      }
      .block.response {
        break-before: avoid-page;
        page-break-before: avoid;
      }
    }
  </style>
</head>
<body>
  <p class="brand">Petrolenz AI</p>
  <h1>${escapeHtml(title)}</h1>
  <table class="meta">${metaRows}</table>
  ${body}
  <p class="footer">Printed ${escapeHtml(formatWhen(new Date().toISOString()))} · Session ${escapeHtml(session.id || '')} · ${escapeHtml(assistantLabel)}</p>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const iframe = document.createElement('iframe');
  iframe.setAttribute(
    'style',
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  );
  iframe.src = url;

  const cleanup = () => {
    try {
      iframe.remove();
    } catch {
      /* ignore */
    }
    URL.revokeObjectURL(url);
  };

  return new Promise((resolve, reject) => {
    iframe.onload = () => {
      window.setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (err) {
          cleanup();
          reject(err);
          return;
        }
        window.setTimeout(cleanup, 2000);
        resolve();
      }, 150);
    };
    iframe.onerror = () => {
      cleanup();
      reject(new Error('Failed to load print preview.'));
    };
    document.body.appendChild(iframe);
  });
}
