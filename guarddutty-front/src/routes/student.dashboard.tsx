import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUp, ArrowDown, Calendar, CheckCircle2, Users, XCircle, Building2, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Avatar } from "@/shared/components/ui/Avatar";
import { KpiCard, KpiGrid } from "@/shared/components/ui/KpiCard";
import { Skeleton, SkeletonCard } from "@/shared/components/ui/Skeleton";
import { Button } from "@/shared/components/ui/Button";
import { useAuthStore } from "@/shared/store/authStore";
import { useMe, useCurrentDuty } from "@/features/portal/hooks/usePortal";
import { formatDateLong, timeUntil } from "@/features/portal/utils";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/student/dashboard")({
  component: () => (
    <ProtectedRoute roles={["ELEVE"]}>
      <AppShell>
        <StudentDashboard />
      </AppShell>
    </ProtectedRoute>
  ),
});

function StudentDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: portal, isLoading: loadingPortal, error: errorPortal, refetch } = useMe();
  const { data: currentDuty, isLoading: loadingDuty } = useCurrentDuty();

  if (loadingPortal) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (errorPortal) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <p className="text-sm text-slate mb-4">Impossible de charger vos données.</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()} icon={<RefreshCcw className="h-4 w-4" />}>
          Réessayer
        </Button>
      </div>
    );
  }

  const next = portal?.nextDuty;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate">
          Bonjour, {user?.prenom}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-navy-deep">
          Votre tableau de bord
        </h1>
      </div>

      {/* Prochaine permanence — hero */}
      <div className="overflow-hidden rounded-2xl bg-navy-deep p-6 text-white shadow-lg md:p-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            Prochaine permanence
          </span>
          {portal?.promotion && (
            <Badge variant="PROMOTION" className="bg-white/10 text-gold-pale">
              {portal.promotion.code}
            </Badge>
          )}
        </div>

        {next ? (
          <>
            <div className="mt-4 font-mono text-3xl font-medium md:text-4xl">
              {next.startTime} – {next.endTime}
            </div>
            <div className="mt-1.5 text-sm text-white/80">{formatDateLong(next.date)}</div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {next.side && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs">
                  {next.side === "NORTH" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                  Position {next.side === "NORTH" ? "Nord" : "Sud"}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs">
                <Users className="h-3 w-3" /> {next.groupName}
              </span>
              <span className="ml-auto rounded-full bg-gold/90 px-3 py-1 text-xs font-medium text-white">
                {timeUntil(next.date, next.startTime)}
              </span>
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-white/70">Aucune permanence planifiée pour le moment.</p>
        )}
      </div>

      {/* KPIs */}
      <KpiGrid>
        <KpiCard
          label="Effectuées"
          value={portal?.stats.effectuees ?? 0}
          icon={CheckCircle2}
          accent="jade"
        />
        <KpiCard
          label="À venir"
          value={portal?.stats.aVenir ?? 0}
          icon={Calendar}
          accent="navy"
        />
        <KpiCard
          label="Toutes promotions"
          value={portal?.stats.totalPlanifies ?? 0}
          icon={Users}
          accent="gold"
        />
        <KpiCard
          label="Annulées ce mois"
          value={portal?.stats.annuleesMois ?? 0}
          icon={XCircle}
          accent="rust"
        />
      </KpiGrid>

      {/* Permanence en cours */}
      {loadingDuty ? (
        <SkeletonCard />
      ) : currentDuty ? (
        <Card variant="highlighted" className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-jade" />
              <h2 className="text-base font-semibold text-navy-deep">En cours maintenant</h2>
            </div>
            <Badge variant="EN_COURS" dot>En direct</Badge>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-lg font-semibold text-navy-deep">{currentDuty.groupName}</div>
              <div className="font-mono text-sm text-slate">
                {currentDuty.startTime} – {currentDuty.endTime}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-navy-pale p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-navy-base">
                <ArrowUp className="h-3 w-3" /> Nord
              </div>
              {currentDuty.north.map((m) => (
                <div key={m.studentId} className="flex items-center gap-2 py-1 text-sm">
                  <Avatar nom={m.nom} prenom={m.prenom} size="sm" />
                  <span className="text-ink">{m.prenom} {m.nom}</span>
                </div>
              ))}
            </div>
            <div className="rounded-lg bg-jade-pale p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-jade">
                <ArrowDown className="h-3 w-3" /> Sud
              </div>
              {currentDuty.south.map((m) => (
                <div key={m.studentId} className="flex items-center gap-2 py-1 text-sm">
                  <Avatar nom={m.nom} prenom={m.prenom} size="sm" className="bg-jade text-white" />
                  <span className="text-ink">{m.prenom} {m.nom}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ) : null}

      {/* Ma promotion */}
      {portal && (
        <Card className="p-5">
          <h2 className="text-base font-semibold text-navy-deep">Ma promotion</h2>
          <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Field label="Promotion"  value={portal.promotion.name} />
            <Field label="Groupe"     value={portal.group?.name ?? "Non assigné"} />
            <Field label="Taille"     value={`${portal.promotion.groupSize} élèves`} />
            <Field label="Cycle"      value={`${portal.promotion.slotsPerCycle} créneaux`} />
          </div>
          <Link
            to={ROUTES.studentPlanning}
            className="mt-4 inline-block text-sm font-medium text-navy-base hover:text-navy-mid"
          >
            Voir le planning complet →
          </Link>
        </Card>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-wide text-slate">{label}</div>
      <div className="mt-0.5 text-sm font-medium text-navy-deep">{value}</div>
    </div>
  );
}
