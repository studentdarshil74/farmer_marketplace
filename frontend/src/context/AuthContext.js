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
      // If returning from OAuth callback with session_id, AuthCallback handles exchange
      if (window.location.hash?.includes('session_id=')) {
        setLoading(false);
        return;
      }
      const currentToken = token || localStorage.getItem('kisan_token');
      if (!currentToken) {
        setUser(null);
        setLoading(false);
        return;
      }
      axios.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
      const res = await axios.get(`${API}/auth/me`);
      setToken(currentToken);
      setUser(res.data);
      if (res.data.location) {
        setUserLocation(res.data.location);
        localStorage.setItem('kisan_location', res.data.location);
      }
    } catch (err) {
      console.warn('Session check failed or expired');
      if (!window.location.hash?.includes('session_id=')) {
        setToken(null);
        setUser(null);
        localStorage.removeItem('kisan_token');
        delete axios.defaults.headers.common['Authorization'];
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [token]);

  const setSession = (newToken, newUser) => {
    if (newToken) {
      setToken(newToken);
      localStorage.setItem('kisan_token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    }
    if (newUser) {
      setUser(newUser);
      if (newUser.location) {
        setUserLocation(newUser.location);
        localStorage.setItem('kisan_location', newUser.location);
      }
    }
    setLoading(false);
  };

  const socialLogin = async ({ email, name, role = 'consumer', provider = 'google', location = 'Manipal' }) => {
    try {
      setLoading(true);
      const res = await axios.post(`${API}/auth/social-login`, {
        provider,
        email,
        name: name || 'Google User',
        role,
        location
      });
      const receivedToken = res.data.token;
      const receivedUser = res.data.user;

      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('kisan_token', receivedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${receivedToken}`;

      if (receivedUser?.location) {
        setUserLocation(receivedUser.location);
        localStorage.setItem('kisan_location', receivedUser.location);
      }
      toast.success(`Signed in as ${receivedUser.name}!`);
      return receivedUser;
    } catch (err) {
      const msg = err.response?.data?.detail || 'Google sign-in failed. Please try again.';
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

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
        socialLogin,
        setSession,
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
