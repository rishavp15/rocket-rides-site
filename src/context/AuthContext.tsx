'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: string;
  stands: { id: number; name: string }[];
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; role?: string; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('rr_user');
      const token = localStorage.getItem('rr_access_token');
      if (raw && token) {
        setUser(JSON.parse(raw) as AuthUser);
      }
    } catch {
      localStorage.removeItem('rr_user');
      localStorage.removeItem('rr_access_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const res = await apiFetch<{ access: string; refresh: string; user: AuthUser }>('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      localStorage.setItem('rr_access_token', res.access);
      localStorage.setItem('rr_refresh_token', res.refresh);
      localStorage.setItem('rr_user', JSON.stringify(res.user));
      setUser(res.user);
      return { success: true, role: res.user.role };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Sign-in failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('rr_access_token');
    localStorage.removeItem('rr_refresh_token');
    localStorage.removeItem('rr_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
