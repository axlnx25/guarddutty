import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Download } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { SkeletonList } from "@/shared/components/ui/Skeleton";
import { useAuditLogs } from "@/features/admin/hooks/useAdmin";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/audit")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><AuditPage /></AppShell>
    </ProtectedRoute>
  ),
});

const ACTION_STYLES: Record<string, { dot: string; badge: "ACTIF" | "TERMINEE" | "ANNULEE" | "PLANIFIEE" | "neutral" }> = {
  PLANNING_GENERATED: { dot: "bg-jade",     badge: "ACTIF" },
  USER_LOGIN:         { dot: "bg-navy-base", badge: "PLANIFIEE" },
  NOTIFICATION_SENT:  { dot: "bg-gold",      badge: "TERMINEE" },
  STUDENT_UPDATED:    { dot: "bg-gold",      badge: "TERMINEE" },
  IMPORT_COMPLETED:   { dot: "bg-jade",      badge: "ACTIF" },
  SETTINGS_UPDATED:   { dot: "bg-rust",      badge: "ANNULEE" },
};

const ACTION_LABELS: Record<string, string> = {
  PLANNING_GENERATED: "Planning généré",
  USER_LOGIN:         "Connexion utilisateur",
  NOTIFICATION_SENT:  "Message envoyé",
  STUDENT_UPDATED:    "Élève modifié",
  IMPORT_COMPLETED:   "Import Excel complété",
  SETTINGS_UPDATED:   "Configuration modifiée",
  GROUP_UPDATED:      "Groupe modifié",
  STUDENT_CREATED:    "Élève créé",
  DUTY_CANCELLED:     "Créneau annulé",
};

function AuditPage() {
  const [search, setSearch] = useState("");
  const { data: logs, isLoading } = useAuditLogs({ action: search || undefined });

  function relTime(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const h = Math.floor(diff / 3_600_000);
    if (h < 1)  return "il y a quelques minutes";
    if (h < 24) return `il y a ${h}h`;
    return `il y a ${Math.floor(h / 24)}j`;
  }

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Journal d'audit</h1>
          <p className="mt-0.5 text-xs text-slate">{logs?.length ?? "…"} entrée{(logs?.length ?? 0) > 1 ? "s" : ""}</p>
        </div>
        <Button variant="ghost" size="sm" icon={<Download className="h-4 w-4" />}>Exporter CSV</Button>
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-fog bg-white px-3 py-2.5">
        <Search className="h-4 w-4 flex-shrink-0 text-slate" />
        <input className="flex-1 bg-transparent text-sm text-ink placeholder:text-slate/50 outline-none"
          placeholder="Filtrer par action ou utilisateur…"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <SkeletonList rows={6} />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-fog">
            {(logs ?? []).map((log) => {
              const style = ACTION_STYLES[log.action] ?? { dot: "bg-slate", badge: "neutral" as const };
              return (
                <li key={log.id} className="flex items-start gap-3 px-4 py-3">
                  <span className={cn("mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full", style.dot)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-ink">
                        {ACTION_LABELS[log.action] ?? log.action}
                      </span>
                      <Badge variant={style.badge}>{log.entityType}</Badge>
                    </div>
                    {log.performedBy && (
                      <p className="mt-0.5 text-xs text-slate font-mono truncate">{log.performedBy}</p>
                    )}
                    {log.details && Object.keys(log.details).length > 0 && (
                      <p className="mt-0.5 text-xs text-slate break-all">
                        {Object.entries(log.details).map(([k, v]) => `${k}: ${String(v)}`).join(" · ")}
                      </p>
                    )}
                  </div>
                  <span className="flex-shrink-0 text-xs text-slate">{relTime(log.createdAt)}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
