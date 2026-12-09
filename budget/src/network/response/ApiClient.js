import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://budget-backend-1-kgvc.onrender.com/api'|| 'http://127.0.0.1:8000/api';;

const TOKEN_STORAGE_KEY = 'student_budget_tokens';

export function getStoredTokens() {
  try {
    const raw =
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens, rememberMe = true) {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  if (!tokens) return;
  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 60000,
});

apiClient.interceptors.request.use(
  (config) => {
    const tokens = getStoredTokens();
    if (tokens?.access && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${tokens.access}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login/') &&
      !originalRequest.url?.includes('/auth/signup/') &&
      !originalRequest.url?.includes('/auth/token/refresh/')
    ) {
      const tokens = getStoredTokens();
      if (tokens?.refresh) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(
                `${API_BASE_URL}/auth/token/refresh/`,
                { refresh: tokens.refresh },
                { headers: { 'Content-Type': 'application/json' } }
              )
              .finally(() => {
                refreshPromise = null;
              });
          }
          const refreshRes = await refreshPromise;
          const rememberMe = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
          const nextTokens = {
            access: refreshRes.data.access,
            refresh: refreshRes.data.refresh || tokens.refresh,
          };
          setStoredTokens(nextTokens, rememberMe);
          originalRequest.headers.Authorization = `Bearer ${nextTokens.access}`;
          return apiClient(originalRequest);
        } catch {
          clearStoredTokens();
          window.dispatchEvent(new CustomEvent('auth:expired'));
        }
      } else {
        clearStoredTokens();
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
