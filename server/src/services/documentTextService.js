const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const textract = require('textract');

function extractWithTextract(fileName, buffer) {
  return new Promise((resolve) => {
    textract.fromBufferWithName(fileName, buffer, (error, text) => {
      if (error) {
        return resolve('');
      }
      return resolve(String(text || '').trim());
    });
  });
}

async function extractPdfText(buffer) {
  // Some PDFs emit noisy TrueType warnings (e.g. "TT: undefined function: 32").
  // Silence only that known warning pattern during parsing.
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const message = args.map((arg) => String(arg)).join(' ');
    if (message.includes('TT: undefined function')) return;
    originalWarn(...args);
  };

  try {
    const parsed = await pdfParse(buffer);
    return String(parsed?.text || '').trim();
  } finally {
    console.warn = originalWarn;
  }
}

async function extractTextFromFile(file) {
  if (!file?.buffer) return '';

  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (mime.includes('pdf') || ext === '.pdf') {
    const pdfText = await extractPdfText(file.buffer);
    if (pdfText) return pdfText;

    const fallbackText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
    return fallbackText;
  }

  if (
    mime.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document') ||
    ext === '.docx'
  ) {
    const docx = await mammoth.extractRawText({ buffer: file.buffer });
    const docxText = String(docx?.value || '').trim();
    if (docxText) return docxText;

    const fallbackText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
    return fallbackText;
  }

  const textractText = await extractWithTextract(file.originalname || `file${ext}`, file.buffer);
  return textractText;
}

module.exports = { extractTextFromFile };
