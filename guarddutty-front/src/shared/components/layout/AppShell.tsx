import { type ReactNode, useState, useRef, useEffect } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { authApi } from "@/features/auth/api/auth.api";
import type { AuthUser } from "@/shared/store/authStore";
import { useUnreadCount } from "@/features/portal/hooks/usePortal";
import {
  Bell, Home, Calendar, History, MessageSquare, Building2,
  LayoutDashboard, Users, Settings, FileText, Upload,
  Download, Shield, UserCog, LogOut, Menu, X,
} from "lucide-react";
import { Avatar } from "@/shared/components/ui/Avatar";
import { Brand } from "@/shared/components/layout/Brand";
import { useAuthStore } from "@/shared/store/authStore";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

// ── Navigation par rôle ────────────────────────────────────

const ELEVE_NAV = [
  { to: ROUTES.studentDashboard, label: "Accueil",    icon: Home },
  { to: ROUTES.studentPlanning,  label: "Planning",   icon: Calendar },
  { to: ROUTES.studentHistory,   label: "Historique", icon: History },
  { to: ROUTES.studentMessages,  label: "Messages",   icon: MessageSquare },
  { to: ROUTES.studentGuerite,   label: "Permanence", icon: Building2 },
] as const;

const ADMIN_NAV_SIDEBAR = [
  { label: "", items: [
    { to: ROUTES.adminDashboard,  label: "Dashboard",     icon: LayoutDashboard },
    { to: ROUTES.adminStudents,   label: "Élèves",        icon: Users },
    { to: ROUTES.adminPlanning,   label: "Planning",      icon: Calendar },
    { to: ROUTES.adminMessages,   label: "Messages",      icon: MessageSquare },
  ]},
  { label: "Gestion", items: [
    { to: ROUTES.adminGroups,         label: "Groupes",        icon: Shield },
    { to: ROUTES.adminStudentImport,  label: "Import",         icon: Upload },
    { to: ROUTES.adminExport,         label: "Export",         icon: Download },
    { to: ROUTES.adminSettings,       label: "Configuration",  icon: Settings },
  ]},
  { label: "Traçabilité", items: [
    { to: ROUTES.adminAudit, label: "Audit", icon: FileText },
  ]},
];

// Bottom nav mobile — 5 items principaux
const ADMIN_NAV_BOTTOM = [
  { to: ROUTES.adminDashboard, label: "Dashboard", icon: LayoutDashboard },
  { to: ROUTES.adminStudents,  label: "Élèves",    icon: Users },
  { to: ROUTES.adminPlanning,  label: "Planning",  icon: Calendar },
  { to: ROUTES.adminGroups,    label: "Groupes",   icon: Shield },
  { to: ROUTES.adminMessages,  label: "Messages",  icon: MessageSquare },
] as const;

const SUPERADMIN_NAV_SIDEBAR = [
  { label: "Vue globale", items: [
    { to: ROUTES.superDashboard,  label: "Dashboard",        icon: LayoutDashboard },
    { to: ROUTES.superPromotions, label: "Promotions",       icon: Users },
    { to: ROUTES.superAdmins,     label: "Administrateurs",  icon: UserCog },
    { to: ROUTES.adminAudit,      label: "Audit global",     icon: FileText },
  ]},
  { label: "Administration", items: [
    { to: ROUTES.adminStudents,  label: "Élèves",        icon: Users },
    { to: ROUTES.adminPlanning,  label: "Planning",      icon: Calendar },
    { to: ROUTES.adminSettings,  label: "Configuration", icon: Settings },
  ]},
];

const SUPERADMIN_NAV_BOTTOM = [
  { to: ROUTES.superDashboard,  label: "Global",  icon: LayoutDashboard },
  { to: ROUTES.superPromotions, label: "Promos",  icon: Users },
  { to: ROUTES.superAdmins,     label: "Admins",  icon: UserCog },
  { to: ROUTES.adminAudit,      label: "Audit",   icon: FileText },
] as const;

