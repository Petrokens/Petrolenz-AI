const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const DEFAULT_HEADERS = [
  'Submitted At',
  'Name',
  'Company',
  'Designation',
  'Email',
  'Phone',
  'Country',
  'Industry',
  'Area of Interest',
  'Message',
  'Source',
];

function getWorkbookPath() {
  const configured = process.env.DEMO_EXCEL_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(__dirname, '../../', configured);
  }
  return path.resolve(__dirname, '../../data/demo-requests.xlsx');
}

function ensureWorkbook(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(filePath)) {
    return XLSX.readFile(filePath);
  }

  const worksheet = XLSX.utils.aoa_to_sheet([DEFAULT_HEADERS]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Demo Requests');
  XLSX.writeFile(workbook, filePath);
  return workbook;
}

function rowToObject(headers, row) {
  return headers.reduce((acc, header, index) => {
    acc[header] = row[index] ?? '';
    return acc;
  }, {});
}

/**
 * Append a demo request row to the configured Excel workbook.
 * @param {Record<string, string>} payload
 * @returns {{ filePath: string, rowNumber: number }}
 */
function appendDemoRequestRow(payload) {
  const filePath = getWorkbookPath();
  const workbook = ensureWorkbook(filePath);
  const sheetName = workbook.SheetNames[0] || 'Demo Requests';
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

  const headers = rows.length > 0 ? rows[0] : DEFAULT_HEADERS;
  const nextRow = [
    new Date().toISOString(),
    payload.name || '',
    payload.company || '',
    payload.designation || '',
    payload.email || '',
    payload.phone || '',
    payload.country || '',
    payload.industry || '',
    payload.interest || '',
    payload.message || '',
    payload.source || 'website',
  ];

  rows.push(nextRow);
  const updatedSheet = XLSX.utils.aoa_to_sheet(rows);
  workbook.Sheets[sheetName] = updatedSheet;
  XLSX.writeFile(workbook, filePath);

  return {
    filePath,
    rowNumber: rows.length,
    row: rowToObject(headers, nextRow),
  };
}

module.exports = {
  appendDemoRequestRow,
  getWorkbookPath,
};
