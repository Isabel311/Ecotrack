import { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, loadUserProfile, registerUser } from '../services/api';
import { storage, storageKeys } from '../services/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bootstrap();
  }, []);

  async function bootstrap() {
    try {
      const token = await storage.getItem(storageKeys.token);
      const accountType = await storage.getItem(storageKeys.accountType);
      if (!token) {
        setLoading(false);
        return;
      }
      const data = await loadUserProfile();
      setUser({
        ...data.user,
        accountType: data.user?.accountType || accountType || 'personal',
      });
    } catch {
      await storage.multiRemove([storageKeys.token, storageKeys.accountType]);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password, accountType) {
    const data = await loginUser(email, password, accountType);
    await storage.setItem(storageKeys.token, data.token);
    await storage.setItem(storageKeys.accountType, accountType);
    setUser({ ...data.user, accountType });
    return data;
  }

  async function register(email, password, accountType, orgName) {
    const data = await registerUser(email, password, accountType, orgName);
    await storage.setItem(storageKeys.token, data.token);
    await storage.setItem(storageKeys.accountType, accountType);
    setUser({ ...data.user, accountType });
    return data;
  }

  async function logout() {
    await storage.multiRemove([storageKeys.token, storageKeys.accountType]);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
