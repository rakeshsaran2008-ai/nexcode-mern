import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('codecraft_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiClient.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('codecraft_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const setSession = (data) => {
    localStorage.setItem('codecraft_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    const data = await apiClient.login({ email, password });
    return setSession(data);
  };

  const register = async (payload) => {
    const data = await apiClient.register(payload);
    return setSession(data);
  };

  const verifyOtpRegister = async ({ email, phone, otp }) => {
    const data = await apiClient.verifyOtpRegister({ email, phone, otp });
    return setSession(data);
  };

  const googleLogin = async (payload) => {
    const data = await apiClient.googleLogin(payload);
    return setSession(data);
  };

  const logout = () => {
    localStorage.removeItem('codecraft_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, verifyOtpRegister, googleLogin, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
