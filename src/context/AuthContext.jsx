import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

// Storage keys
const KEYS = {
  username: 'sun_bpm_username',
  fullName: 'sun_bpm_fullName',
  dimension1: 'sun_bpm_dimension1',
  dimension2: 'sun_bpm_dimension2',
  dimension3: 'sun_bpm_dimension3',
  menuData: 'sun_bpm_menuData',
  loginInfo: 'sun_bpm_loginInfo',
};

function readUser() {
  try {
    return {
      username: sessionStorage.getItem(KEYS.username) || '',
      fullName: sessionStorage.getItem(KEYS.fullName) || '',
      dimension1: sessionStorage.getItem(KEYS.dimension1) || '',
      dimension2: sessionStorage.getItem(KEYS.dimension2) || '',
      dimension3: sessionStorage.getItem(KEYS.dimension3) || '',
      menuData: JSON.parse(sessionStorage.getItem(KEYS.menuData) || 'null'),
      loginInfo: JSON.parse(sessionStorage.getItem(KEYS.loginInfo) || 'null'),
    };
  } catch {
    return { username: '', fullName: '', dimension1: '', dimension2: '', dimension3: '', menuData: null, loginInfo: null };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const saveUser = useCallback(({ username, fullName, dimension1, dimension2, dimension3, menuData, loginInfo }) => {
    sessionStorage.setItem(KEYS.username, username);
    sessionStorage.setItem(KEYS.fullName, fullName);
    sessionStorage.setItem(KEYS.dimension1, dimension1);
    sessionStorage.setItem(KEYS.dimension2, dimension2);
    sessionStorage.setItem(KEYS.dimension3, dimension3);
    if (menuData) sessionStorage.setItem(KEYS.menuData, JSON.stringify(menuData));
    if (loginInfo) sessionStorage.setItem(KEYS.loginInfo, JSON.stringify(loginInfo));

    setUser({ username, fullName, dimension1, dimension2, dimension3, menuData, loginInfo });
  }, []);

  const clearUser = useCallback(() => {
    Object.values(KEYS).forEach(k => sessionStorage.removeItem(k));
    setUser({ username: '', fullName: '', dimension1: '', dimension2: '', dimension3: '', menuData: null, loginInfo: null });
  }, []);

  const isAuthenticated = !!(user.username && user.menuData);

  return (
    <AuthContext.Provider value={{ user, saveUser, clearUser, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
