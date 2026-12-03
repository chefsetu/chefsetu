import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../api/axiosConfig';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.getAccessToken()));

  const syncCurrentUser = useCallback(async () => {
    const accessToken = tokenStorage.getAccessToken();
    if (!accessToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const freshUser = await authApi.getCurrentUser();
      setUser(freshUser);
      tokenStorage.setSession({ user: freshUser });
    } catch {
      tokenStorage.clearSession();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncCurrentUser();

    const handleSessionExpired = () => setUser(null);
    window.addEventListener('chefsetu-session-expired', handleSessionExpired);
    return () => window.removeEventListener('chefsetu-session-expired', handleSessionExpired);
  }, [syncCurrentUser]);

  const login = async ({ email, password }) => {
    const authData = await authApi.login({ email, password });
    tokenStorage.setSession({
      accessToken: authData.accessToken,
      refreshToken: authData.refreshToken,
      user: authData.user,
    });
    setUser(authData.user);
    return authData;
  };

  const registerJobseeker = async (payload) => {
    return authApi.registerJobseeker(payload);
  };

  const registerEmployer = async (payload) => {
    return authApi.registerEmployer(payload);
  };

  const verifyOtp = async ({ email, otp }) => {
    return authApi.verifyOtp({ email, otp });
  };

  const resendOtp = async ({ email, purpose }) => {
    return authApi.resendOtp({ email, purpose });
  };

  const forgotPassword = async (email) => {
    return authApi.forgotPassword(email);
  };

  const resetPassword = async ({ email, otp, newPassword }) => {
    return authApi.resetPassword({ email, otp, newPassword });
  };

  const logout = async (logoutAllDevices = false) => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      await authApi.logout({ refreshToken, logoutAllDevices });
    } catch {
      // Clear local session even if server token already expired
    } finally {
      tokenStorage.clearSession();
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isJobseeker: user?.role === 'JOBSEEKER',
    isEmployer: user?.role === 'EMPLOYER',
    isAdmin: user?.role === 'ADMIN',
    login,
    registerJobseeker,
    registerEmployer,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword,
    logout,
    refreshUser: syncCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};