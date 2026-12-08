import ApiServer from '../network/response/ApiServer';
import {
  clearStoredTokens,
  getStoredTokens,
  setStoredTokens,
} from '../network/response/ApiClient';
import { createLoginRequest } from '../network/request/LoginRequest';
import { createSignupRequest } from '../network/request/SignupRequest';

const USER_STORAGE_KEY = 'student_budget_user';

export function getStoredUser() {
  try {
    const raw =
      localStorage.getItem(USER_STORAGE_KEY) ||
      sessionStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user, rememberMe = true) {
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
  if (!user) return;
  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  clearStoredTokens();
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

const AuthService = {
  async signup({ username, email, phone, fullName, password, confirmPassword }) {
    const payload = createSignupRequest({
      username,
      email,
      phone,
      fullName,
      password,
      confirmPassword,
    });
    return ApiServer.signup(payload);
  },

  async login({ identifier, username, email, password, rememberMe = true }) {
    const payload = createLoginRequest({
      identifier,
      username,
      email,
      password,
    });
    const res = await ApiServer.login(payload);

    if (res.success && res.data) {
      const { access, refresh, user } = res.data;
      setStoredTokens({ access, refresh }, rememberMe);
      setStoredUser(user, rememberMe);
    }

    return res;
  },

  async logout() {
    const tokens = getStoredTokens();
    if (tokens?.refresh) {
      await ApiServer.logout(tokens.refresh);
    }
    clearStoredAuth();
    return { success: true };
  },

  async getProfile() {
    const res = await ApiServer.getProfile();
    if (res.success && res.data?.user) {
      const rememberMe = Boolean(localStorage.getItem(USER_STORAGE_KEY));
      setStoredUser(res.data.user, rememberMe);
    }
    return res;
  },

  async updateProfile({ fullName, phone, avatar }) {
    const res = await ApiServer.updateProfile({
      full_name: (fullName || '').trim(),
      phone: (phone || '').trim(),
      avatar: avatar ?? '',
    });
    if (res.success && res.data?.user) {
      const rememberMe = Boolean(localStorage.getItem(USER_STORAGE_KEY));
      setStoredUser(res.data.user, rememberMe);
    }
    return res;
  },

  async changePassword({ currentPassword, newPassword, confirmNewPassword }) {
    const payload = {
      current_password: currentPassword,
      new_password: newPassword,
    };
    if (confirmNewPassword !== undefined) {
      payload.confirm_new_password = confirmNewPassword;
    }
    return ApiServer.changePassword(payload);
  },

  async forgotPassword(email) {
    return ApiServer.forgotPassword({
      email: (email || '').trim().toLowerCase(),
    });
  },

  async verifyOtp({ email, otp }) {
    return ApiServer.verifyOtp({
      email: (email || '').trim().toLowerCase(),
      otp: (otp || '').trim(),
    });
  },

  async resendOtp(email) {
    return ApiServer.resendOtp({
      email: (email || '').trim().toLowerCase(),
    });
  },

  async resetPassword({ email, resetToken, newPassword, confirmPassword }) {
    return ApiServer.resetPassword({
      email: (email || '').trim().toLowerCase(),
      reset_token: resetToken,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
  },

  getCurrentUser() {
    const tokens = getStoredTokens();
    const user = getStoredUser();
    if (!tokens?.access || !user) return null;
    return user;
  },

  getTokens() {
    return getStoredTokens();
  },
};

export default AuthService;
