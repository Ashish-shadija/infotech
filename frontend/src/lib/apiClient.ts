import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

// ── Base config ───────────────────────────────────────────────────────────────
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10_000,
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: normalize errors ───────────────────────────────────
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<{ error: { message: string; code: string } }>) => {
    if (error.response?.status === 401) {
      // Clear stale auth and redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    // Re-throw with normalized structure
    const apiError = error.response?.data?.error;
    return Promise.reject(
      apiError ?? { message: error.message, code: 'NETWORK_ERROR' },
    );
  },
);

// ── Typed helper wrappers ─────────────────────────────────────────────────────

/** GET single object → returns response.data.data */
export const getOne = async <T>(url: string): Promise<T> => {
  const res = await apiClient.get<{ data: T }>(url);
  return res.data.data;
};

/** GET paginated list → returns { data, meta } */
export const getList = async <T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<{ data: T[]; meta: { page: number; pageSize: number; total: number } }> => {
  const res = await apiClient.get<{
    data: T[];
    meta: { page: number; pageSize: number; total: number };
  }>(url, { params });
  return res.data;
};

/** POST → returns response.data.data */
export const post = async <T, B = unknown>(url: string, body: B): Promise<T> => {
  const res = await apiClient.post<{ data: T }>(url, body);
  return res.data.data;
};

/** PUT → returns response.data.data */
export const put = async <T, B = unknown>(url: string, body: B): Promise<T> => {
  const res = await apiClient.put<{ data: T }>(url, body);
  return res.data.data;
};

/** DELETE → returns response.data.data */
export const del = async <T>(url: string): Promise<T> => {
  const res = await apiClient.delete<{ data: T }>(url);
  return res.data.data;
};

export default apiClient;