import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api';

const AuthContext = createContext(null);

const bossKey = (id) => `bossUnlocked_${id}`;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bossUnlocked, setBossUnlocked] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setBossUnlocked(localStorage.getItem(bossKey(u.id)) === 'true');
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const { data } = await authApi.login({ username, password });
    localStorage.setItem('accessToken', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify({
      id: data.id, username: data.username,
      email: data.email, roles: data.roles
    }));
    setUser({ id: data.id, username: data.username, email: data.email, roles: data.roles });
    setBossUnlocked(localStorage.getItem(bossKey(data.id)) === 'true');
    return data;
  };

  const logout = async () => {
    try { await authApi.logout(user?.id); } catch {}
    localStorage.clear();
    setUser(null);
    setBossUnlocked(false);
  };

  const unlockBoss = () => {
    if (user?.id) {
      localStorage.setItem(bossKey(user.id), 'true');
      setBossUnlocked(true);
    }
  };

  const isAdmin = () => user?.roles?.includes('ROLE_ADMIN');

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin, loading, bossUnlocked, unlockBoss }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
