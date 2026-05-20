import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { Button } from "@/shared/components/ui/Button";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useMyDuties } from "@/features/portal/hooks/usePortal";
import { formatMonthYear } from "@/features/portal/utils";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/student/history")({
  component: () => (
    <ProtectedRoute roles={["ELEVE"]}>
      <AppShell><HistoryPage /></AppShell>
    </ProtectedRoute>
  ),
});

const TABS = [
  { id: "all",  label: "Toutes" },
  { id: "done", label: "Effectuées" },
  { id: "miss", label: "Annulées" },
] as const;

function HistoryPage() {
  const { data: duties, isLoading, error, refetch } = useMyDuties();
  const [tab, setTab] = useState<"all" | "done" | "miss">("all");

  const filtered = useMemo(() => {
    if (!duties) return [];
    if (tab === "done") return duties.filter((h) => h.status === "TERMINEE");
    if (tab === "miss") return duties.filter((h) => h.status === "ANNULEE");
    return duties.filter((h) => h.status !== "PLANIFIEE" && h.status !== "EN_COURS");
  }, [duties, tab]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const h of filtered) {
      const key = h.date.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(h);
    }
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  const totalDone = duties?.filter((h) => h.status === "TERMINEE").length ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-40" />
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center py-16 gap-4 text-center">
        <p className="text-sm text-slate">Impossible de charger l'historique.</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()} icon={<RefreshCcw className="h-4 w-4" />}>
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Historique" subtitle="Vos permanences passées" />

      <div className="mb-5 flex gap-1 rounded-lg bg-white p-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cn(
              "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              tab === t.id ? "bg-navy-base text-white" : "text-slate hover:text-navy-base",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <EmptyState title="Aucune permanence" description="Vos permanences passées apparaîtront ici." />
      ) : (
        <div className="space-y-6">
          {grouped.map(([month, items]) => (
            <section key={month}>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">
                {formatMonthYear(month + "-01")}
              </h2>
              <Card>
                <ul className="divide-y divide-fog">
                  {items.map((h, i) => (
                    <li key={i} className="flex items-center gap-3 px-4 py-3">
                      <span className={cn(
                        "h-2 w-2 flex-shrink-0 rounded-full",
                        h.status === "TERMINEE" ? "bg-jade" : "bg-rust",
                      )} />
                      <div className="flex-1">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-sm text-navy-deep">{h.startTime}–{h.endTime}</span>
                          <span className="text-sm text-ink">{h.groupName}</span>
                        </div>
                        <div className="text-xs text-slate">{h.date}</div>
                      </div>
                      <div className="flex flex-shrink-0 items-center gap-1.5">
                        {h.side && (
                          <Badge variant={h.side === "NORTH" ? "NORD" : "SUD"}>
                            {h.side === "NORTH" ? "Nord" : "Sud"}
                          </Badge>
                        )}
                        <Badge variant={h.status as any}>
                          {h.status === "TERMINEE" ? "Effectuée" : "Annulée"}
                        </Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          ))}
        </div>
      )}

      {totalDone > 0 && (
        <p className="mt-6 text-center text-xs text-slate">
          {totalDone} permanence{totalDone > 1 ? "s" : ""} effectuée{totalDone > 1 ? "s" : ""} au total
        </p>
      )}
    </div>
  );
}
