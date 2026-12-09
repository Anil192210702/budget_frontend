import { createContext, useContext, useEffect, useState } from 'react';
import AuthService, { clearStoredAuth } from '../services/AuthService';

const AuthContext = createContext(null);

const PREFS_KEY = 'expense_tracker_prefs';

const DEFAULT_PREFS = {
  currency: 'INR',
  dateFormat: 'DD MMM YYYY',
  theme: 'light',
};

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  return {
    id: rawUser.id,
    username: rawUser.username,
    email: rawUser.email,
    fullName: rawUser.full_name || rawUser.fullName || rawUser.username || rawUser.email || 'Student',
    phone: rawUser.phone || '',
    avatar: rawUser.avatar || '',
  };
}

function getInitialPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PREFS;
}

// Clean up any legacy localStorage demo data from earlier local-only version
function cleanupLegacyLocalDemoData() {
  try {
    localStorage.removeItem('expense_tracker_users');
    localStorage.removeItem('expense_tracker_session');
    sessionStorage.removeItem('expense_tracker_session');
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    cleanupLegacyLocalDemoData();
    return normalizeUser(AuthService.getCurrentUser());
  });
  const [preferences, setPreferences] = useState(() => getInitialPrefs());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', preferences.theme || 'light');
    localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    const handleAuthExpired = () => {
      clearStoredAuth();
      setUser(null);
    };
    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, []);

  useEffect(() => {
    if (!AuthService.getTokens()?.access) return;
    AuthService.getProfile().then((res) => {
      if (res.success && res.data?.user) {
        setUser(normalizeUser(res.data.user));
      }
    });
  }, []);

  const register = async ({ username, fullName, email, phone, password, confirmPassword }) => {
    const resolvedUsername = (username || fullName || '').trim();
    const res = await AuthService.signup({
      username: resolvedUsername,
      email,
      phone,
      fullName: resolvedUsername,
      password,
      confirmPassword: confirmPassword ?? password,
    });

    if (!res.success) {
      return {
        success: false,
        error: res.error || 'Registration failed. Please check your details.',
        data: res.data,
      };
    }

    return {
      success: true,
      message: res.message || 'Account created successfully.',
      user: normalizeUser(res.data?.user),
    };
  };

  const login = async ({ identifier, username, email, password, rememberMe = true }) => {
    const res = await AuthService.login({
      identifier: identifier ?? username ?? email,
      password,
      rememberMe,
    });

    if (!res.success) {
      return {
        success: false,
        error: res.error || 'Invalid username/email or password.',
      };
    }

    const safeUser = normalizeUser(res.data?.user);
    setUser(safeUser);
    return { success: true, user: safeUser };
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
  };

  const updateProfile = async ({ fullName, phone, avatar }) => {
    const res = await AuthService.updateProfile({ fullName, phone, avatar });
    if (!res.success) {
      return {
        success: false,
        error: res.error || 'Could not update profile.',
      };
    }
    const updatedUser = normalizeUser(res.data?.user);
    setUser(updatedUser);
    return { success: true, user: updatedUser, message: res.message };
  };

  const changePassword = async ({
    currentPassword,
    newPassword,
    confirmNewPassword,
  }) => {
    const res = await AuthService.changePassword({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });
    if (!res.success) {
      return {
        success: false,
        error: res.error || 'Could not update password.',
        data: res.data,
      };
    }
    return {
      success: true,
      message: res.message || 'Password updated successfully.',
    };
  };

  const forgotPassword = async (email) => {
    const res = await AuthService.forgotPassword(email);
    if (!res.success) {
      return {
        success: false,
        status: res.status,
        data: res.data,
        error: res.error || 'Could not send OTP. Please try again.',
      };
    }
    return {
      success: true,
      message: res.message || 'OTP sent to your email.',
      cooldownSeconds: res.data?.cooldown_seconds ?? 60,
    };
  };

  const verifyOtp = async ({ email, otp }) => {
    const res = await AuthService.verifyOtp({ email, otp });
    if (!res.success) {
      return {
        success: false,
        status: res.status,
        data: res.data,
        error: res.error || 'OTP verification failed.',
      };
    }
    return {
      success: true,
      message: res.message || 'OTP verified successfully.',
      resetToken: res.data?.reset_token || '',
    };
  };

  const resendOtp = async (email) => {
    const res = await AuthService.resendOtp(email);
    if (!res.success) {
      return {
        success: false,
        status: res.status,
        data: res.data,
        error: res.error || 'Could not resend OTP.',
      };
    }
    return {
      success: true,
      message: res.message || 'A new OTP has been sent to your email.',
      cooldownSeconds: res.data?.cooldown_seconds ?? 60,
    };
  };

  const resetPassword = async ({ email, resetToken, newPassword, confirmPassword }) => {
    const res = await AuthService.resetPassword({
      email,
      resetToken,
      newPassword,
      confirmPassword,
    });
    if (!res.success) {
      return {
        success: false,
        status: res.status,
        data: res.data,
        error: res.error || 'Could not reset password.',
      };
    }
    return {
      success: true,
      message: res.message || 'Password reset successful.',
    };
  };

  const updatePreferences = (partial) => {
    setPreferences((prev) => ({ ...prev, ...partial }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        preferences,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        forgotPassword,
        verifyOtp,
        resendOtp,
        resetPassword,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
