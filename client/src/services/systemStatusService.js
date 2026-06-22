import api from '@/lib/axios';

/**
 * @returns {Promise<{
 *   status: string,
 *   timestamp: string,
 *   uptimeSeconds: number,
 *   environment: string,
 *   runtime?: { node: string, platform: string, pid: number, memoryMb: { rss: number, heapUsed: number, heapTotal: number } },
 *   integrations?: { openai: boolean },
 *   services: { api: { ok: boolean }, database: { ok: boolean, state: string, engine?: string } }
 * }>}
 */
export async function fetchSystemHealth() {
  const { data } = await api.get('/health');
  return data;
}
