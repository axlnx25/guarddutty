import { createFileRoute, Link } from "@tanstack/react-router";
import { UserPlus, Ban, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { Avatar } from "@/shared/components/ui/Avatar";
import { SkeletonList } from "@/shared/components/ui/Skeleton";
import { useAdminUsers, useToggleAdminStatus } from "@/features/admin/hooks/useAdmin";
import { useAuthStore } from "@/shared/store/authStore";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/superadmin/admins")({
  component: () => (
    <ProtectedRoute roles={["SUPER_ADMIN"]}>
      <AppShell><AdminListPage /></AppShell>
    </ProtectedRoute>
  ),
});

function AdminListPage() {
  const { data: admins, isLoading } = useAdminUsers();
  const toggleStatus = useToggleAdminStatus();
  const currentUser  = useAuthStore((s) => s.user);

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Administrateurs</h1>
          <p className="mt-0.5 text-xs text-slate">
            {(admins ?? []).filter((a) => a.isActive).length} actifs · {(admins ?? []).filter((a) => !a.isActive).length} suspendu(s)
          </p>
        </div>
        <Link to={ROUTES.superAdminNew}>
          <Button variant="superadmin" size="sm" icon={<UserPlus className="h-4 w-4" />}>Créer</Button>
        </Link>
      </div>

      {isLoading ? (
        <SkeletonList rows={4} />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-fog">
            {(admins ?? []).map((a) => {
              const isMe = a.id === currentUser?.id;
              return (
                <li key={a.id} className={cn("flex items-center gap-3 px-4 py-3",
                  !a.isActive && "bg-rust-pale/30", isMe && "bg-superadmin-pale/20")}>
                  <Avatar nom={a.matricule} prenom="" role={a.role} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-ink">{a.matricule}</span>
                      {isMe && <span className="text-xs text-slate">(vous)</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant={a.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN"}>
                        {a.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                      </Badge>
                      {a.lastLogin && <span className="text-xs text-slate">Dernière co : {a.lastLogin}</span>}
                    </div>
                  </div>
                  <Badge variant={a.isActive ? "ACTIF" : "SUSPENDU"}>{a.isActive ? "Actif" : "Suspendu"}</Badge>
                  {!isMe && (
                    <button
                      onClick={() => toggleStatus.mutate({ id: a.id, active: !a.isActive })}
                      disabled={toggleStatus.isPending}
                      className={cn("flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                        a.isActive ? "border-rust/20 text-rust hover:bg-rust-pale" : "border-jade/20 text-jade hover:bg-jade-pale",
                      )}
                      aria-label={a.isActive ? "Suspendre" : "Réactiver"}
                    >
                      {a.isActive ? <Ban className="h-3.5 w-3.5" /> : <RefreshCcw className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
