import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';
const API = `${BACKEND_URL}/api`;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('kisan_token') || null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(() => localStorage.getItem('kisan_location') || 'Manipal');

  // Set default axios header
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('kisan_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('kisan_token');
    }
  }, [token]);

  // Check current session
  const checkAuth = async () => {
    try {
      // CRITICAL: If returning from OAuth callback, skip the /me check.
      // AuthCallback will exchange the session_id and establish the session first.
      if (window.location.hash?.includes('session_id=')) {
        setLoading(false);
        return;
      }
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await axios.get(`${API}/auth/me`);
      setUser(res.data);
      if (res.data.location) {
        setUserLocation(res.data.location);
        localStorage.setItem('kisan_location', res.data.location);
      }
    } catch (err) {
      console.warn('Session check failed or expired');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      if (res.data.user.location) {
        setUserLocation(res.data.user.location);
        localStorage.setItem('kisan_location', res.data.user.location);
      }
      toast.success(`Welcome back, ${res.data.user.name}!`);
      return res.data.user;
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid email or password';
      toast.error(msg);
      throw new Error(msg);
    }
  };

  const register = async (formData) => {
    try {
      const res = await axios.post(`${API}/auth/register`, formData);
      setToken(res.data.token);
      setUser(res.data.user);
      if (res.data.user.location) {
        setUserLocation(res.data.user.location);
        localStorage.setItem('kisan_location', res.data.user.location);
      }
      toast.success(`Account created successfully! Welcome to KisanConnect.`);
      return res.data.user;
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed';
      toast.error(msg);
      throw new Error(msg);
    }
  };

  const demoLogin = async (role) => {
    try {
      setLoading(true);
      const res = await axios.post(`${API}/auth/demo-login`, { role });
      setToken(res.data.token);
      setUser(res.data.user);
      if (res.data.user.location) {
        setUserLocation(res.data.user.location);
        localStorage.setItem('kisan_location', res.data.user.location);
      }
      toast.success(`Logged in as ${res.data.user.name} (${res.data.user.role.toUpperCase()})`);
      return res.data.user;
    } catch (err) {
      const msg = err.response?.data?.detail || 'Demo login failed';
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const mockLogin = async ({ name, email, role, location }) => {
    try {
      setLoading(true);
      const res = await axios.post(`${API}/auth/social-login`, {
        provider: 'mock',
        name,
        email,
        role,
        location
      });
      setToken(res.data.token);
      setUser(res.data.user);
      if (res.data.user.location) {
        setUserLocation(res.data.user.location);
        localStorage.setItem('kisan_location', res.data.user.location);
      }
      toast.success(`Signed in as ${res.data.user.name} (${res.data.user.role.toUpperCase()})`);
      return res.data.user;
    } catch (err) {
      const msg = err.response?.data?.detail || 'Mock sign-in failed';
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
    } catch (e) {
      // ignore
    }
    setToken(null);
    setUser(null);
    toast.info('Logged out successfully');
  };

  const updateLocation = (newLoc) => {
    setUserLocation(newLoc);
    localStorage.setItem('kisan_location', newLoc);
    toast.success(`Marketplace location switched to ${newLoc}`);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        userLocation,
        updateLocation,
        login,
        register,
        demoLogin,
        mockLogin,
        logout,
        checkAuth,
        API
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
