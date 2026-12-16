import axios from 'axios';

/**
 * Instance Axios utama dengan kredensial cookie & XSRF token untuk Laravel Sanctum SPA.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export default apiClient;
