import { apiClient } from "@/shared/lib/apiClient";
import type {
  Promotion, PromotionSummary, CreatePromotionRequest,
  Student, CreateStudentRequest, UpdateStudentRequest,
  PagedResponse, StudentFilters,
  Group, CreateGroupRequest, UpdateGroupMembersRequest, GenerateGroupsRequest,
  Duty, DutyFilters, GeneratePlanningRequest,
  SystemSettings, UpdateSettingsRequest,
  AdminUser, CreateAdminUserRequest, CreateAdminUserResponse,
  AuditLog, ImportResult,
} from "../types";

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "" && v !== "ALL")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  return q ? `?${q}` : "";
}

// ── Promotions ─────────────────────────────────────────────

export const promotionsApi = {
  getAll: (): Promise<Promotion[]> =>
    apiClient.get<Promotion[]>("/promotions"),

  getSummary: (id: string): Promise<PromotionSummary> =>
    apiClient.get<PromotionSummary>(`/promotions/${id}/summary`),

  create: (data: CreatePromotionRequest): Promise<Promotion> =>
    apiClient.post<Promotion>("/promotions", data),

  update: (id: string, data: Partial<CreatePromotionRequest>): Promise<Promotion> =>
    apiClient.put<Promotion>(`/promotions/${id}`, data),
};

// ── Students ───────────────────────────────────────────────

