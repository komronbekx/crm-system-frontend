import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api/v1";

export const TOKEN_KEYS = {
  ACCESS: "crm_access_token",
  REFRESH: "crm_refresh_token",
} as const;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEYS.ACCESS);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let queue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function flushQueue(error: unknown, token: string | null): void {
  for (const item of queue) {
    if (error) item.reject(error);
    else if (token) item.resolve(token);
  }
  queue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    if (!original) return Promise.reject(error);

    const isAuthUrl =
      original.url?.includes("/auth/login/") ||
      original.url?.includes("/auth/refresh/");

    if (error.response?.status === 401 && !original._retry && !isAuthUrl) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          queue.push({ resolve, reject });
        }).then((newToken) => {
          original.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      const refresh = localStorage.getItem(TOKEN_KEYS.REFRESH);
      if (!refresh) {
        isRefreshing = false;
        localStorage.removeItem(TOKEN_KEYS.ACCESS);
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const res = await axios.post<{ access: string; refresh?: string }>(
          `${API_BASE_URL}/auth/refresh/`,
          { refresh },
        );
        localStorage.setItem(TOKEN_KEYS.ACCESS, res.data.access);
        if (res.data.refresh) {
          localStorage.setItem(TOKEN_KEYS.REFRESH, res.data.refresh);
        }
        flushQueue(null, res.data.access);
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return apiClient(original);
      } catch (refreshErr) {
        flushQueue(refreshErr, null);
        localStorage.removeItem(TOKEN_KEYS.ACCESS);
        localStorage.removeItem(TOKEN_KEYS.REFRESH);
        window.location.href = "/login";
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
