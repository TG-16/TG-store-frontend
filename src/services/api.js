import axios from 'axios';
import { API_BASE_URL } from '../config/storeConfig';

export const TOKEN_KEY = 'papercraft_token';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiError(err, fallback = 'Something went wrong. Please try again.') {
  const serverErr = err?.response?.data?.error;
  if (typeof serverErr === 'string' && serverErr.trim()) return serverErr;
  if (serverErr && typeof serverErr === 'object' && typeof serverErr.message === 'string') {
    return serverErr.message;
  }
  const dataMsg = err?.response?.data?.message;
  if (typeof dataMsg === 'string' && dataMsg.trim()) return dataMsg;
  if (typeof err?.message === 'string' && err.message.trim()) return err.message;
  return fallback;
}

export default api;
