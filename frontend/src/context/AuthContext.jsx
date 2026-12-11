import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, healthApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mediconnect_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState(null);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const healthRes = await healthApi.check();
        if (active) setSystemStatus(healthRes.data);
      } catch {
        // backend may still be starting
      }

      const token = localStorage.getItem('mediconnect_token');
      if (token) {
        try {
          const res = await authApi.me();
          if (active && res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('mediconnect_user', JSON.stringify(res.data.user));
          }
        } catch {
          if (active) {
            setUser(null);
            localStorage.removeItem('mediconnect_token');
            localStorage.removeItem('mediconnect_user');
          }
        }
      }
      if (active) setLoading(false);
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('mediconnect_token', res.data.token);
    localStorage.setItem('mediconnect_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    localStorage.setItem('mediconnect_token', res.data.token);
    localStorage.setItem('mediconnect_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // proceed with client logout
    }
    localStorage.removeItem('mediconnect_token');
    localStorage.removeItem('mediconnect_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, systemStatus, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
