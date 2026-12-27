
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://krikbuzz-live-api-8x7p.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
