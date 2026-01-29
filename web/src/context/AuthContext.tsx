import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/api/client';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setupRequired: boolean;
  error: string | null;
  login: (pin: string) => Promise<void>;
  setup: (data: { name: string; pin: string; parlourName?: string }) => Promise<void>;
  logout: () => void;
  updateSettings: (data: Partial<User['settings']>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    try {
      setError(null);
      const token = api.getToken();
      
      if (!token) {
        // No token - check if setup is needed
        try {
          const response = await api.checkSetup();
          setSetupRequired(response.setupRequired);
        } catch {
          // If API fails, assume setup needed (first time or backend not running)
          setSetupRequired(true);
          setError('Could not connect to server. Please ensure the backend is running.');
        }
        setIsLoading(false);
        return;
      }

      // Has token - try to get user
      try {
        const { user: userData } = await api.getMe();
        setUser(userData as User);
        setSetupRequired(false);
      } catch {
        // Token invalid or expired
        api.setToken(null);
        try {
          const response = await api.checkSetup();
          setSetupRequired(response.setupRequired);
        } catch {
          setSetupRequired(true);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (pin: string) => {
    setError(null);
    const { user: userData } = await api.login(pin);
    setUser(userData as User);
    setSetupRequired(false);
  };

  const setup = async (data: { name: string; pin: string; parlourName?: string }) => {
    setError(null);
    const { user: userData } = await api.setup(data);
    setUser(userData as User);
    setSetupRequired(false);
  };

  const logout = () => {
    api.setToken(null);
    setUser(null);
    setSetupRequired(false);
  };

  const updateSettings = async (data: Partial<User['settings']>) => {
    const { user: userData } = await api.updateSettings(data);
    setUser(userData as User);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        setupRequired,
        error,
        login,
        setup,
        logout,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