function HeaderUserMenu({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const roleLabel =
    user.role === "SUPER_ADMIN" ? "Super administrateur"
      : user.role === "ADMIN" ? "Administrateur"
      : "Élève";

  return (
    <div ref={ref} className="relative md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full ring-2 ring-transparent focus:outline-none focus-visible:ring-white/40"
        aria-label="Menu du compte"
        aria-expanded={open}
      >
        <Avatar nom={user.nom} prenom={user.prenom} role={user.role} size="sm" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-fog bg-white shadow-lg"
          role="menu"
        >
          <div className="border-b border-fog px-4 py-3">
            <p className="text-sm font-medium text-navy-deep">
              {user.prenom} {user.nom}
            </p>
            <p className="text-xs text-slate">{roleLabel}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => { setOpen(false); onLogout(); }}
            className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-medium text-rust transition-colors hover:bg-rust-pale"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}

function StudentNotificationBell() {
  const { data: unreadCount = 0 } = useUnreadCount();
  return (
    <Link
      to={ROUTES.studentMessages}
      className="relative rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
      aria-label="Notifications"
    >
      <Bell className="h-5 w-5" />
      {unreadCount > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rust px-1 text-[10px] font-bold text-white ring-2 ring-navy-deep">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Link>
  );
}

// ── Drawer mobile ──────────────────────────────────────────

function MobileDrawer({
  open,
  onClose,
  sidebarSections,
  bottomNav,
  isSuper,
  onLogout,
  path,
}: {
  open: boolean;
  onClose: () => void;
  sidebarSections: typeof ADMIN_NAV_SIDEBAR | typeof SUPERADMIN_NAV_SIDEBAR | null;
  bottomNav: readonly { to: string; label: string; icon: React.ElementType }[];
  isSuper: boolean;
  onLogout: () => void;
  path: string;
}) {
  const bg = isSuper ? "bg-superadmin-deep" : "bg-navy-deep";

  // fermer avec Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity md:hidden",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        onClick={onClose}
        aria-hidden
      />

      {/* Panel */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col transition-transform duration-300 ease-out md:hidden",
          bg,
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Header drawer */}
        <div className="flex h-[52px] items-center justify-between px-4">
          <Brand size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {sidebarSections?.map((section) => (
            <div key={section.label} className="mb-4">
              {section.label && (
                <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                  {section.label}
                </p>
              )}
              {section.items.map((item) => (
                <SidebarLink
                  key={item.to}
                  item={item}
                  path={path}
                  isSuper={isSuper}
                  onClick={onClose}
                />
              ))}
            </div>
          ))}

          {/* Configuration — lien direct visible dans le drawer */}
          {!isSuper && (
            <div className="mt-2 border-t border-white/10 pt-3">
              <SidebarLink
                item={{ to: ROUTES.adminSettings, label: "Configuration", icon: Settings }}
                path={path}
                isSuper={false}
                onClick={onClose}
              />
            </div>
          )}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Déconnexion
          </button>
        </div>
      </div>
    </>
  );
}

// ── AppShell ───────────────────────────────────────────────

export function AppShell({ children }: { children: ReactNode }) {
  const user     = useAuthStore((s) => s.user);
  const logout   = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const path     = useRouterState({ select: (r) => r.location.pathname });
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Fermer le drawer à chaque changement de route
  useEffect(() => { setDrawerOpen(false); }, [path]);

  async function handleLogout() {
    try { await authApi.logout(); } catch { /* déconnexion locale */ }
    logout();
    navigate({ to: ROUTES.login });
  }

  const isSuper = user?.role === "SUPER_ADMIN";
  const isAdmin = user?.role === "ADMIN";
  const isEleve = user?.role === "ELEVE";

  const headerBg  = isSuper ? "bg-superadmin"      : "bg-navy-deep";
  const sidebarBg = isSuper ? "bg-superadmin-deep" : "bg-navy-deep";

  const sidebarSections = isSuper ? SUPERADMIN_NAV_SIDEBAR
                        : isAdmin ? ADMIN_NAV_SIDEBAR
                        : null;

  const bottomNav = isSuper ? SUPERADMIN_NAV_BOTTOM
                  : isAdmin ? ADMIN_NAV_BOTTOM
                  : ELEVE_NAV;

  return (
    <div className="min-h-screen bg-navy-mist text-ink">

      {/* Drawer mobile */}
      {(isAdmin || isSuper) && (
        <MobileDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          sidebarSections={sidebarSections}
          bottomNav={bottomNav}
          isSuper={isSuper}
          onLogout={handleLogout}
          path={path}
        />
      )}

      {/* ── Navbar top ─────────────────────────────────────── */}
      <header
        className={cn(
          "sticky top-0 z-30 flex h-[52px] items-center justify-between px-4 md:pl-[236px] md:pr-6",
          headerBg,
        )}
      >
        {/* Mobile gauche : hamburger (admin/superadmin) ou logo (élève) */}
        <div className="flex items-center gap-3 md:hidden">
          {(isAdmin || isSuper) ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          ) : null}
          <Brand size="sm" />
        </div>

        <div className="hidden md:block text-xs uppercase tracking-widest text-white/60">
          Gestion Permanence · Douanes BF
          {isSuper && (
            <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px]">Super Admin</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isEleve ? (
            <StudentNotificationBell />
          ) : (
            <Link
              to={ROUTES.adminMessages}
              className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Messages"
            >
              <Bell className="h-5 w-5" />
            </Link>
          )}
          {user && (
            <>
              <HeaderUserMenu user={user} onLogout={handleLogout} />
              <Avatar
                nom={user.nom}
                prenom={user.prenom}
                role={user.role}
                size="sm"
                className="hidden md:flex"
              />
            </>
          )}
        </div>
      </header>

      {/* ── Sidebar desktop ─────────────────────────────────── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col border-r border-white/10 md:flex",
          sidebarBg,
        )}
      >
        <div className="flex h-[52px] items-center px-5">
          <Brand size="sm" />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {isEleve && ELEVE_NAV.map((item) => (
            <SidebarLink key={item.to} item={item} path={path} isSuper={false} />
          ))}
          {sidebarSections?.map((section) => (
            <div key={section.label} className="mb-4">
              {section.label && (
                <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                  {section.label}
                </p>
              )}
              {section.items.map((item) => (
                <SidebarLink key={item.to} item={item} path={path} isSuper={isSuper} />
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Contenu principal ───────────────────────────────── */}
      <main className="pb-24 md:pb-8 md:pl-[220px]">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>

      {/* ── Bottom nav mobile — 5 onglets fixes ─────────────── */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid border-t border-fog bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
        style={{ gridTemplateColumns: `repeat(${bottomNav.length}, 1fr)` }}
      >
        {(bottomNav as readonly { to: string; label: string; icon: React.ElementType }[]).map((item) => {
          const active = path === item.to || path.startsWith(item.to + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium",
                active ? "text-navy-base" : "text-slate",
              )}
            >
              <Icon className={cn("h-[22px] w-[22px]", active && "text-navy-base")} />
              <span className="truncate w-full text-center px-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function SidebarLink({
  item,
  path,
  isSuper,
  onClick,
}: {
  item: { to: string; label: string; icon: React.ElementType };
  path: string;
  isSuper: boolean;
  onClick?: () => void;
}) {
  const active = path === item.to || path.startsWith(item.to + "/");
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors mb-0.5",
        active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
      )}
    >
      {active && (
        <span className={cn(
          "absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r",
          isSuper ? "bg-white" : "bg-gold",
        )} />
      )}
      <Icon className="h-[18px] w-[18px]" />
      <span>{item.label}</span>
    </Link>
  );
}
