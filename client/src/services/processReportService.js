import api from '../lib/axios';
import { API_BASE_URL } from '../config';

export async function generateProcessReport({
  documentType,
  mainDocument,
  supportDocument,
  reportCategory,
}) {
  const formData = new FormData();
  formData.append('documentType', documentType);
  if (reportCategory) {
    formData.append('reportCategory', reportCategory);
  }
  formData.append('mainDocument', mainDocument);
  if (supportDocument) {
    formData.append('supportDocument', supportDocument);
  }

  const response = await api.post('/qc/process-report', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data?.report;
}

export async function generateProcessReportStream(
  { documentType, mainDocument, supportDocument, reportCategory },
  { onLog, onReport, onError } = {},
) {
  const formData = new FormData();
  formData.append('documentType', documentType);
  if (reportCategory) {
    formData.append('reportCategory', reportCategory);
  }
  formData.append('mainDocument', mainDocument);
  if (supportDocument) {
    formData.append('supportDocument', supportDocument);
  }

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
