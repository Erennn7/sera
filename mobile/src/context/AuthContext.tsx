import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/api/client';

interface User {
  _id: string;
  name: string;
  role: string;
  settings: {
    parlourName: string;
    currency: string;
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setupRequired: boolean;
  login: (pin: string) => Promise<void>;
  setup: (data: { name: string; pin: string; parlourName?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);

  const checkAuth = useCallback(async () => {
    try {
      await api.init();
      const token = api.getToken();
      
      if (!token) {
        const { setupRequired: needsSetup } = await api.checkSetup();
        setSetupRequired(needsSetup);
        setIsLoading(false);
        return;
      }

      const { user: userData } = await api.getMe();
      setUser(userData as User);
      setSetupRequired(false);
    } catch {
      await api.setToken(null);
      try {
        const { setupRequired: needsSetup } = await api.checkSetup();
        setSetupRequired(needsSetup);
      } catch {
        // Network error
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (pin: string) => {
    const { user: userData } = await api.login(pin);
    setUser(userData as User);
    setSetupRequired(false);
  };

  const setup = async (data: { name: string; pin: string; parlourName?: string }) => {
    const { user: userData } = await api.setup(data);
    setUser(userData as User);
    setSetupRequired(false);
  };

  const logout = async () => {
    await api.setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        setupRequired,
        login,
        setup,
        logout,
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
