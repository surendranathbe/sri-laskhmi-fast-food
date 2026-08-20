// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('sli_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (username, password) => {
    // Basic mock authentication
    if (username.toLowerCase() === 'admin' && password === 'admin123') {
      const adminUser = { username: 'Admin', role: 'admin', token: 'mock-jwt-admin-token' };
      setUser(adminUser);
      localStorage.setItem('sli_user', JSON.stringify(adminUser));
      return { success: true, user: adminUser };
    } else {
      // Mock standard user login
      const customerUser = { username: username || 'Guest', role: 'customer', token: 'mock-jwt-customer-token' };
      setUser(customerUser);
      localStorage.setItem('sli_user', JSON.stringify(customerUser));
      return { success: true, user: customerUser };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sli_user');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};
