import axios from 'axios';

export const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5570';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor — normalize errors
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response) {
      const msg =
        error.response.data?.message ||
        error.response.data?.error?.message ||
        error.response.statusText ||
        'Request failed';
      return Promise.reject(new Error(msg));
    }
    if (error.request) {
      return Promise.reject(new Error('Network error: No response from server'));
    }
    return Promise.reject(error);
  }
);

export default api;
