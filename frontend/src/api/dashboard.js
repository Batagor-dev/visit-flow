import apiClient from './client';

/** Mengambil ringkasan data dashboard user yang login. */
export const getDashboard = () => apiClient.get('/api/dashboard');
