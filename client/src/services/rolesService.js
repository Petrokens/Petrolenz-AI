import api from '@/lib/axios';

/**
 * @returns {Promise<Array<{ id: number, name: string, permission_ids?: number[], createdAt?: string, updatedAt?: string }>>}
 */
export async function fetchRoles() {
  const { data } = await api.get('/roles');
  return data;
}

/**
 * @param {{ name: string }} body
 * @returns {Promise<{ id: number, name: string }>}
 */
export async function createRole(body) {
  const { data } = await api.post('/roles', body);
  return data;
}

/**
 * @param {number} id
 * @param {{ name?: string, permission_ids?: number[] }} body
 */
export async function updateRole(id, body) {
  const { data } = await api.put(`/roles/${id}`, body);
  return data;
}

/**
 * @param {number} id
 */
export async function deleteRole(id) {
  const { data } = await api.delete(`/roles/${id}`);
  return data;
}
