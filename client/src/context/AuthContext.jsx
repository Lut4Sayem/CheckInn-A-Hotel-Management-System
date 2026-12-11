/**
 * @fileoverview Authentication context for managing user state and tokens
 * @module context/AuthContext
 */

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

/**
 * AuthProvider component that wraps the app and provides auth state
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem('accessToken') || null
  );

  /**
   * Check if user is authenticated on mount
   */
  useEffect(() => {
  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const response = await api.get('/users/me');
        const userData = response.data.data?.user || response.data.data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        setUser(null);
        if (error.response?.status === 401) {
          localStorage.removeItem('accessToken');
        }
      }
    }
    setLoading(false);
  };

  checkAuth();
}, []);


  /**
   * Login function
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Response data
   */
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return saveSession(response);
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
      };
    }
  };

  /** One-click sign-in to the demo account for a role (customer, staff or admin) */
  const demoLogin = async (role) => {
    try {
      const response = await api.post('/auth/demo-login', { role });
      return saveSession(response);
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Demo login failed',
      };
    }
  };

  const saveSession = (response) => {
    const { user, accessToken } = response.data.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(user));
    setAccessToken(accessToken);
    setUser(user);
    return { success: true, data: response.data };
  };

  /**
   * Register function
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User name
   * @param {string} userData.email - User email
   * @param {string} userData.password - User password
   * @param {string} userData.role - User role (optional)
   * @returns {Promise<Object>} Response data
   */
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { user, accessToken } = response.data.data;
      console.log("REGISTER RESPONSE DATA:", response.data);


      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(user));
      setAccessToken(accessToken);
      setUser(user);

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  /**
   * Logout function
   */
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      setAccessToken(null);
      setUser(null);
    }
  };

  /**
   * Update access token
   * @param {string} token - New access token
   */
  const updateToken = (token) => {
    localStorage.setItem('accessToken', token);
    setAccessToken(token);
  };

  /** Replace the stored user after a profile edit */
  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const value = {
    user,
    updateUser,
    accessToken,
    loading,
    login,
    demoLogin,
    register,
    logout,
    updateToken,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use auth context
 * @returns {Object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

