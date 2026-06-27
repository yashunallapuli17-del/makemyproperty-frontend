"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check auth status on initial load by calling the proxy API
  useEffect(() => {
    const fetchUser = async () => {
      try {
        console.log('[AuthContext] Validating session...');
        const response = await axios.get('/api/auth/me');
        if (response.data && response.data.user) {
          const userData = response.data.user.user || response.data.user;
          console.log('[AuthContext] Session active for:', userData.name);
          setUser(userData);
        }
      } catch (error) {
        console.warn('[AuthContext] Session invalid or expired:', error.response?.status || error.message);
        // Only clear user if it's a 401 Unauthorized
        if (error.response?.status === 401) {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchUser();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await axios.post('/api/auth/login', credentials);
      const userData = response.data.user?.user || response.data.user;
      
      setUser(userData);
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error.response?.data || error;
    }
  };

  const signup = async (formData) => {
    try {
      const response = await axios.post('/api/auth/register', formData);
      const userData = response.data.user?.user || response.data.user;
      
      setUser(userData);
      return response.data;
    } catch (error) {
      console.error('Signup error:', error);
      throw error.response?.data || error;
    }
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
      setUser(null);
    } catch (error) {
       console.error('Logout error:', error);
    }
  };

  const requestOTP = async (phone) => {
    console.log(`[AuthContext] Calling /api/auth/otp/request with:`, { phone });
    try {
      const response = await axios.post('/api/auth/otp/request', { phone });
      console.log(`[AuthContext] Response:`, response.data);
      return response.data;
    } catch (error) {
      console.error('OTP request error:', error);
      throw error.response?.data || error;
    }
  };

  const verifyOTP = async (payload) => {
    try {
      const response = await axios.post('/api/auth/otp/verify', payload);
      const userData = response.data.user?.user || response.data.user;
      
      setUser(userData);
      return response.data;
    } catch (error) {
      console.error('OTP verify error:', error);
      throw error.response?.data || error;
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, logout, signup, requestOTP, verifyOTP, loading }}>
        {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

