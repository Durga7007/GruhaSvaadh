import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [cookie, setCookie] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData) => {
    setCookie(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setCookie(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ cookie, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};