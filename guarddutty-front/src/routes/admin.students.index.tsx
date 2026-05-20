import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Plus, Upload, Pencil, Ban, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { LinkButton } from "@/shared/components/ui/LinkButton";
import { Avatar } from "@/shared/components/ui/Avatar";
import { SkeletonList } from "@/shared/components/ui/Skeleton";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { useStudents, usePromotions, useToggleStudentStatus } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/students/")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><StudentListPage /></AppShell>
    </ProtectedRoute>
  ),
});

function StudentListPage() {
  const [search,  setSearch]  = useState("");
  const [promoId, setPromoId] = useState<string | null>(null);
  const [statut,  setStatut]  = useState<"ALL" | "ACTIF" | "SUSPENDU">("ALL");

  const { data: promotions } = usePromotions();
  const { data: paged, isLoading } = useStudents({
    promotionId: promoId ?? undefined,
    search: search || undefined,
    statut: statut === "ALL" ? undefined : statut,
    size: 50,
  });

  const toggleStatus = useToggleStudentStatus();
  const students = paged?.content ?? [];

  return (
    <div>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Élèves</h1>
          <p className="text-xs text-slate mt-0.5">
            {paged ? `${paged.totalElements} élève${paged.totalElements > 1 ? "s" : ""}` : "…"}
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton to={ROUTES.adminStudentImport} variant="ghost" size="sm" icon={<Upload className="h-4 w-4" />}>
            Import
          </LinkButton>
          <LinkButton to={ROUTES.adminStudentNew} variant="primary" size="sm" icon={<Plus className="h-4 w-4" />}>
            Ajouter
          </LinkButton>
        </div>
      </div>

      <PromotionSelector promotions={promotions ?? []} activeId={promoId} onChange={setPromoId} />

      <div className="mb-3 space-y-2">
        <div className="flex items-center gap-2 rounded-xl border border-fog bg-white px-3 py-2.5">
          <Search className="h-4 w-4 flex-shrink-0 text-slate" />
          <input
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-slate/50 outline-none"
            placeholder="Nom, prénom ou matricule…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1">
          {(["ALL", "ACTIF", "SUSPENDU"] as const).map((s) => (
            <button key={s} onClick={() => setStatut(s)}
              className={cn(
                "flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors",
                statut === s ? "bg-navy-base text-white" : "bg-white text-slate border border-fog hover:border-navy-light",
              )}>
              {s === "ALL" ? "Tous" : s === "ACTIF" ? "Actifs" : "Suspendus"}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonList rows={6} />
      ) : students.length === 0 ? (
        <EmptyState icon={<Search className="h-7 w-7" />} title="Aucun élève trouvé"
          description="Modifiez vos critères de recherche." />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-fog">
            {students.map((s) => (
              <li key={s.id} className={cn("flex items-center gap-3 px-4 py-3", s.statut === "SUSPENDU" && "bg-rust-pale/40")}>
                <Avatar nom={s.nom} prenom={s.prenom} role="ELEVE" size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink truncate">{s.prenom} {s.nom}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-xs text-slate">{s.matricule}</span>
                    {s.groupName
                      ? <Badge variant="PLANIFIEE">{s.groupName}</Badge>
                      : <span className="text-xs text-slate italic">sans groupe</span>}
                  </div>
                </div>
                <Badge variant={s.statut as any}>{s.statut === "ACTIF" ? "Actif" : "Suspendu"}</Badge>
                <div className="flex gap-1.5 ml-1">
                  <Link
                    to={ROUTES.adminStudentEdit}
                    params={{ id: s.id }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-fog text-slate hover:border-navy-light hover:text-navy-base transition-colors"
                    aria-label="Modifier"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => toggleStatus.mutate({ id: s.id, statut: s.statut === "ACTIF" ? "SUSPENDU" : "ACTIF" })}
                    disabled={toggleStatus.isPending}
                    className={cn("flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                      s.statut === "ACTIF"
                        ? "border-rust/20 text-rust hover:bg-rust-pale"
                        : "border-jade/20 text-jade hover:bg-jade-pale",
                    )}
                    aria-label={s.statut === "ACTIF" ? "Suspendre" : "Réactiver"}
                  >
                    {s.statut === "ACTIF" ? <Ban className="h-3.5 w-3.5" /> : <RefreshCcw className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
