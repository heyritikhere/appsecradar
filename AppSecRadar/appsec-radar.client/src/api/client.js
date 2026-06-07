import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export const headersApi = {
  analyze: (url) => api.post('/api/headers/analyze', { url }),
};

export const jwtApi = {
  analyze: (token) => api.post('/api/jwt/analyze', { token }),
};

export const swaggerApi = {
  scan: (payload) => api.post('/api/swagger/scan', payload),
};

export const reportApi = {
  generate: (report) =>
    api.post('/api/report/generate', report, { responseType: 'blob' }),
};
