import type { ApiErrorBody, ApiResponse, ListResponse } from '@crm/contracts';
import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';
export const TOKEN_KEY = 'ttp_crm_token';
export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code = 'NETWORK_ERROR',
    public readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<ApiErrorBody>(error)) {
      const status = error.response?.status ?? 0;
      if (status === 401 && !window.location.pathname.startsWith('/login'))
        localStorage.removeItem(TOKEN_KEY);
      return Promise.reject(
        new ApiClientError(
          status,
          error.response?.data?.error?.message || error.message,
          error.response?.data?.error?.code,
          error.response?.data?.error?.details,
        ),
      );
    }
    return Promise.reject(error instanceof Error ? error : new Error('Something went wrong'));
  },
);
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  return (await client.request<ApiResponse<T>>(config)).data.data;
}
export async function list<T>(url: string, params?: object): Promise<T[]> {
  return (await client.get<ListResponse<T>>(url, { params })).data.data;
}
export async function remove(url: string): Promise<void> {
  await client.delete(url);
}
export function errorMessage(error: unknown, fallback = 'Something went wrong') {
  return error instanceof Error ? error.message : fallback;
}
