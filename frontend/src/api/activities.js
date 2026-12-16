import apiClient from './client';

/** Mengambil daftar rencana kunjungan terfilter beserta statistik dan pagination. */
export const getActivities = (params = {}) =>
  apiClient.get('/api/activities', { params });

/** Membuat rencana kunjungan baru. */
export const createActivity = (data) => apiClient.post('/api/activities', data);

/** Memperbarui status atau catatan kunjungan berdasarkan UUID. */
export const updateActivityStatus = (id, data) =>
  apiClient.patch(`/api/activities/${id}`, data);

/** Menghapus rencana kunjungan secara soft delete (khusus admin). */
export const deleteActivity = (id) =>
  apiClient.delete(`/api/activities/${id}`);

/** Mengambil pilihan entitas dari master data atau fallback riwayat. */
export const getEntities = (params = {}) =>
  apiClient.get('/api/entities', { params });

/** Mengambil daftar user ber-role sales untuk dropdown penugasan admin. */
export const getSalesUsers = () => apiClient.get('/api/sales-users');
