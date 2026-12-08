import apiClient from './ApiClient';

const ENDPOINTS = {
  SIGNUP: '/auth/signup/',
  LOGIN: '/auth/login/',
  LOGOUT: '/auth/logout/',
  REFRESH_TOKEN: '/auth/token/refresh/',
  PROFILE: '/auth/profile/',
  CHANGE_PASSWORD: '/auth/change-password/',
  FORGOT_PASSWORD: '/auth/forgot-password/',
  VERIFY_OTP: '/auth/verify-otp/',
  RESEND_OTP: '/auth/resend-otp/',
  RESET_PASSWORD: '/auth/reset-password/',
  EXPENSES: '/expenses/',
  EXPENSE_BY_ID: (id) => `/expenses/${id}/`,
  EXPENSE_SUMMARY: '/expenses/summary/',
  BUDGET: '/budget/',
  BUDGET_SUMMARY: '/budget/summary/',
  DASHBOARD: '/dashboard/',
};

function extractErrorMessage(error) {
  if (!error.response) {
    return 'Network error: Unable to connect to the server. Please make sure the backend is running.';
  }

  const { status, data } = error.response;

  if (status === 401) {
    return data?.detail || 'Your session has expired or you are not authorized. Please login again.';
  }
  if (status >= 500) {
    return 'Server error occurred. Please try again later.';
  }

  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === 'object') {
    const messages = [];
    for (const [field, value] of Object.entries(data)) {
      if (Array.isArray(value)) {
        messages.push(`${field}: ${value.join(' ')}`);
      } else if (typeof value === 'string') {
        messages.push(value);
      }
    }
    if (messages.length > 0) return messages.join(' ');
  }

  return `Request failed with status ${status}.`;
}

async function handleRequest(requestFn) {
  try {
    const response = await requestFn();
    return {
      success: true,
      status: response.status,
      data: response.data,
      message: response.data?.message || '',
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      data: error.response?.data || null,
      message: '',
      error: extractErrorMessage(error),
    };
  }
}

const ApiServer = {
  // Authentication
  signup(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.SIGNUP, payload));
  },

  login(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.LOGIN, payload));
  },

  logout(refreshToken) {
    return handleRequest(() =>
      apiClient.post(ENDPOINTS.LOGOUT, refreshToken ? { refresh: refreshToken } : {})
    );
  },

  refreshToken(refreshToken) {
    return handleRequest(() =>
      apiClient.post(ENDPOINTS.REFRESH_TOKEN, { refresh: refreshToken })
    );
  },

  getProfile() {
    return handleRequest(() => apiClient.get(ENDPOINTS.PROFILE));
  },

  updateProfile(payload) {
    return handleRequest(() => apiClient.put(ENDPOINTS.PROFILE, payload));
  },

  changePassword(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.CHANGE_PASSWORD, payload));
  },

  forgotPassword(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.FORGOT_PASSWORD, payload));
  },

  verifyOtp(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.VERIFY_OTP, payload));
  },

  resendOtp(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.RESEND_OTP, payload));
  },

  resetPassword(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.RESET_PASSWORD, payload));
  },

  // Expenses
  addExpense(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.EXPENSES, payload));
  },

  getExpenses(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    return handleRequest(() =>
      apiClient.get(ENDPOINTS.EXPENSES, { params: cleanParams })
    );
  },

  getExpenseById(id) {
    return handleRequest(() => apiClient.get(ENDPOINTS.EXPENSE_BY_ID(id)));
  },

  updateExpense(id, payload) {
    return handleRequest(() => apiClient.put(ENDPOINTS.EXPENSE_BY_ID(id), payload));
  },

  deleteExpense(id) {
    return handleRequest(() => apiClient.delete(ENDPOINTS.EXPENSE_BY_ID(id)));
  },

  getExpenseSummary(params = {}) {
    return handleRequest(() =>
      apiClient.get(ENDPOINTS.EXPENSE_SUMMARY, { params })
    );
  },

  // Monthly Budget
  createBudget(payload) {
    return handleRequest(() => apiClient.post(ENDPOINTS.BUDGET, payload));
  },

  getBudget(params = {}) {
    return handleRequest(() => apiClient.get(ENDPOINTS.BUDGET, { params }));
  },

  updateBudget(payload) {
    return handleRequest(() => apiClient.put(ENDPOINTS.BUDGET, payload));
  },

  getBudgetSummary(params = {}) {
    return handleRequest(() =>
      apiClient.get(ENDPOINTS.BUDGET_SUMMARY, { params })
    );
  },

  // Dashboard
  getDashboard(params = {}) {
    return handleRequest(() => apiClient.get(ENDPOINTS.DASHBOARD, { params }));
  },
};

export default ApiServer;
