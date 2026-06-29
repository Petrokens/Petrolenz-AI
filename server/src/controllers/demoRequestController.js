const { appendDemoRequestRow: appendToExcel } = require('../services/demoRequestExcelService');
const {
  appendDemoRequestRow: appendToGoogleSheets,
  isConfigured: isGoogleAppsScriptConfigured,
} = require('../services/demoRequestGoogleAppsScriptService');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXCEL_FALLBACK_ENABLED = process.env.DEMO_EXCEL_FALLBACK === 'true';

function normalizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function saveDemoRequest(payload) {
  if (isGoogleAppsScriptConfigured()) {
    try {
      return await appendToGoogleSheets(payload);
    } catch (error) {
      console.error('[demo-request] Google Apps Script failed:', error.message);

      if (!EXCEL_FALLBACK_ENABLED) {
        throw error;
      }

      console.warn('[demo-request] Falling back to local Excel because DEMO_EXCEL_FALLBACK=true');
    }
  }

  return {
    ...appendToExcel(payload),
    destination: 'excel',
  };
}

async function submitDemoRequest(req, res) {
  try {
    const name = normalizeText(req.body?.name, 120);
    const company = normalizeText(req.body?.company, 160);
    const email = normalizeText(req.body?.email, 160).toLowerCase();
    const designation = normalizeText(req.body?.designation, 120);
    const phone = normalizeText(req.body?.phone, 40);
    const country = normalizeText(req.body?.country, 80);
    const industry = normalizeText(req.body?.industry, 120);
    const interest = normalizeText(req.body?.interest, 120);
    const message = normalizeText(req.body?.message, 2000);
    const source = normalizeText(req.body?.source, 80) || 'website';

    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!company) {
      return res.status(400).json({ success: false, message: 'Company is required.' });
    }
    if (!email || !EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ success: false, message: 'A valid email address is required.' });
    }

    const result = await saveDemoRequest({
      name,
      company,
      designation,
      email,
      phone,
      country,
      industry,
      interest,
      message,
      source,
    });

    return res.status(201).json({
      success: true,
      message:
        result.destination === 'google-sheets'
          ? 'Demo request saved to Google Sheet.'
          : 'Demo request saved successfully.',
      rowNumber: result.rowNumber,
      destination: result.destination,
    });
  } catch (error) {
    console.error('[demo-request] Failed to save demo request:', error);
    return res.status(502).json({
      success: false,
      message:
        error.message ||
        'Unable to save demo request to Google Sheet. Please try again later.',
    });
  }
}

module.exports = {
  submitDemoRequest,
};
