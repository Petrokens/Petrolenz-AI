const APPS_SCRIPT_URL = process.env.GOOGLE_APPS_SCRIPT_URL?.trim() || '';
const APPS_SCRIPT_SECRET = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || '';

function isConfigured() {
  return Boolean(APPS_SCRIPT_URL && APPS_SCRIPT_SECRET);
}

function parseAppsScriptResponse(raw, status) {
  if (!raw?.trim()) {
    throw new Error(`Google Apps Script returned an empty response (${status}).`);
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Google Apps Script returned invalid JSON.');
  }
}

/**
 * Append a demo request row via Google Apps Script web app.
 * @param {Record<string, string>} payload
 * @returns {Promise<{ rowNumber: number, destination: string }>}
 */
async function appendDemoRequestRow(payload) {
  if (!isConfigured()) {
    throw new Error('Google Apps Script is not configured.');
  }

  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: APPS_SCRIPT_SECRET,
      name: payload.name || '',
      company: payload.company || '',
      designation: payload.designation || '',
      email: payload.email || '',
      phone: payload.phone || '',
      country: payload.country || '',
      industry: payload.industry || '',
      interest: payload.interest || '',
      message: payload.message || '',
      source: payload.source || 'website',
    }),
    redirect: 'follow',
  });

  const raw = await response.text();
  const data = parseAppsScriptResponse(raw, response.status);

  if (data.message === 'Unauthorized' || data.message === 'Demo request endpoint is live') {
    throw new Error(
      data.message === 'Unauthorized'
        ? 'Google Apps Script rejected the shared secret. Update SHARED_SECRET in Code.gs and redeploy.'
        : 'Google Apps Script received a GET instead of POST. Redeploy the web app and try again.',
    );
  }

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || `Google Apps Script request failed (${response.status}).`);
  }

  const rowNumber = Number(data.rowNumber);
  if (!Number.isFinite(rowNumber) || rowNumber < 2) {
    throw new Error(
      'Google Apps Script did not confirm a stored row. Check SHEET_NAME and redeploy the web app.',
    );
  }

  return {
    rowNumber,
    destination: 'google-sheets',
  };
}

module.exports = {
  appendDemoRequestRow,
  isConfigured,
};
