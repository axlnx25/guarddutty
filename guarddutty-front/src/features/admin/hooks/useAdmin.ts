import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  promotionsApi, studentsApi, groupsApi,
  planningApi, settingsApi, adminUsersApi, auditApi,
} from "../api/admin.api";
import { notificationsApi } from "@/features/notifications/api/notifications.api";
import type {
  StudentFilters, CreateStudentRequest, UpdateStudentRequest,
  CreateGroupRequest, UpdateGroupMembersRequest, GenerateGroupsRequest,
  DutyFilters, GeneratePlanningRequest,
  UpdateSettingsRequest, CreateAdminUserRequest, CreatePromotionRequest,
} from "../types";

// ── Query keys ─────────────────────────────────────────────

export const adminKeys = {
  promotions:       ["admin", "promotions"]                   as const,
  promotionSummary: (id: string) => ["admin", "promotions", id, "summary"] as const,
  students:         (f?: StudentFilters) => ["admin", "students", f ?? {}]  as const,
  student:          (id: string) => ["admin", "students", id]               as const,
  groups:           (promoId?: string) => ["admin", "groups", promoId ?? ""]as const,
  group:            (id: string) => ["admin", "groups", id]                 as const,
  duties:           (f?: DutyFilters) => ["admin", "duties", f ?? {}]       as const,
  duty:             (id: string) => ["admin", "duties", id]                 as const,
  settings:         (promoId: string) => ["admin", "settings", promoId]     as const,
  adminUsers:       ["admin", "users"]                        as const,
  audit:            ["admin", "audit"]                        as const,
};

// ── Promotions ─────────────────────────────────────────────

export function usePromotions() {
  return useQuery({
    queryKey: adminKeys.promotions,
    queryFn:  promotionsApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePromotionSummary(id: string) {
  return useQuery({
    queryKey: adminKeys.promotionSummary(id),
    queryFn:  () => promotionsApi.getSummary(id),
    staleTime: 30_000,
    enabled: !!id,
  });
}

export function useCreatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromotionRequest) => promotionsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.promotions });
      toast.success("Promotion créée avec succès");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Students ───────────────────────────────────────────────

export function useStudents(filters: StudentFilters = {}) {
  return useQuery({
    queryKey: adminKeys.students(filters),
    queryFn:  () => studentsApi.getAll(filters),
    staleTime: 60_000,
    placeholderData: (prev) => prev,  // garde les données précédentes pendant le chargement
  });
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: adminKeys.student(id),
    queryFn:  () => studentsApi.getById(id),
    enabled:  !!id,
  });
}

export function useCreateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStudentRequest) => studentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success("Élève créé avec succès");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStudentRequest }) =>
      studentsApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: adminKeys.student(id) });
      qc.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success("Élève modifié");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useToggleStudentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, statut }: { id: string; statut: "ACTIF" | "SUSPENDU" }) =>
      statut === "SUSPENDU" ? studentsApi.suspend(id) : studentsApi.reactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success("Statut mis à jour");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useImportStudents() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, promotionId, overwrite }: { file: File; promotionId: string; overwrite: boolean }) =>
      studentsApi.import(file, promotionId, overwrite),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success(`${result.successRows} élèves importés · ${result.failedRows} erreurs`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Groups ─────────────────────────────────────────────────

export function useGroups(promotionId?: string) {
  return useQuery({
    queryKey: adminKeys.groups(promotionId),
    queryFn:  () => groupsApi.getAll(promotionId),
    staleTime: 60_000,
    enabled: !!promotionId,
  });
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: adminKeys.group(id),
    queryFn:  () => groupsApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateGroupRequest) => groupsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "groups"] });
      toast.success("Groupe créé");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateGroupMembers() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGroupMembersRequest }) =>
      groupsApi.updateMembers(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: adminKeys.group(id) });
      qc.invalidateQueries({ queryKey: ["admin", "groups"] });
      // Les side_assignments futurs sont recalculés côté backend
      qc.invalidateQueries({ queryKey: ["admin", "duties"] });
      toast.success("Membres mis à jour · planification N/S recalculée");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => groupsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "groups"] });
      toast.success("Groupe supprimé");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useGenerateGroups() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: GenerateGroupsRequest) => groupsApi.generate(data),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["admin", "groups"] });
      qc.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success(`${result.groupsCreated} groupes créés`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Planning ───────────────────────────────────────────────

export function useDuties(filters: DutyFilters = {}) {
  return useQuery({
    queryKey: adminKeys.duties(filters),
    queryFn:  () => planningApi.getAll(filters),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
    enabled: !!filters.promotionId,
  });
}

export function useDuty(id: string) {
  return useQuery({
    queryKey: adminKeys.duty(id),
    queryFn:  () => planningApi.getById(id),
    enabled: !!id,
  });
}

export function useGeneratePlanning() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: GeneratePlanningRequest) => planningApi.generate(data),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["admin", "duties"] });
      toast.success(`Planning généré — ${result.dutiesCreated} créneaux`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCancelDuty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => planningApi.cancel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "duties"] });
      toast.success("Créneau annulé");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Settings ───────────────────────────────────────────────

export function useSettings(promotionId: string) {
  return useQuery({
    queryKey: adminKeys.settings(promotionId),
    queryFn:  () => settingsApi.getByPromotion(promotionId),
    enabled: !!promotionId,
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ promotionId, data }: { promotionId: string; data: UpdateSettingsRequest }) =>
      settingsApi.update(promotionId, data),
    onSuccess: (_, { promotionId }) => {
      qc.invalidateQueries({ queryKey: adminKeys.settings(promotionId) });
      // La modif de settings régénère le planning → invalider
      qc.invalidateQueries({ queryKey: ["admin", "duties"] });
      toast.success("Configuration sauvegardée · planning régénéré");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Notifications admin ────────────────────────────────────

export function useSendNotification() {
  return useMutation({
    mutationFn: notificationsApi.send,
    onSuccess: () => toast.success("Message envoyé"),
    onError:   (e: Error) => toast.error(e.message),
  });
}

// ── Admin Users (Super Admin) ──────────────────────────────

export function useAdminUsers() {
  return useQuery({
    queryKey: adminKeys.adminUsers,
    queryFn:  adminUsersApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAdminUserRequest) => adminUsersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.adminUsers });
      // Ne pas afficher de toast ici — la page affiche le mot de passe provisoire
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useToggleAdminStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      active ? adminUsersApi.reactivate(id) : adminUsersApi.deactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.adminUsers });
      toast.success("Statut administrateur mis à jour");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// ── Audit ──────────────────────────────────────────────────

export function useAuditLogs(params: { action?: string; userId?: string } = {}) {
  return useQuery({
    queryKey: [...adminKeys.audit, params],
    queryFn:  () => auditApi.getAll(params),
    staleTime: 60_000,
  });
}
