import api from '@/lib/axios';

/**
 * @returns {Promise<Array<{ id: number, key: string, name: string, description?: string, createdAt?: string, updatedAt?: string }>>}
 */
export async function fetchPermissions() {
  const { data } = await api.get('/permissions');
  return data;
}

/**
 * @param {{ key: string, name: string, description?: string }} body
 */
export async function createPermission(body) {
  const { data } = await api.post('/permissions', body);
  return data;
}

/**
 * @param {number} id
 * @param {{ key?: string, name?: string, description?: string }} body
 */
export async function updatePermission(id, body) {
  const { data } = await api.put(`/permissions/${id}`, body);
  return data;
}

/**
 * @param {number} id
 */
export async function deletePermission(id) {
  const { data } = await api.delete(`/permissions/${id}`);
  return data;
}
