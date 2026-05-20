import { useAuthStore } from "@/shared/store/authStore";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    field?: string;
  };
  timestamp: string;
}

export class ApiException extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiException";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // 401 → logout automatique
  if (res.status === 401) {
    useAuthStore.getState().logout();
    throw new ApiException("TOKEN_EXPIRED", "Session expirée", 401);
  }

  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.success) {
    const err = body as ApiError;
    throw new ApiException(
      err?.error?.code ?? "UNKNOWN_ERROR",
      err?.error?.message ?? "Une erreur est survenue",
      res.status,
    );
  }

  return (body as ApiResponse<T>).data;
}

export const apiClient = {
  get:    <T>(path: string) => request<T>(path),
  post:   <T>(path: string, data?: unknown) =>
            request<T>(path, { method: "POST", body: JSON.stringify(data) }),
  put:    <T>(path: string, data?: unknown) =>
            request<T>(path, { method: "PUT", body: JSON.stringify(data) }),
  patch:  <T>(path: string, data?: unknown) =>
            request<T>(path, { method: "PATCH", body: JSON.stringify(data) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  // Multipart pour les imports Excel
  postForm: <T>(path: string, form: FormData) =>
    request<T>(path, {
      method: "POST",
      body: form,
      headers: {}, // Laisser le browser définir le boundary
    }),
};
