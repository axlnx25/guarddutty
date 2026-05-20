import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCcw, Download, ChevronRight, X } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { LinkButton } from "@/shared/components/ui/LinkButton";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SkeletonList } from "@/shared/components/ui/Skeleton";
import { useDuties, usePromotions, useCancelDuty } from "@/features/admin/hooks/useAdmin";
import type { DutyStatus } from "@/features/admin/types";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/planning/")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><PlanningListPage /></AppShell>
    </ProtectedRoute>
  ),
});

function PlanningListPage() {
  const [promoId, setPromoId]   = useState<string | null>(null);
  const [statusFilter, setStatus] = useState<DutyStatus | "ALL">("ALL");

  const { data: promotions } = usePromotions();
  const { data: duties, isLoading } = useDuties({
    promotionId: promoId ?? undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const cancelDuty = useCancelDuty();

  const grouped = (duties ?? []).reduce<Record<string, typeof duties>>((acc, d) => {
    if (!acc[d!.date]) acc[d!.date] = [];
    acc[d!.date].push(d!);
    return acc;
  }, {});

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Planning</h1>
          <p className="mt-0.5 text-xs text-slate">{duties?.length ?? "…"} créneau{(duties?.length ?? 0) > 1 ? "x" : ""}</p>
        </div>
        <div className="flex gap-2">
          <LinkButton to={ROUTES.adminExport} variant="ghost" size="sm" icon={<Download className="h-4 w-4" />}>Export</LinkButton>
          <LinkButton to={ROUTES.adminPlanningGen} variant="primary" size="sm" icon={<RefreshCcw className="h-4 w-4" />}>Régénérer</LinkButton>
        </div>
      </div>

      <PromotionSelector promotions={promotions ?? []} activeId={promoId} onChange={setPromoId} autoSelectFirst showAll={false} />

      <div className="mb-4 flex gap-1 overflow-x-auto">
        {([
          ["ALL", "Tous"], ["PLANIFIEE", "Planifiés"], ["EN_COURS", "En cours"],
          ["TERMINEE", "Terminés"], ["ANNULEE", "Annulés"],
        ] as [DutyStatus | "ALL", string][]).map(([s, label]) => (
          <button key={s} onClick={() => setStatus(s)}
            className={cn(
              "flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border",
              statusFilter === s ? "bg-navy-base text-white border-navy-base" : "bg-white text-slate border-fog hover:border-navy-light",
            )}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonList rows={5} />
      ) : !duties?.length ? (
        <EmptyState icon={<RefreshCcw className="h-7 w-7" />} title="Aucun créneau"
          description="Générez le planning pour cette promotion." />
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([date, dayDuties]) => (
            <section key={date}>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">
                {new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
              </h2>
              <Card className="overflow-hidden">
                <ul className="divide-y divide-fog">
                  {dayDuties?.map((d) => (
                    <DutyRow key={d.id} duty={d} onCancel={() => cancelDuty.mutate(d.id)} />
                  ))}
                </ul>
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function DutyRow({ duty: d, onCancel }: { duty: NonNullable<ReturnType<typeof useDuties>["data"]>[0]; onCancel: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const rowBg = cn(
    d.status === "EN_COURS"  && "bg-jade-pale",
    d.status === "TERMINEE"  && "bg-slate-pale/50",
    d.status === "ANNULEE"   && "bg-rust-pale/40 opacity-60",
  );
  return (
    <li className={cn("overflow-hidden", rowBg)}>
      <div className="flex items-stretch">
        <Link
          to={ROUTES.adminPlanningDetail}
          params={{ dutyId: d.id }}
          className="flex flex-1 items-center gap-3 px-4 py-3 hover:bg-black/5 transition-colors min-w-0"
        >
          <span className="w-24 flex-shrink-0 font-mono text-xs text-slate">{d.startTime}–{d.endTime}</span>
          <span className="flex-1 min-w-0 truncate text-sm font-medium text-ink">{d.groupName}</span>
          <Badge variant={d.status as any} dot={d.status === "EN_COURS"}>
            {d.status === "EN_COURS" ? "En cours" : d.status === "PLANIFIEE" ? "Planifié" : d.status === "TERMINEE" ? "Terminé" : "Annulé"}
          </Badge>
          <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate" />
        </Link>

        {d.status === "PLANIFIEE" && !confirming && (
          <button
            onClick={() => setConfirming(true)}
            className="flex w-10 flex-shrink-0 items-center justify-center border-l border-fog text-rust hover:bg-rust-pale transition-colors"
            aria-label="Annuler ce créneau"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {confirming && (
        <div className="flex items-center gap-2 border-t border-fog bg-rust-pale/60 px-4 py-2">
          <span className="flex-1 text-xs font-medium text-rust">Annuler ce créneau ?</span>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Non</Button>
          <Button variant="danger" size="sm" onClick={() => { onCancel(); setConfirming(false); }}>Oui</Button>
        </div>
      )}
    </li>
  );
}
