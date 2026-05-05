import api from '../lib/axios';

export const getActiveSessions = async () => {
  const response = await api.get('/users/active-sessions');
  return response.data;
};

