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
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.message) return err.message;
  return fallback;
}

export default api;
