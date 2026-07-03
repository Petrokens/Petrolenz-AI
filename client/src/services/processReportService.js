import api, { setAccessToken } from '../lib/axios';
import { filterQaQcHistory } from '../utils/reportWorkspace';
import { bearerAuthHeaders, getValidAccessToken } from '../lib/authToken';
import { refreshAccessToken } from './authService';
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

function buildProcessReportFormData({
  documentType,
  mainDocument,
  supportDocument,
  supportDocuments,
  reportCategory,
  workflow,
  tbePriorMarkdown,
  constructabilityStage,
  constructabilityProjectRef,
  constructabilityDocGroup,
  constructabilityChecks,
  revisionImpactStage,
  revisionImpactProjectRef,
  revisionImpactComparisonMode,
  revisionImpactDisciplines,
}) {
  const formData = new FormData();
  formData.append('documentType', documentType);
  if (reportCategory) formData.append('reportCategory', reportCategory);
  if (workflow) formData.append('workflow', workflow);
  if (tbePriorMarkdown) formData.append('tbePriorMarkdown', tbePriorMarkdown);
  if (constructabilityStage) formData.append('constructabilityStage', constructabilityStage);
  if (constructabilityProjectRef) formData.append('constructabilityProjectRef', constructabilityProjectRef);
  if (constructabilityDocGroup) formData.append('constructabilityDocGroup', constructabilityDocGroup);
  if (constructabilityChecks) formData.append('constructabilityChecks', constructabilityChecks);
  if (revisionImpactStage) formData.append('revisionImpactStage', revisionImpactStage);
  if (revisionImpactProjectRef) formData.append('revisionImpactProjectRef', revisionImpactProjectRef);
  if (revisionImpactComparisonMode) formData.append('revisionImpactComparisonMode', revisionImpactComparisonMode);
  if (revisionImpactDisciplines) formData.append('revisionImpactDisciplines', revisionImpactDisciplines);
  const mainFiles = Array.isArray(mainDocument) ? mainDocument : mainDocument ? [mainDocument] : [];
  mainFiles.forEach((f) => {
    if (f) formData.append('mainDocument', f);
  });
  appendSupportDocuments(formData, supportDocument, supportDocuments);
  return formData;
}

async function postProcessReportStream(formData, accessToken) {
  return fetch(`${API_BASE_URL}/qc/process-report/stream`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
    headers: bearerAuthHeaders(accessToken),
  });
}

