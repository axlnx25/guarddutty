import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Wand2 } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Badge } from "@/shared/components/ui/Badge";
import { LinkButton } from "@/shared/components/ui/LinkButton";
import { Avatar } from "@/shared/components/ui/Avatar";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SkeletonCard } from "@/shared/components/ui/Skeleton";
import { useGroups, usePromotions } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/groups/")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><GroupListPage /></AppShell>
    </ProtectedRoute>
  ),
});

type Filter = "ALL" | "COMPLET" | "INCOMPLET";

function GroupListPage() {
  const [promoId, setPromoId] = useState<string | null>(null);
  const [filter,  setFilter]  = useState<Filter>("ALL");

  const { data: promotions } = usePromotions();
  const { data: groups, isLoading } = useGroups(promoId ?? undefined);

  const filtered = (groups ?? []).filter((g) =>
    filter === "ALL" ? true
    : filter === "COMPLET" ? g.memberCount >= g.size
    : g.memberCount < g.size
  );

  const complets   = (groups ?? []).filter((g) => g.memberCount >= g.size).length;
  const incomplets = (groups ?? []).filter((g) => g.memberCount < g.size).length;

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Groupes</h1>
          <p className="mt-0.5 text-xs text-slate">
            {groups ? `${groups.length} groupes · ${complets} complets · ${incomplets} incomplets` : "…"}
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton to={ROUTES.adminGroupGenerate} variant="ghost" size="sm" icon={<Wand2 className="h-4 w-4" />}>
            Générer
          </LinkButton>
          <LinkButton to={ROUTES.adminGroupNew} variant="primary" size="sm" icon={<Plus className="h-4 w-4" />}>
            Nouveau
          </LinkButton>
        </div>
      </div>

      <PromotionSelector promotions={promotions ?? []} activeId={promoId} onChange={setPromoId} autoSelectFirst showAll={false} />

      <div className="mb-4 flex gap-1">
        {(["ALL", "COMPLET", "INCOMPLET"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn("flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors",
              filter === f ? "bg-navy-base text-white" : "bg-white text-slate border border-fog hover:border-navy-light",
            )}>
            {f === "ALL" ? "Tous" : f === "COMPLET" ? "Complets" : "Incomplets"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Plus className="h-7 w-7" />} title="Aucun groupe"
          description="Créez des groupes ou utilisez la génération automatique." />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {filtered.map((g) => {
            const full    = g.memberCount >= g.size;
            const inCours = !!g.currentDuty;
            return (
              <Link key={g.id} to={ROUTES.adminGroupEdit} params={{ id: g.id }}>
                <div className={cn(
                  "rounded-2xl border bg-white p-3.5 cursor-pointer transition-all hover:shadow-md",
                  inCours ? "border-jade/40" : full ? "border-jade/25" : "border-gold/30",
                )}>
                  <div className="mb-2 flex items-start justify-between">
                    <h3 className="text-sm font-semibold text-navy-deep">{g.name}</h3>
                    {inCours
                      ? <Badge variant="EN_COURS" dot>{g.memberCount}/{g.size}</Badge>
                      : <Badge variant={full ? "ACTIF" : "TERMINEE"}>{g.memberCount}/{g.size}</Badge>}
                  </div>
                  <div className="mb-2 flex">
                    {g.members.slice(0, 4).map((m, i) => (
                      <Avatar key={m.studentId} nom={m.nom} prenom={m.prenom} size="sm"
                        className={cn("-ml-1.5 ring-2 ring-white", i === 0 && "ml-0")} />
                    ))}
                    {!full && (
                      <div className="ml-[-6px] flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-fog bg-slate-pale">
                        <Plus className="h-3 w-3 text-slate" />
                      </div>
                    )}
                  </div>
                  <p className={cn("text-[11px]", inCours ? "text-jade font-medium" : "text-slate")}>
                    {inCours
                      ? `En permanence · ${g.currentDuty!.startTime}–${g.currentDuty!.endTime}`
                      : g.nextDuty
                        ? `Prochain : ${g.nextDuty.date} ${g.nextDuty.startTime}`
                        : "Aucune permanence"}
                  </p>
                </div>
              </Link>
            );
          })}
          <Link to={ROUTES.adminGroupNew}>
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-fog bg-navy-mist cursor-pointer hover:border-navy-light transition-colors p-4">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-fog">
                <Plus className="h-4 w-4 text-slate" />
              </div>
              <p className="text-xs font-medium text-slate text-center">Nouveau groupe</p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
