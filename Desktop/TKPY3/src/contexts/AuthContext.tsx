import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  theme: 'dark' | 'light' | 'system';
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  login: (email: string) => Promise<boolean>;
  register: (email: string, name: string, role: 'customer' | 'vendor') => Promise<boolean>;
  logout: () => void;
  switchRole: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setThemeState] = useState<'dark' | 'light' | 'system'>('dark');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true); // default to elegant dark layout as requested!

  // Function to apply theme classes to HTML
  const applyTheme = (currentTheme: 'dark' | 'light' | 'system') => {
    const root = document.documentElement;
    let isDark = true;

    if (currentTheme === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } else {
      isDark = currentTheme === 'dark';
    }

    setIsDarkMode(isDark);

    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  };

  useEffect(() => {
    // Read logged user from localStorage if present
    const savedUser = localStorage.getItem('tokenpay_auth_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Theme setup
    const savedThemeMode = localStorage.getItem('tokenpay_theme_mode') as 'dark' | 'light' | 'system' | null;
    const defaultTheme = savedThemeMode || 'dark';
    setThemeState(defaultTheme);
    applyTheme(defaultTheme);
    setLoading(false);
  }, []);

  // Sync theme changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Handle system preference changes if 'system' is active
  useEffect(() => {
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => applyTheme('system');
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [theme]);

  const setTheme = (newTheme: 'dark' | 'light' | 'system') => {
    setThemeState(newTheme);
    localStorage.setItem('tokenpay_theme_mode', newTheme);
  };

  const toggleDarkMode = () => {
    const nextTheme = isDarkMode ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const login = async (email: string) => {
    setLoading(true);
    try {
      const data = await api.login(email);
      if (data && data.success) {
        const loggedUser: User = {
          uid: data.uid,
          email: data.email,
          name: data.name,
          role: data.role
        };
        setUser(loggedUser);
        localStorage.setItem('tokenpay_auth_user', JSON.stringify(loggedUser));
        localStorage.setItem('tokenpay_auth_token', data.token || 'mock_token');
        setLoading(false);
        return true;
      }
      setLoading(false);
      return false;
    } catch (err) {
      console.error(err);
      setLoading(false);
      return false;
    }
  };

  const register = async (email: string, name: string, role: 'customer' | 'vendor') => {
    setLoading(true);
    try {
      const data = await api.register(email, name, role);
      if (data && data.success) {
        const loggedUser: User = {
          uid: data.uid,
          email: data.email,
          name: data.name,
          role: data.role
        };
        setUser(loggedUser);
        localStorage.setItem('tokenpay_auth_user', JSON.stringify(loggedUser));
        localStorage.setItem('tokenpay_auth_token', data.token || 'mock_token');
        setLoading(false);
        return true;
      }
      setLoading(false);
      return false;
    } catch (err) {
      console.error(err);
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tokenpay_auth_user');
    localStorage.removeItem('tokenpay_auth_token');
  };

  const switchRole = () => {
    if (!user) return;
    const newRole = user.role === 'customer' ? 'vendor' : 'customer';
    const updatedUser: User = { ...user, role: newRole };
    setUser(updatedUser);
    localStorage.setItem('tokenpay_auth_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isDarkMode,
      toggleDarkMode,
      theme,
      setTheme,
      login,
      register,
      logout,
      switchRole
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within safe AuthProvider');
  return context;
};
