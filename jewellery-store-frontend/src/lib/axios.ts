import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8080';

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

function readPersistedAuth(): { token: string | null; refreshToken: string | null } {
  if (typeof window === 'undefined') {
    return { token: null, refreshToken: null };
  }

  const state = useAuthStore.getState();
  if (state.token || state.refreshToken) {
    return { token: state.token, refreshToken: state.refreshToken };
  }

  try {
    const raw = localStorage.getItem('jewellery-auth-storage');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        token: parsed?.state?.token ?? null,
        refreshToken: parsed?.state?.refreshToken ?? null,
      };
    }
  } catch {
    // ignore storage read errors
  }

  return { token: null, refreshToken: null };
}

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function resolveQueue(error: unknown, newToken: string | null) {
  pendingQueue.forEach((item) => {
    if (error) {
      item.reject(error);
    } else if (newToken) {
      item.resolve(newToken);
    }
  });
  pendingQueue = [];
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { token } = readPersistedAuth();

    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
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
    if (!refreshToken) {
      if (typeof window !== 'undefined') {
        useAuthStore.getState().clearSession();
      }
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((newAccessToken) => {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshRes = await axios.post<RefreshTokenResponse>(
        `${AUTH_BASE_URL}/refresh-token`,
        { refreshToken },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        }
      );

      const newAccessToken = refreshRes.data.token ?? refreshRes.data.accessToken;
      const nextRefreshToken = refreshRes.data.refreshToken ?? refreshToken;

      if (!newAccessToken) {
        throw new Error('Refresh endpoint did not return a new access token');
      }

      if (typeof window !== 'undefined') {
        useAuthStore.getState().setTokens(newAccessToken, nextRefreshToken);
      }

      resolveQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      resolveQueue(refreshError, null);
      if (typeof window !== 'undefined') {
        useAuthStore.getState().clearSession();
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;