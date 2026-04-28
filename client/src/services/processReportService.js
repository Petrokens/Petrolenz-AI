import api from '../lib/axios';

export async function generateProcessReport({ documentType, mainDocument, supportDocument }) {
  const formData = new FormData();
  formData.append('documentType', documentType);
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

export async function fetchProcessReport(id) {
  const response = await api.get(`/qc/process-report/${id}`);
  return response.data?.report;
}

export async function fetchProcessHistory() {
  const response = await api.get('/qc/history');
  return response.data?.history || [];
}

export function getProcessReportDownloadUrl(id) {
  const baseUrl = api.defaults.baseURL || '';
  return `${baseUrl}/qc/process-report/${id}/download`;
}
