import api from './api';
import { STORAGE_KEYS } from '../utils/constants';
import { storage } from '../utils/storage';

const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login/', { username, password });
    const { access, refresh, user } = response.data;
    storage.set(STORAGE_KEYS.ACCESS_TOKEN, access);
    storage.set(STORAGE_KEYS.REFRESH_TOKEN, refresh);
    storage.set(STORAGE_KEYS.USER, user);
    storage.set(STORAGE_KEYS.LAST_ACTIVITY, Date.now());
    return user;
  },

  logout: async () => {
    const refresh = storage.get(STORAGE_KEYS.REFRESH_TOKEN);
    try {
      if (refresh) {
        await api.post('/auth/logout/', { refresh });
      }
    } catch (e) {
      // ignore network errors on logout
    } finally {
      storage.clearAuth();
    }
  },

  getCurrentUser: () => storage.get(STORAGE_KEYS.USER),

  isAuthenticated: () => !!storage.get(STORAGE_KEYS.ACCESS_TOKEN),

  updateLastActivity: () => {
    storage.set(STORAGE_KEYS.LAST_ACTIVITY, Date.now());
  },

  getLastActivity: () => storage.get(STORAGE_KEYS.LAST_ACTIVITY) || 0,
};

export default authService;
