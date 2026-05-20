export const ROUTES = {
  // Auth
  login:            "/login",
  changePassword:   "/change-password",
  accountSuspended: "/account-suspended",

  // Élève
  studentDashboard: "/student/dashboard",
  studentPlanning:  "/student/planning",
  studentHistory:   "/student/history",
  studentMessages:  "/student/messages",
  studentGuerite:   "/student/guerite",

  // Admin
  adminDashboard:     "/admin/dashboard",
  adminStudents:      "/admin/students",
  adminStudentNew:    "/admin/students/new",
  adminStudentEdit:   "/admin/students/$id/edit",
  adminStudentImport: "/admin/students/import",
  adminGroups:        "/admin/groups",
  adminGroupNew:      "/admin/groups/new",
  adminGroupEdit:     "/admin/groups/$id/edit",
  adminGroupGenerate: "/admin/groups/generate",
  adminPlanning:      "/admin/planning",
  adminPlanningDetail:"/admin/planning/$dutyId",
  adminPlanningGen:   "/admin/planning/generate",
  adminMessages:      "/admin/messages",
  adminSettings:      "/admin/settings",
  adminAudit:         "/admin/audit",
  adminExport:        "/admin/export",

  // Super Admin
  superDashboard:  "/superadmin/dashboard",
  superPromotions: "/superadmin/promotions",
  superAdmins:     "/superadmin/admins",
  superAdminNew:   "/superadmin/admins/new",
} as const;

export const ROLES = {
  ELEVE:       "ELEVE",
  ADMIN:       "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
