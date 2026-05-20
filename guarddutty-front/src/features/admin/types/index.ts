// Types admin — miroir des DTOs Spring Boot

export type DutyStatus = "PLANIFIEE" | "EN_COURS" | "TERMINEE" | "ANNULEE";
export type StudentStatus = "ACTIF" | "SUSPENDU";
export type Role = "ELEVE" | "ADMIN" | "SUPER_ADMIN";

// ── Promotion ──
export interface Promotion {
  id: string;
  name: string;
  code: string;
  anneeScolaire: string;
  isActive: boolean;
  studentCount: number;
  groupCount: number;
  hasConfig: boolean;
}

export interface PromotionSummary extends Promotion {
  plannedDuties: number;
  ongoingDuties: number;
  studentsWithoutGroup: number;
  currentDuty?: { groupName: string; startTime: string; endTime: string };
}

export interface CreatePromotionRequest {
  name: string;
  code: string;
  anneeScolaire: string;
}

// ── Student ──
export interface Student {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  telephone?: string;
  promotionId: string;
  promotionCode: string;
  groupId?: string;
  groupName?: string;
  statut: StudentStatus;
}

export interface CreateStudentRequest {
  matricule: string;
  nom: string;
  prenom: string;
  telephone?: string;
  promotionId: string;
  groupId?: string;
}

export interface UpdateStudentRequest {
  nom: string;
  prenom: string;
  telephone?: string;
  promotionId: string;
  statut: StudentStatus;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface StudentFilters {
  promotionId?: string;
  search?: string;
  statut?: StudentStatus | "ALL";
  groupId?: string;
  page?: number;
  size?: number;
}

// ── Group ──
export interface GroupMember {
  studentId: string;
  nom: string;
  prenom: string;
  // Pas de matricule — règle de confidentialité dans les vues groupe
}

export interface Group {
  id: string;
  promotionId: string;
  name: string;
  size: number;
  isActive: boolean;
  memberCount: number;
  members: GroupMember[];
  nextDuty?: { date: string; startTime: string; endTime: string };
  currentDuty?: { startTime: string; endTime: string };
}

export interface CreateGroupRequest {
  promotionId: string;
  name: string;
}

export interface UpdateGroupMembersRequest {
  memberIds: string[];  // IDs des étudiants (ordre définit les positions N/S)
}

export interface GenerateGroupsRequest {
  promotionId: string;
  groupSize: number;
  reset: boolean;
}

// ── Duty (Planning) ──
export interface DutyAssignment {
  studentId: string;
  nom: string;
  prenom: string;
  side: "NORTH" | "SOUTH";
  // Pas de matricule dans les vues élève — le backend gère selon le rôle appelant
}

export interface Duty {
  id: string;
  promotionId: string;
  promotionName: string;
  groupId: string;
  groupName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: DutyStatus;
  assignments: DutyAssignment[];
}

export interface DutyFilters {
  promotionId?: string;
  status?: DutyStatus | "ALL";
  from?: string;
  to?: string;
}

export interface GeneratePlanningRequest {
  promotionId: string;
  fromDate: string;
  forceOverwrite: boolean;
}

// ── Settings ──
export interface SystemSettings {
  id: string;
  promotionId: string;
  startHour: string;
  endHour: string;
  /** Durée d'un créneau, en heures. */
  slotDuration: number;
  groupSize: number;
  alertDelay: number;
  planningDays: number;
}

export interface UpdateSettingsRequest {
  startHour: string;
  endHour: string;
  /** Durée d'un créneau, en heures. */
  slotDuration: number;
  groupSize: number;
  alertDelay: number;
  planningDays: number;
}

// ── Admin Users ──
export interface AdminUser {
  id: string;
  matricule: string;
  role: "ADMIN" | "SUPER_ADMIN";
  isActive: boolean;
  lastLogin?: string;
}

export interface CreateAdminUserRequest {
  matricule: string;
  role: "ADMIN";
}

export interface CreateAdminUserResponse {
  user: AdminUser;
  temporaryPassword: string;  // Affiché une seule fois
}

// ── Audit ──
export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  performedBy: string;
  ipAddress?: string;
  details: Record<string, unknown>;
  createdAt: string;
}

// ── Import ──
export interface ImportResult {
  totalRows: number;
  successRows: number;
  failedRows: number;
  duplicateRows: number;
  errors: { line: number; field: string; message: string }[];
}
