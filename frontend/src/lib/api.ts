import axios, { AxiosError } from "axios";
import type { ApiEnvelope } from "@/types";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
export const SITE_NAME = import.meta.env.VITE_SITE_NAME || "हरदा लाइव";

export const TOKEN_KEY = "nv_token";

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiEnvelope<unknown>>) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      const isAuthCall = error.config?.url?.includes("/auth/");
      if (!isAuthCall) {
        localStorage.removeItem(TOKEN_KEY);
        window.dispatchEvent(new Event("nv:unauthorized"));
      }
    }
    return Promise.reject(error);
  },
);

export function apiMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiEnvelope<unknown> | undefined;
    if (data?.message) return data.message;
    if (!error.response) return "सर्वर से संपर्क नहीं हो पाया। कृपया जाँचें कि बैकएंड चालू है।";
    return `अनुरोध विफल (${error.response.status})`;
  }
  return "कुछ गलत हो गया। कृपया दोबारा प्रयास करें।";
}

export async function getData<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const response = await http.get<ApiEnvelope<T>>(url, { params });
  return response.data.data;
}

export async function postData<T>(url: string, body?: unknown): Promise<T> {
  const response = await http.post<ApiEnvelope<T>>(url, body);
  return response.data.data;
}

export async function putData<T>(url: string, body?: unknown): Promise<T> {
  const response = await http.put<ApiEnvelope<T>>(url, body);
  return response.data.data;
}

export async function patchData<T>(url: string, body?: unknown): Promise<T> {
  const response = await http.patch<ApiEnvelope<T>>(url, body);
  return response.data.data;
}

export async function deleteData(url: string): Promise<void> {
  await http.delete(url);
}
