import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8080';

const AUTH_STORAGE_KEY = 'jewellery-auth-storage';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshTokenResponse {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

function parseJwtExpMs(jwt: string | null): number | null {
  if (!jwt) return null;
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenExpired(jwt: string | null, skewMs = 5000): boolean {
  if (!jwt) return true;
  const expMs = parseJwtExpMs(jwt);
  if (!expMs) return true;
  return Date.now() >= expMs - skewMs;
}

function clearExpiredAuthStorage() {
  if (typeof window === 'undefined') return;
  try {
    useAuthStore.getState().clearSession();
  } catch {
    // ignore store errors
  }
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function readPersistedAuth(): { token: string | null; refreshToken: string | null } {
  if (typeof window === 'undefined') {
    return { token: null, refreshToken: null };
  }

  const state = useAuthStore.getState();
  let token = state.token ?? null;
  let refreshToken = state.refreshToken ?? null;

  if (!token && !refreshToken) {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        token = parsed?.state?.token ?? null;
        refreshToken = parsed?.state?.refreshToken ?? null;
      }
    } catch {
      // ignore storage read errors
    }
  }

  // If refresh token itself is expired (past 7 days), wipe expired auth data immediately
  if (refreshToken && isTokenExpired(refreshToken, 0)) {
    clearExpiredAuthStorage();
    return { token: null, refreshToken: null };
  }

  // If access token is expired and there's no valid refresh token, clear expired token
  if (token && isTokenExpired(token, 0) && (!refreshToken || isTokenExpired(refreshToken, 0))) {
    clearExpiredAuthStorage();
    return { token: null, refreshToken: null };
  }

  return { token, refreshToken };
}

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (err: unknown) => void;
}> = [];

function resolveQueue(error: unknown, newToken: string | null) {
  pendingQueue.forEach((item) => {
    if (error) {
      item.reject(error);
    } else {
      item.resolve(newToken);
    }
  });
  pendingQueue = [];
}

async function refreshAccessToken(currentRefreshToken: string): Promise<string> {
  const refreshRes = await axios.post<RefreshTokenResponse>(
    `${AUTH_BASE_URL}/refresh-token`,
    { refreshToken: currentRefreshToken },
    {
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
    }
  );

  const newAccessToken = refreshRes.data.token ?? refreshRes.data.accessToken;
  const nextRefreshToken = refreshRes.data.refreshToken ?? currentRefreshToken;
  useAuthStore.getState().removePersistedAuth();
  if (!newAccessToken) {
    throw new Error('Refresh endpoint did not return a new access token');
  }

  if (typeof window !== 'undefined') {
    useAuthStore.getState().setTokens(newAccessToken, nextRefreshToken);
  }

  return newAccessToken;
}

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const { token, refreshToken } = readPersistedAuth();

    const isAuthEndpoint =
      config.url?.includes('/login') ||
      config.url?.includes('/register') ||
      config.url?.includes('/refresh-token');

    if (!isAuthEndpoint) {
      if (token && !isTokenExpired(token)) {
        if (!config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } else if (token && isTokenExpired(token)) {
        // Access token expired: refresh if refreshToken is valid, otherwise drop expired header & storage
        if (refreshToken && !isTokenExpired(refreshToken, 0)) {
          try {
            if (isRefreshing) {
              const queuedToken = await new Promise<string | null>((resolve, reject) => {
                pendingQueue.push({ resolve, reject });
              });
              if (queuedToken) {
                config.headers.Authorization = `Bearer ${queuedToken}`;
              }
            } else {
              isRefreshing = true;
              const freshToken = await refreshAccessToken(refreshToken);
              resolveQueue(null, freshToken);
              config.headers.Authorization = `Bearer ${freshToken}`;
            }
          } catch (err) {
            resolveQueue(err, null);
            clearExpiredAuthStorage();
            delete config.headers.Authorization;
          } finally {
            isRefreshing = false;
          }
        } else {
          clearExpiredAuthStorage();
          delete config.headers.Authorization;
        }
      }
    }

    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    const isAuthEndpoint =
      originalRequest?.url?.includes('/login') ||
      originalRequest?.url?.includes('/register') ||
      originalRequest?.url?.includes('/refresh-token');

    if (status !== 401 || !originalRequest || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    const { refreshToken } = readPersistedAuth();
    if (!refreshToken || isTokenExpired(refreshToken, 0)) {
      clearExpiredAuthStorage();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string | null>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((newAccessToken) => {
        if (newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        } else {
          delete originalRequest.headers.Authorization;
        }
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newAccessToken = await refreshAccessToken(refreshToken);
      resolveQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      resolveQueue(refreshError, null);
      clearExpiredAuthStorage();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;