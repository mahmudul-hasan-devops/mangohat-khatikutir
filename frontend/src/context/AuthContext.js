import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import authService from '../services/authService';
import { SESSION_TIMEOUT_MINUTES } from '../utils/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

  const login = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const userData = await authService.login(username, password);
      setUser(userData);
      setIsAuthenticated(true);
      toast.success('সফলভাবে লগইন হয়েছে');
      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.detail ||
        'লগইন ব্যর্থ হয়েছে';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    toast.info('আপনি লগআউট হয়েছেন');
  }, []);

  // Track user activity
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleActivity = () => {
      authService.updateLastActivity();
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, handleActivity));

    const checkInterval = setInterval(() => {
      const lastActivity = authService.getLastActivity();
      const elapsed = Date.now() - lastActivity;
      const timeoutMs = SESSION_TIMEOUT_MINUTES * 60 * 1000;

      if (elapsed > timeoutMs) {
        toast.warning('নিষ্ক্রিয়তার কারণে সেশন শেষ');
        logout();
      }
    }, 60000); // check every minute

    return () => {
      events.forEach((event) => window.removeEventListener(event, handleActivity));
      clearInterval(checkInterval);
    };
  }, [isAuthenticated, logout]);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
