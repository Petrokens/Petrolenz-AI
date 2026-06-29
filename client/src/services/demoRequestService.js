import { API_BASE_URL } from '@/config';

export async function submitDemoRequest(payload) {
  const response = await fetch(`${API_BASE_URL}/demo-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Failed to submit demo request.');
  }

  return data;
}
