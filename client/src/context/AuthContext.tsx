import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from '../services/adminApi';
import { getStoredToken, setStoredToken } from '../services/api';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  lastLoginAt?: string;
}

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await adminApi.getMe();
      setAdmin({
        id: profile._id,
        name: profile.name,
        email: profile.email,
        lastLoginAt: profile.lastLoginAt,
      });
    } catch {
      setStoredToken('');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await adminApi.login(email, password);
    setStoredToken(res.token);
    setAdmin(res.admin);
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      // clear local session regardless
    }
    setStoredToken('');
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
