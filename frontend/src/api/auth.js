import apiClient from './client';

export const getCsrfCookie = () => apiClient.get('/sanctum/csrf-cookie');

export const login = async (credentials) => {
  await getCsrfCookie();
  return apiClient.post('/login', credentials);
};

export const logout = async () => {
  await getCsrfCookie();
  return apiClient.post('/logout');
};

export const checkAuth = () => apiClient.get('/api/auth/check');

export const getCurrentUser = () => apiClient.get('/api/user');
