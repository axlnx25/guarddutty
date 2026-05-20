import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ChevronUp, ArrowUp, ArrowDown, Info, Users, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Avatar } from "@/shared/components/ui/Avatar";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { Button } from "@/shared/components/ui/Button";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { usePlanning } from "@/features/portal/hooks/usePortal";
import { formatDateLong } from "@/features/portal/utils";
import type { PlanningSlot } from "@/features/portal/types";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/student/planning")({
  component: () => (
    <ProtectedRoute roles={["ELEVE"]}>
      <AppShell>
        <PlanningPage />
      </AppShell>
    </ProtectedRoute>
  ),
});

function PlanningPage() {
  const { data: slots, isLoading, error, refetch } = usePlanning();
  const [expanded, setExpanded] = useState<string | null>(null);

  // Trouver le premier créneau "mine" et l'ouvrir par défaut
  // (seulement au premier chargement — pas de side-effect ici, on le gère dans le render)
  const firstMine = slots?.find((s) => s.isMyDuty)?.id ?? null;
  const expandedId = expanded === null && firstMine ? firstMine : expanded;

  function toggle(id: string) {
    setExpanded((prev) => (prev === id ? "" : id));
  }

  // Grouper par date
  const grouped = (slots ?? []).reduce<Record<string, PlanningSlot[]>>((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-48" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center py-16 text-center gap-4">
        <p className="text-sm text-slate">Impossible de charger le planning.</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()} icon={<RefreshCcw className="h-4 w-4" />}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!slots?.length) {
    return (
      <EmptyState
        icon={<Info className="h-7 w-7" />}
        title="Aucun créneau planifié"
        description="Le planning n'a pas encore été généré pour votre promotion."
      />
    );
  }

  return (
    <div>
      <PageHeader title="Planning" subtitle={`${slots.length} créneaux planifiés`} />

      <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-fog bg-white px-4 py-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-navy-pale ring-1 ring-navy-base/30" />
          <span className="text-slate">Ma permanence</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-slate-pale ring-1 ring-fog" />
          <span className="text-slate">Autre groupe</span>
        </div>
        <div className="ml-auto flex items-center gap-1 text-slate">
          <Users className="h-3 w-3" />
          <span>Cliquez pour voir les membres</span>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([date, daySlots]) => (
          <section key={date}>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">
              {formatDateLong(date)}
            </h2>
            <div className="space-y-2">
              {daySlots.map((slot) => {
                const isExp = expandedId === slot.id;
                return (
                  <Card
                    key={slot.id}
                    variant={slot.isMyDuty ? "highlighted" : "default"}
                    className={cn("overflow-hidden transition-all", slot.isMyDuty && "bg-navy-pale/30")}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(slot.id)}
                      className={cn(
                        "flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-slate-pale/40",
                        isExp && "border-b border-fog",
                      )}
                      aria-expanded={isExp}
                    >
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-sm font-medium text-navy-deep">
                          {slot.startTime}–{slot.endTime}
                        </span>
                        <span className="text-sm font-medium text-ink">{slot.groupName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {slot.isMyDuty && (
                          <>
                            <Badge variant="PLANIFIEE">Ma permanence</Badge>
                            {slot.mySide && (
                              <Badge variant={slot.mySide === "NORTH" ? "NORD" : "SUD"}>
                                {slot.mySide === "NORTH"
                                  ? <><ArrowUp className="h-3 w-3" /> Nord</>
                                  : <><ArrowDown className="h-3 w-3" /> Sud</>
                                }
                              </Badge>
                            )}
                          </>
                        )}
                        {isExp ? <ChevronUp className="h-4 w-4 text-slate" /> : <ChevronDown className="h-4 w-4 text-slate" />}
                      </div>
                    </button>

                    {isExp && slot.members.length > 0 && (
                      <div className="p-4">
                        <div className="grid grid-cols-2 gap-3">
                          {(["NORTH", "SOUTH"] as const).map((side) => {
                            const members = slot.members.filter((m) => m.side === side);
                            const isNord = side === "NORTH";
                            return (
                              <div key={side} className={cn("rounded-xl p-3", isNord ? "bg-navy-pale" : "bg-jade-pale")}>
                                <div className={cn("mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide", isNord ? "text-navy-base" : "text-jade")}>
                                  {isNord ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                                  {isNord ? "Nord" : "Sud"}
                                </div>
                                <ul className="space-y-2">
                                  {members.map((m) => (
                                    <li key={m.studentId} className="flex items-center gap-2">
                                      <Avatar nom={m.nom} prenom={m.prenom} size="sm"
                                        className={cn(isNord ? "bg-navy-base text-white" : "bg-jade text-white")} />
                                      {/* Nom + prénom uniquement — JAMAIS de matricule */}
                                      <span className="text-sm text-ink">{m.prenom} {m.nom}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate">
        <Info className="h-3 w-3" />
        Confidentialité — les matricules ne sont jamais affichés.
      </p>
    </div>
  );
}
