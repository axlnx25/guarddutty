import { apiClient } from "@/shared/lib/apiClient";
import type { AuthUser } from "@/shared/store/authStore";

// ── Types ──────────────────────────────────────────────────

export interface LoginRequest {
  matricule: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  passwordMustChange: boolean;
  user: AuthUser;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ── Appels API ─────────────────────────────────────────────

export const authApi = {
  /**
   * POST /api/auth/login
   * Retourne le token JWT + les infos utilisateur
   * Gère : 401 INVALID_CREDENTIALS, 401 ACCOUNT_DISABLED
   */
  login: (data: LoginRequest): Promise<LoginResponse> =>
    apiClient.post<LoginResponse>("/auth/login", data),

  /**
   * PUT /api/auth/change-password
   * Obligatoire si passwordMustChange === true dans le JWT
   */
  changePassword: (data: ChangePasswordRequest): Promise<void> =>
    apiClient.put<void>("/auth/change-password", data),

  /**
   * POST /api/auth/logout
   * Invalide le token côté serveur (blacklist JWT)
   */
  logout: (): Promise<void> =>
    apiClient.post<void>("/auth/logout"),
};
