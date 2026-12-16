import apiClient from './client';

/** Mengambil CSRF cookie dari Sanctum sebelum request state-changing. */
export const getCsrfCookie = () => apiClient.get('/sanctum/csrf-cookie');

/** Login user menggunakan Laravel Fortify dengan CSRF cookie. */
export const login = async (credentials) => {
  await getCsrfCookie();
  return apiClient.post('/login', credentials);
};

/** Logout sesi aktif user. */
export const logout = async () => {
  await getCsrfCookie();
  return apiClient.post('/logout');
};

/** Mengecek status autentikasi sesi saat ini. */
export const checkAuth = () => apiClient.get('/api/auth/check');

/** Mengambil profil user yang sedang login beserta role-nya. */
export const getCurrentUser = () => apiClient.get('/api/user');
