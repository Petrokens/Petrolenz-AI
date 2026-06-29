// Paste into Extensions → Apps Script for "Petrolenz Demo Requests"
// 1. Set SHARED_SECRET to match GOOGLE_APPS_SCRIPT_SECRET in server/.env
// 2. Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone
// 3. Copy the /exec URL into GOOGLE_APPS_SCRIPT_URL

const SHEET_NAME = 'Sheet1';
const SHARED_SECRET = 'PASTE_SAME_VALUE_AS_GOOGLE_APPS_SCRIPT_SECRET';

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    const body = parseBody_(e);
    if (!body) {
      return jsonResponse_(400, { success: false, message: 'Invalid JSON body' });
    }

    if (body.secret !== SHARED_SECRET) {
      return jsonResponse_(401, { success: false, message: 'Unauthorized' });
    }

    if (!body.name || !body.company || !body.email) {
      return jsonResponse_(400, {
        success: false,
        message: 'Name, company, and email are required.',
      });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonResponse_(500, {
        success: false,
        message: `Sheet not found: ${SHEET_NAME}`,
      });
    }

    const row = [
      new Date().toISOString(),
      String(body.name || ''),
      String(body.company || ''),
      String(body.designation || ''),
      String(body.email || ''),
      String(body.phone || ''),
      String(body.country || ''),
      String(body.industry || ''),
      String(body.interest || ''),
      String(body.message || ''),
      String(body.source || 'website'),
    ];

    sheet.appendRow(row);

    return jsonResponse_(201, {
      success: true,
      message: 'Demo request saved to Google Sheet.',
      rowNumber: sheet.getLastRow(),
      stored: true,
    });
  } catch (error) {
    return jsonResponse_(500, {
      success: false,
      message: error.message || 'Server error',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (releaseError) {
      // no-op
    }
  }
}

function doGet() {
  return jsonResponse_(200, {
    success: false,
    message: 'Demo request endpoint is live. Use POST to submit data.',
  });
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return null;
  }

  try {
    return JSON.parse(e.postData.contents);
  } catch (error) {
    return null;
  }
}

function jsonResponse_(statusCode, payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
