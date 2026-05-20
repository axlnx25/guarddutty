import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Shield, AlertTriangle, Radio, Plus, Upload, RefreshCcw, ChevronRight } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { LinkButton } from "@/shared/components/ui/LinkButton";
import { KpiCard, KpiGrid } from "@/shared/components/ui/KpiCard";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { Skeleton, SkeletonCard } from "@/shared/components/ui/Skeleton";
import { usePromotions, usePromotionSummary, useDuties } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/dashboard")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><AdminDashboard /></AppShell>
    </ProtectedRoute>
  ),
});

function AdminDashboard() {
  const [activePromo, setActivePromo] = useState<string | null>(null);

  const { data: promotions, isLoading: loadingPromos } = usePromotions();
  const { data: summary, isLoading: loadingSummary } = usePromotionSummary(activePromo ?? "");
  const { data: duties } = useDuties({ promotionId: activePromo ?? undefined });

  const todayDuties = (duties ?? []).filter((d) => {
    const today = new Date().toISOString().slice(0, 10);
    return d.date === today;
  });

  const totalStudents = activePromo
    ? (summary?.studentCount ?? 0)
    : (promotions ?? []).reduce((a, p) => a + p.studentCount, 0);
  const totalGroups = activePromo
    ? (summary?.groupCount ?? 0)
    : (promotions ?? []).reduce((a, p) => a + p.groupCount, 0);
  const enCours = summary?.ongoingDuties ?? 0;
  const withoutGroup = summary?.studentsWithoutGroup ?? 0;

  if (loadingPromos) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-48" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-navy-deep">Tableau de bord</h1>
        </div>
      </div>

      <PromotionSelector
        promotions={promotions ?? []}
        activeId={activePromo}
        onChange={setActivePromo}
      />

      <KpiGrid>
        <KpiCard label="Élèves actifs"  value={totalStudents} sub={activePromo ? undefined : `${(promotions ?? []).length} promotions`} accent="navy" icon={Users} />
        <KpiCard label="Groupes"        value={totalGroups}   sub="4 / groupe"   accent="jade"  icon={Shield} />
        <KpiCard label="En permanence"  value={enCours}       sub="en ce moment" accent={enCours > 0 ? "jade" : "navy"} icon={Radio} />
        <KpiCard label="Sans groupe"    value={withoutGroup}  sub="à assigner"   accent={withoutGroup > 0 ? "rust" : "jade"} icon={Users} />
      </KpiGrid>

      {withoutGroup > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold-pale px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
          <div className="flex-1 text-sm text-[#633806]">
            <span className="font-medium">{withoutGroup} élève{withoutGroup > 1 ? "s" : ""} sans groupe</span>
            {" "}— la génération du planning sera incomplète.
          </div>
          <LinkButton to={ROUTES.adminGroupGenerate} variant="ghost" size="sm">Corriger</LinkButton>
        </div>
      )}

      {/* Vue toutes promotions */}
      {!activePromo && (
        <div className="space-y-2">
          <h2 className="text-xs font-medium uppercase tracking-wide text-slate">Par promotion</h2>
          {(promotions ?? []).map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gold-pale font-bold text-gold">
                  {p.code.slice(-2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-navy-deep">{p.name}</span>
                    <Badge variant="ACTIF">Active</Badge>
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    {[
                      { v: p.studentCount, l: "élèves" },
                      { v: p.groupCount,   l: "groupes" },
                    ].map((s) => (
                      <div key={s.l} className="rounded-md bg-navy-mist px-2 py-1 text-center">
                        <div className="text-sm font-semibold text-navy-deep">{s.v}</div>
                        <div className="text-[10px] text-slate">{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => setActivePromo(p.id)} className="text-slate hover:text-navy-base">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Timeline aujourd'hui */}
      {activePromo && (
        <Card>
          <CardContent className="p-4">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Planning du jour</h2>
            {todayDuties.length === 0 ? (
              <p className="text-sm text-slate">Aucun créneau aujourd'hui.</p>
            ) : (
              <div className="space-y-1.5">
                {todayDuties.map((d) => (
                  <Link key={d.id} to={ROUTES.adminPlanningDetail} params={{ dutyId: d.id }}>
                    <div className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-pale/50",
                      d.status === "EN_COURS"  && "bg-jade-pale",
                      d.status === "TERMINEE"  && "bg-slate-pale/60",
                      d.status === "ANNULEE"   && "bg-rust-pale/50 opacity-60",
                    )}>
                      <span className="w-24 font-mono text-xs text-slate">{d.startTime}–{d.endTime}</span>
                      <span className="flex-1 text-sm font-medium text-ink">{d.groupName}</span>
                      <Badge variant={d.status as any} dot={d.status === "EN_COURS"}>
                        {d.status === "EN_COURS" ? "En cours" : d.status === "PLANIFIEE" ? "Planifié" : d.status === "TERMINEE" ? "Terminé" : "Annulé"}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <LinkButton to={ROUTES.adminStudentNew} variant="primary" fullWidth icon={<Plus className="h-4 w-4" />}>
          Ajouter un élève
        </LinkButton>
        <LinkButton to={ROUTES.adminStudentImport} variant="secondary" fullWidth icon={<Upload className="h-4 w-4" />}>
          Importer Excel
        </LinkButton>
        <LinkButton to={ROUTES.adminPlanningGen} variant="secondary" fullWidth icon={<RefreshCcw className="h-4 w-4" />}>
          Régénérer planning
        </LinkButton>
      </div>
    </div>
  );
}
