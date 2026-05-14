import api from '../lib/axios';
import { API_BASE_URL } from '../config';

function appendSupportDocuments(formData, supportDocument, supportDocuments) {
  const list = [];
  if (Array.isArray(supportDocuments) && supportDocuments.length) {
    supportDocuments.filter(Boolean).forEach((f) => list.push(f));
  } else if (supportDocument) {
    list.push(supportDocument);
  }
  list.forEach((f) => {
    if (f) formData.append('supportDocument', f);
  });
}

export async function generateProcessReport({
  documentType,
  mainDocument,
  supportDocument,
  supportDocuments,
  reportCategory,
  workflow,
  tbePriorMarkdown,
}) {
  const formData = new FormData();
  formData.append('documentType', documentType);
  if (reportCategory) {
    formData.append('reportCategory', reportCategory);
  }
  if (workflow) {
    formData.append('workflow', workflow);
  }
  if (tbePriorMarkdown) {
    formData.append('tbePriorMarkdown', tbePriorMarkdown);
  }
  const mainFilesSync = Array.isArray(mainDocument) ? mainDocument : mainDocument ? [mainDocument] : [];
  mainFilesSync.forEach((f) => {
    if (f) formData.append('mainDocument', f);
  });
  appendSupportDocuments(formData, supportDocument, supportDocuments);

  const response = await api.post('/qc/process-report', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data?.report;
}

export async function generateProcessReportStream(
  {
    documentType,
    mainDocument,
    supportDocument,
    supportDocuments,
    reportCategory,
    workflow,
    tbePriorMarkdown,
  },
  { onLog, onReport, onError } = {},
) {
  const formData = new FormData();
  formData.append('documentType', documentType);
  if (reportCategory) {
    formData.append('reportCategory', reportCategory);
  }
  if (workflow) {
    formData.append('workflow', workflow);
  }
  if (tbePriorMarkdown) {
    formData.append('tbePriorMarkdown', tbePriorMarkdown);
  }
  const mainFiles = Array.isArray(mainDocument) ? mainDocument : mainDocument ? [mainDocument] : [];
  mainFiles.forEach((f) => {
    if (f) formData.append('mainDocument', f);
  });
  appendSupportDocuments(formData, supportDocument, supportDocuments);

  const token = localStorage.getItem('accessToken');
  const response = await fetch(`${API_BASE_URL}/qc/process-report/stream`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok || !response.body) {
    throw new Error(`Streaming request failed (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const flushEvent = (eventBlock) => {
    const lines = eventBlock.split('\n');
    const eventLine = lines.find((line) => line.startsWith('event:')) || '';
    const dataLine = lines.find((line) => line.startsWith('data:')) || '';
    const eventType = eventLine.replace('event:', '').trim();
    const jsonText = dataLine.replace('data:', '').trim();

    if (!eventType || !jsonText) return;
    let payload;
    try {
      payload = JSON.parse(jsonText);
    } catch {
      return;
    }

    if (eventType === 'log') onLog?.(payload.line || '');
    if (eventType === 'report') onReport?.(payload.report);
    if (eventType === 'error') onError?.(payload.message || 'Failed to generate report.');
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';
    events.forEach(flushEvent);
  }
}

export async function fetchProcessReport(id) {
  const response = await api.get(`/qc/process-report/${id}`);
  return response.data?.report;
}

export async function fetchProcessHistory() {
  const response = await api.get('/qc/history');
  return response.data?.history || [];
}

export async function deleteProcessReport(id) {
  const response = await api.delete(`/qc/process-report/${id}`);
  return response.data;
}

export function getProcessReportDownloadUrl(id) {
  const baseUrl = api.defaults.baseURL || '';
  return `${baseUrl}/qc/process-report/${id}/download`;
}

/**
 * Loads the report PDF with the same auth as the app and opens the browser print dialog.
 */
export async function printProcessReportPdf(id) {
  if (!id) return;
  const response = await api.get(`/qc/process-report/${id}/download`, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const iframe = document.createElement('iframe');
  iframe.setAttribute(
    'style',
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden',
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
      reject(new Error('Failed to load PDF for printing.'));
    };
    document.body.appendChild(iframe);
  });
}
