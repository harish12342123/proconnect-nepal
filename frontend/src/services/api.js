import axios from 'axios';

// In local dev this stays empty and Vite's proxy handles /api -> localhost:5000.
// In production, set VITE_API_URL on your host (e.g. https://proconnect-api.onrender.com/api)
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
});

// attach the token on every request if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pcn_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the token has expired, kick the user back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pcn_token');
      localStorage.removeItem('pcn_user');
    }
    return Promise.reject(err);
  }
);

// Uploaded files (photos/certificates) are served by the backend, not the frontend.
// Locally both run through the same Vite proxy so a relative path just works.
// In production they're on different domains, so we need to prefix the backend's origin.
export const getFileUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path; // already a full URL
  const apiBase = import.meta.env.VITE_API_URL || '';
  const backendOrigin = apiBase.replace(/\/api\/?$/, ''); // strip trailing /api
  return `${backendOrigin}${path}`;
};

export default api;
