import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { tokenStore } from '../api/axios';

export const AuthContext = createContext(null);

const isNetworkOrTimeout = (error) => !error.response; // no HTTP response at all

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    // Guests: no stored session -> nothing to verify. Show the landing page
    // immediately instead of waiting on (a possibly sleeping) backend.
    if (!tokenStore.hasSession()) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Returning user: verify the session. Retry once on cold-start failures.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data);
        setLoading(false);
        return;
      } catch (error) {
        if (isNetworkOrTimeout(error) && attempt === 0) continue;
        break;
      }
    }

    // Session invalid (or server unreachable): fall back to guest view.
    // Tokens are cleared by the axios interceptor only when the server
    // explicitly rejects them, so a temporary outage doesn't log anyone out.
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Interceptor tells us when the refresh token is rejected for good
  useEffect(() => {
    const onForcedLogout = () => setUser(null);
    window.addEventListener('auth:logout', onForcedLogout);
    return () => window.removeEventListener('auth:logout', onForcedLogout);
  }, []);

  const login = async (identifier, password, rememberMe = true) => {
    const response = await api.post('/auth/login', {
      login: identifier,
      password,
    });

    if (response.data.access_token) {
      // rememberMe -> localStorage (persists), otherwise sessionStorage (cleared on browser close)
      tokenStore.set(
        {
          access_token: response.data.access_token,
          refresh_token: response.data.refresh_token,
        },
        rememberMe
      );
    }

    setUser(response.data.user);
    return response.data;
  };

  const signup = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      tokenStore.clear();
    }
  };

  const updateProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Update profile error:', error);
    }
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateProfile,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
