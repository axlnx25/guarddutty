import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Shield, Radio, ChevronRight } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { KpiCard, KpiGrid } from "@/shared/components/ui/KpiCard";
import { SkeletonCard } from "@/shared/components/ui/Skeleton";
import { usePromotions, useAdminUsers, usePromotionSummary, useAuditLogs } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/superadmin/dashboard")({
  component: () => (
    <ProtectedRoute roles={["SUPER_ADMIN"]}>
      <AppShell><SuperAdminDashboard /></AppShell>
    </ProtectedRoute>
  ),
});

function SuperAdminDashboard() {
  const { data: promotions, isLoading } = usePromotions();
  const { data: adminUsers } = useAdminUsers();
  const { data: logs }       = useAuditLogs({});

  const firstActivePromoId = (promotions ?? []).find((p) => p.isActive)?.id ?? "";
  const { data: firstSummary } = usePromotionSummary(firstActivePromoId);

  const totalStudents   = (promotions ?? []).reduce((a, p) => a + p.studentCount, 0);
  const activeAdmins    = (adminUsers ?? []).filter((a) => a.isActive).length;
  const activePromos    = (promotions ?? []).filter((p) => p.isActive).length;
  const enCours         = firstSummary?.ongoingDuties ?? 0;

  if (isLoading) {
    return <div className="space-y-4">{Array.from({length:5}).map((_,i)=><SkeletonCard key={i}/>)}</div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate">Super Admin · Vue globale</p>
        <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-navy-deep">Tableau de bord</h1>
      </div>

      <KpiGrid>
        <KpiCard label="Élèves total"       value={totalStudents} sub={`${activePromos} promotions`} accent="navy"  icon={Users} />
        <KpiCard label="Administrateurs"    value={activeAdmins}  sub="actifs"                       accent="jade"  icon={Shield} />
        <KpiCard label="Promotions actives" value={activePromos}  sub="en cours d'année"             accent="gold"  icon={Users} />
        <KpiCard label="En permanence"      value={enCours}       sub="en ce moment"                 accent={enCours > 0 ? "jade" : "navy"} icon={Radio} />
      </KpiGrid>

      <div className="space-y-2">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate">Promotions actives</h2>
        {(promotions ?? []).filter((p) => p.isActive).map((p) => (
          <Card key={p.id} className="overflow-hidden">
            <div className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gold-pale font-bold text-gold text-sm">
                {p.code.slice(-2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-navy-deep">{p.name}</span>
                  <Badge variant="ACTIF">Active</Badge>
                </div>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {[{ v: p.studentCount, l: "élèves" }, { v: p.groupCount, l: "groupes" }].map((s) => (
                    <div key={s.l} className="rounded-md bg-navy-mist px-2 py-1 text-center">
                      <div className="text-sm font-semibold text-navy-deep">{s.v}</div>
                      <div className="text-[10px] text-slate">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <Link to={ROUTES.superPromotions}>
                <ChevronRight className="h-5 w-5 text-slate hover:text-navy-base" />
              </Link>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Activité récente</h2>
          <div className="space-y-2">
            {(logs ?? []).slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center gap-3 text-sm">
                <span className="h-2 w-2 flex-shrink-0 rounded-full bg-navy-base" />
                <span className="flex-1 text-ink">{log.action}</span>
                <span className="text-xs text-slate font-mono">{log.performedBy}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