export async function generateProcessReportStream(
  params,
  { onLog, onReport, onError } = {},
) {
  const makeBody = () => buildProcessReportFormData(params);

  let accessToken = await getValidAccessToken();
  let response = await postProcessReportStream(makeBody(), accessToken);

  if (response.status === 401) {
    try {
      accessToken = await refreshAccessToken();
      setAccessToken(accessToken);
      response = await postProcessReportStream(makeBody(), accessToken);
    } catch {
      throw new Error('Session expired. Please sign in again.');
    }
  }

  if (!response.ok || !response.body) {
    let detail = '';
    try {
      detail = (await response.text()).slice(0, 200);
    } catch {
      /* ignore */
    }
    if (response.status === 401) {
      throw new Error('Session expired. Please sign in again.');
    }
    throw new Error(
      detail
        ? `Streaming request failed (${response.status}): ${detail}`
        : `Streaming request failed (${response.status})`,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let receivedReport = null;
  let pendingReportId = null;
  let streamError = null;

  const flushEvent = (eventBlock) => {
    const block = String(eventBlock || '').trim();
    if (!block) return;

    const lines = block.split('\n');
    const eventLine = lines.find((line) => line.startsWith('event:'));
    const dataLines = lines.filter((line) => line.startsWith('data:'));
    if (!eventLine || !dataLines.length) return;

    const eventType = eventLine.replace(/^event:\s*/, '').trim();
    const jsonText = dataLines.map((line) => line.replace(/^data:\s*/, '')).join('\n');

    let payload;
    try {
      payload = JSON.parse(jsonText);
    } catch {
      console.warn('SSE: could not parse event payload', eventType);
      return;
    }

    if (eventType === 'log') {
      onLog?.(payload.line || '');
      return;
    }
    if (eventType === 'error') {
      streamError = payload.message || 'Failed to generate report.';
      onError?.(streamError);
      return;
    }
    if (eventType === 'report') {
      const inline = payload.report;
      const hasFull =
        inline &&
        (inline.report_markdown || inline.report_structured);
      if (hasFull) {
        receivedReport = inline;
        onReport?.(inline);
        return;
      }
      const id = payload.reportId || inline?.id;
      if (id) pendingReportId = id;
    }
  };

  const processBuffer = () => {
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';
    events.forEach(flushEvent);
  };

  while (true) {
    const { value, done } = await reader.read();
    if (value) {
      buffer += decoder.decode(value, { stream: true });
      processBuffer();
    }
    if (done) {
      buffer += decoder.decode();
      processBuffer();
      if (buffer.trim()) flushEvent(buffer);
      break;
    }
  }

  if (pendingReportId && !receivedReport) {
    try {
      receivedReport = await fetchProcessReport(pendingReportId);
      onReport?.(receivedReport);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Report was saved but could not be loaded. Try Stored reports.';
      streamError = streamError || msg;
    }
  }

  if (streamError) {
    throw new Error(streamError);
  }
  if (!receivedReport) {
    throw new Error('Report generation completed without report data.');
  }
  return receivedReport;
}

export async function fetchProcessReport(id) {
  const response = await api.get(`/qc/process-report/${id}`);
  return response.data?.report;
}

export async function updateProcessReport(id, reportStructured) {
  const response = await api.patch(`/qc/process-report/${id}`, {
    report_structured: reportStructured,
  });
  return response.data?.report;
}

export async function fetchReportDashboardStats() {
  const response = await api.get('/qc/dashboard-stats');
  return {
    qaqcTotal: Number(response.data?.qaqcTotal) || 0,
    tbeTqTotal: Number(response.data?.tbeTqTotal) || 0,
    crossDocTotal: Number(response.data?.crossDocTotal) || 0,
  };
}

export async function fetchTbeReportHistory() {
  const response = await api.get('/qc/tbe-reports');
  return response.data?.history || [];
}

export async function fetchCrossDocReportHistory() {
  const response = await api.get('/qc/cross-doc-reports');
  return response.data?.history || [];
}

export async function fetchConstructabilityReportHistory() {
  const response = await api.get('/qc/constructability-reports');
  return response.data?.history || [];
}

export async function fetchRevisionImpactReportHistory() {
  const response = await api.get('/qc/revision-impact-reports');
  return response.data?.history || [];
}

/** Aggregated Cross-Document Intelligence dashboard from latest (or selected) stored report. */
export async function fetchCrossDocDashboard(reportId) {
  const params = reportId ? { reportId } : undefined;
  const response = await api.get('/qc/cross-doc-dashboard', { params });
  return response.data;
}

/**
 * @param {{ page?: number, limit?: number, department?: string }} [options]
 * @returns {Promise<{ history: object[], pagination: object, stats: object, departments: string[] }>}
 */
export async function fetchProcessHistory(options = {}) {
  const params = { scope: 'qaqc' };
  if (options.page != null) params.page = options.page;
  if (options.limit != null) params.limit = options.limit;
  if (options.department && options.department !== 'all') {
    params.department = options.department;
  }

  const response = await api.get('/qc/history', { params });
  const history = filterQaQcHistory(response.data?.history || []);

  if (options.page != null || options.limit != null) {
    return {
      history,
      pagination: response.data?.pagination || {
        page: 1,
        limit: history.length,
        total: history.length,
        totalPages: 1,
      },
      stats: response.data?.stats || { total: 0, departmentsCovered: 0, reviewedToday: 0 },
      departments: response.data?.departments || [],
    };
  }

  return history;
}

export async function deleteProcessReport(id) {
  const response = await api.delete(`/qc/process-report/${id}`);
  return response.data;
}

export function getProcessReportDownloadUrl(id) {
  const baseUrl = api.defaults.baseURL || '';
  return `${baseUrl}/qc/process-report/${id}/download`;
}

/** Fetches the generated report PDF (same file as print/download). */
export async function fetchProcessReportPdfBlob(id) {
  if (!id) throw new Error('Report id is required.');
  const response = await api.get(`/qc/process-report/${id}/download`, {
    responseType: 'blob',
  });
  return response.data;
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
