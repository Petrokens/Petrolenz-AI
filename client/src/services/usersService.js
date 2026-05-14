import api from '@/lib/axios';

export { fetchRoles } from './rolesService';

/**
 * @returns {Promise<Array<{ id: string, user_id: string, username: string, email: string, role_id: number, role: string | null }>>}
 */
export async function fetchUsers() {
  const { data } = await api.get('/users');
  return data;
}

/**
 * @param {string} user_id
 * @param {{ username: string, email: string, role_id: number, password?: string }} body
 * Optional `password` sets a new hash and clears refresh sessions when non-empty.
 */
export async function updateUser(user_id, body) {
  const { data } = await api.put(`/users/${user_id}`, body);
  return data;
}

/**
 * @param {string} user_id
 */
export async function deleteUser(user_id) {
  const { data } = await api.delete(`/users/${user_id}`);
  return data;
}