export const studentsApi = {
  /**
   * GET /api/students?promotionId=&search=&statut=&page=&size=
   */
  getAll: (filters: StudentFilters = {}): Promise<PagedResponse<Student>> => {
    const { statut, ...rest } = filters;
    const params = { ...rest, ...(statut && statut !== "ALL" ? { statut } : {}) };
    return apiClient.get<PagedResponse<Student>>(`/students${buildQuery(params)}`);
  },

  getById: (id: string): Promise<Student> =>
    apiClient.get<Student>(`/students/${id}`),

  create: (data: CreateStudentRequest): Promise<Student> =>
    apiClient.post<Student>("/students", data),

  update: (id: string, data: UpdateStudentRequest): Promise<Student> =>
    apiClient.put<Student>(`/students/${id}`, data),

  /** PATCH /api/students/{id}/status */
  suspend: (id: string): Promise<Student> =>
    apiClient.patch<Student>(`/students/${id}/status`, { statut: "SUSPENDU" }),

  reactivate: (id: string): Promise<Student> =>
    apiClient.patch<Student>(`/students/${id}/status`, { statut: "ACTIF" }),

  /**
   * POST /api/students/import (multipart/form-data)
   * Champs : file (xlsx), promotionId, overwrite (boolean)
   */
  import: (file: File, promotionId: string, overwrite: boolean): Promise<ImportResult> => {
    const form = new FormData();
    form.append("file", file);
    form.append("promotionId", promotionId);
    form.append("overwrite", String(overwrite));
    return apiClient.postForm<ImportResult>("/students/import", form);
  },

  /**
   * GET /api/students/import/template
   * Téléchargement du modèle Excel — retourne un Blob
   */
  downloadTemplate: async (): Promise<void> => {
    const token = (await import("@/shared/store/authStore"))
      .useAuthStore.getState().accessToken;
    const res = await fetch(
      `${import.meta.env.VITE_API_URL ?? "http://localhost:8080/api"}/students/import/template`,
      { headers: token ? { Authorization: `Bearer ${token}` } : {} },
    );
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "modele_import_eleves.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  },
};

// ── Groups ─────────────────────────────────────────────────

export const groupsApi = {
  getAll: (promotionId?: string): Promise<Group[]> =>
    apiClient.get<Group[]>(`/groups${buildQuery({ promotionId })}`),

  getById: (id: string): Promise<Group> =>
    apiClient.get<Group>(`/groups/${id}`),

  create: (data: CreateGroupRequest): Promise<Group> =>
    apiClient.post<Group>("/groups", data),

  updateMembers: (id: string, data: UpdateGroupMembersRequest): Promise<Group> =>
    apiClient.put<Group>(`/groups/${id}`, data),

  delete: (id: string): Promise<void> =>
    apiClient.delete<void>(`/groups/${id}`),

  /**
   * POST /api/groups/generate
   * Génère automatiquement les groupes pour une promotion.
   * Déclenche aussi un recalcul des side_assignments futurs.
   */
  generate: (data: GenerateGroupsRequest): Promise<{ groupsCreated: number }> =>
    apiClient.post<{ groupsCreated: number }>("/groups/generate", data),
};

// ── Planning ───────────────────────────────────────────────

export const planningApi = {
  /**
   * GET /api/planning?promotionId=&status=&from=&to=
   */
  getAll: (filters: DutyFilters = {}): Promise<Duty[]> => {
    const { status, ...rest } = filters;
    const params = { ...rest, ...(status && status !== "ALL" ? { status } : {}) };
    return apiClient.get<Duty[]>(`/planning${buildQuery(params)}`);
  },

  getById: (id: string): Promise<Duty> =>
    apiClient.get<Duty>(`/planning/${id}`),

  /**
   * POST /api/planning/generate
   * Génère le planning pour une promotion.
   * Déclenche régénération et recalcul N/S.
   */
  generate: (data: GeneratePlanningRequest): Promise<{ dutiesCreated: number }> =>
    apiClient.post<{ dutiesCreated: number }>("/planning/generate", data),

  /**
   * POST /api/planning/generate-all
   * Génère pour toutes les promotions actives.
   */
  generateAll: (): Promise<{ dutiesCreated: number }> =>
    apiClient.post<{ dutiesCreated: number }>("/planning/generate-all"),

  /**
   * PUT /api/planning/:id/cancel
   * Annule un créneau PLANIFIEE uniquement.
   * Les créneaux EN_COURS, TERMINEE ne peuvent pas être annulés.
   */
  cancel: (id: string): Promise<void> =>
    apiClient.put<void>(`/planning/${id}/cancel`),
};

// ── Settings ───────────────────────────────────────────────

export const settingsApi = {
  getByPromotion: (promotionId: string): Promise<SystemSettings> =>
    apiClient.get<SystemSettings>(`/settings${buildQuery({ promotionId })}`),

  /**
   * PUT /api/settings?promotionId=
   * Toute modification déclenche automatiquement une régénération du planning.
   */
  update: (promotionId: string, data: UpdateSettingsRequest): Promise<SystemSettings> =>
    apiClient.put<SystemSettings>(`/settings${buildQuery({ promotionId })}`, data),
};

// ── Admin Users (Super Admin only) ─────────────────────────

export const adminUsersApi = {
  getAll: (): Promise<AdminUser[]> =>
    apiClient.get<AdminUser[]>("/admin/users"),

  create: (data: CreateAdminUserRequest): Promise<CreateAdminUserResponse> =>
    apiClient.post<CreateAdminUserResponse>("/admin/users", data),

  updateRole: (id: string, role: "ADMIN" | "SUPER_ADMIN"): Promise<AdminUser> =>
    apiClient.put<AdminUser>(`/admin/users/${id}/role`, { role }),

  deactivate: (id: string): Promise<void> =>
    apiClient.put<void>(`/admin/users/${id}`, { isActive: false }),

  reactivate: (id: string): Promise<void> =>
    apiClient.put<void>(`/admin/users/${id}`, { isActive: true }),
};

// ── Audit ──────────────────────────────────────────────────

export const auditApi = {
  getAll: (params: { action?: string; userId?: string; from?: string; to?: string } = {}): Promise<AuditLog[]> =>
    apiClient.get<AuditLog[]>(`/admin/audit-logs${buildQuery(params)}`),
};

// ── Export ─────────────────────────────────────────────────

export const exportApi = {
  /**
   * GET /api/export/{type}?format=xlsx|pdf|csv&promotionId=&from=&to=
   * Déclenche le téléchargement côté client.
   */
  download: async (
    type: "students" | "planning" | "audit",
    format: "xlsx" | "pdf" | "csv",
    params: { promotionId?: string; from?: string; to?: string } = {},
  ): Promise<void> => {
    const token = (await import("@/shared/store/authStore"))
      .useAuthStore.getState().accessToken;
    const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";
    const query   = buildQuery({ format, ...params });
    const res     = await fetch(`${baseUrl}/export/${type}${query}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`Export échoué : ${res.status}`);
    const blob     = await res.blob();
    const url      = URL.createObjectURL(blob);
    const a        = document.createElement("a");
    a.href         = url;
    a.download     = `${type}_export.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
