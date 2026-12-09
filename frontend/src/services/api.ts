import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { z } from "zod";
import type { TokenResponse } from "../features/auth/types";
const config = z.object({ VITE_API_URL: z.url() }).parse(import.meta.env);
export const api = axios.create({
  baseURL: config.VITE_API_URL,
  timeout: 10000,
  withCredentials: true,
});
export const authApi = axios.create({
  baseURL: config.VITE_API_URL,
  timeout: 10000,
  withCredentials: true,
});
let token: string | null = null;
let refreshPromise: Promise<string> | null = null;
let generation = 0;
let onSessionLost: (() => void) | undefined;
export function setAccessToken(value: string | null) {
  token = value;
  if (!value) generation++;
}
export function setSessionLostHandler(handler?: () => void) {
  onSessionLost = handler;
}
export function renewSession(): Promise<string> {
  if (!refreshPromise) {
    const current = generation;
    const request = authApi
      .post<TokenResponse>("/auth/refresh")
      .then(({ data }) => {
        if (current !== generation) throw new Error("Sesión cancelada");
        token = data.accessToken;
        return data.accessToken;
      })
      .finally(() => {
        if (refreshPromise === request) refreshPromise = null;
      });
    refreshPromise = request;
  }
  return refreshPromise;
}
api.interceptors.request.use((request) => {
  if (token) request.headers.set("Authorization", `Bearer ${token}`);
  return request;
});
api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const request = error.config as
    (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;
  if (
    error.response?.status !== 401 ||
    !request ||
    request.retried ||
    request.url?.startsWith("/auth/change-password")
  )
    return Promise.reject(error);
  request.retried = true;
  const sentToken = request.headers.get("Authorization");
  try {
    if (!token || sentToken === `Bearer ${token}`) await renewSession();
    return await api.request(request);
  } catch (refreshError) {
    if (
      axios.isAxiosError(refreshError) &&
      [401, 403].includes(refreshError.response?.status ?? 0)
    ) {
      setAccessToken(null);
      onSessionLost?.();
    }
    return Promise.reject(refreshError);
  }
});
export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "No se pudo completar la operación.";
  const code = error.response?.status;
  if (!code) return "No se pudo conectar con el servidor.";
  if (code >= 500)
    return "El servicio no está disponible. Inténtelo nuevamente.";
  if (code === 429) return "Demasiadas solicitudes. Inténtelo más tarde.";
  const message: unknown = error.response?.data?.message;
  if (typeof message === "string" && [400, 401, 403, 404, 409].includes(code))
    return message;
  return "No se pudo completar la operación.";
}
export async function getHealth() {
  const response = await authApi.get<{ status: string; database: string }>(
    "/health",
  );
  return response.data;
}
