import axios from 'axios';
import { toast } from 'react-toastify';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';
import { storage } from '../utils/storage';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = storage.get(STORAGE_KEYS.ACCESS_TOKEN);
    if (token && !config.url.includes('/auth/login')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response) {
      toast.error('সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      return Promise.reject(error);
    }

    const { status } = error.response;

    // 401 - Try refresh token
    if (status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = storage.get(STORAGE_KEYS.REFRESH_TOKEN);

      if (!refreshToken) {
        storage.clearAuth();
        window.location.href = '/admin';
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });
        const newAccessToken = response.data.access;
        storage.set(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
        processQueue(null, newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        storage.clearAuth();
        toast.error('সেশন শেষ। আবার লগইন করুন।');
        window.location.href = '/admin';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle other errors
    if (status === 403) {
      toast.error('অনুমতি নেই।');
    } else if (status === 404) {
      // Don't toast 404 - let component handle
    } else if (status === 429) {
      toast.error('অনেক বেশি অনুরোধ। কিছুক্ষণ পর চেষ্টা করুন।');
    } else if (status >= 500) {
      toast.error('সার্ভার ত্রুটি। পরে আবার চেষ্টা করুন।');
    }

    return Promise.reject(error);
  }
);

export default api;
