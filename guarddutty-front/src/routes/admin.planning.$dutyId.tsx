import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUp, ArrowDown, Bell, RotateCcw, X, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Badge } from "@/shared/components/ui/Badge";
import { Avatar } from "@/shared/components/ui/Avatar";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { useDuty, useCancelDuty } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/planning/$dutyId")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><PlanningDetailPage /></AppShell>
    </ProtectedRoute>
  ),
});

function PlanningDetailPage() {
  const { dutyId } = Route.useParams();
  const navigate   = useNavigate();
  const { data: duty, isLoading, isError, refetch } = useDuty(dutyId);
  const cancelDuty = useCancelDuty();
  const [cancelling, setCancelling] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (isError || !duty) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-sm text-slate">Impossible de charger ce créneau.</p>
        <Button variant="ghost" icon={<RefreshCcw className="h-4 w-4" />} onClick={() => refetch()}>
          Réessayer
        </Button>
      </div>
    );
  }

  const north = duty.assignments.filter((a) => a.side === "NORTH");
  const south = duty.assignments.filter((a) => a.side === "SOUTH");

  function handleCancel() {
    cancelDuty.mutate(duty!.id, {
      onSuccess: () => navigate({ to: ROUTES.adminPlanning }),
    });
  }

  return (
    <div>
      <PageHeader
        title="Détail du créneau"
        onBack={() => navigate({ to: ROUTES.adminPlanning })}
        backLabel="Planning"
      />

      <div className="space-y-4">
        {/* En-tête créneau */}
        <div className="overflow-hidden rounded-2xl bg-navy-deep p-5 text-center text-white">
          <p className="text-xs font-medium uppercase tracking-wide text-white/60 mb-1">
            {new Date(duty.date + "T00:00:00").toLocaleDateString("fr-FR", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </p>
          <p className="font-mono text-3xl font-bold">{duty.startTime} – {duty.endTime}</p>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            <Badge variant="PLANIFIEE" className="bg-white/15 text-white">{duty.groupName}</Badge>
            <Badge variant="PROMOTION" className="text-gold-pale bg-white/10">{duty.promotionName}</Badge>
            <Badge variant={duty.status as any} dot={duty.status === "EN_COURS"}>
              {duty.status === "EN_COURS" ? "En cours"
                : duty.status === "PLANIFIEE" ? "Planifié"
                : duty.status === "TERMINEE"  ? "Terminé"
                : "Annulé"}
            </Badge>
          </div>
        </div>

        {/* Positions N/S */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PositionCard
            title="Guérite Nord"
            icon={<ArrowUp className="h-4 w-4" />}
            bg="bg-navy-pale" accent="text-navy-base" avatarBg="bg-navy-base"
            members={north}
          />
          <PositionCard
            title="Guérite Sud"
            icon={<ArrowDown className="h-4 w-4" />}
            bg="bg-jade-pale" accent="text-jade" avatarBg="bg-jade"
            members={south}
          />
        </div>

        {/* Notifications */}
        <Card>
          <CardContent>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5" /> Notification planifiée
            </h2>
            <div className="divide-y divide-fog text-sm">
              <div className="flex justify-between py-2">
                <span className="text-slate">Rappel avant</span>
                <span className="font-mono font-medium">{duty.assignments.length > 0 ? "15 min" : "—"}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate">Destinataires</span>
                <span className="font-medium">{duty.assignments.length} élèves — {duty.groupName}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contexte rotation */}
        <Card>
          <CardContent>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" /> Affectations
            </h2>
            <div className="divide-y divide-fog text-sm">
              <div className="flex justify-between py-2">
                <span className="text-slate">Guérite Nord</span>
                <span className="font-medium text-ink">{north.map(m => m.prenom).join(", ") || "—"}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate">Guérite Sud</span>
                <span className="font-medium text-ink">{south.map(m => m.prenom).join(", ") || "—"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Annuler — uniquement PLANIFIEE */}
        {duty.status === "PLANIFIEE" && !cancelling && (
          <Button variant="danger" fullWidth icon={<X className="h-4 w-4" />}
            onClick={() => setCancelling(true)}>
            Annuler ce créneau
          </Button>
        )}
        {duty.status === "PLANIFIEE" && cancelling && (
          <Card variant="danger">
            <CardContent>
              <p className="mb-2 text-sm font-medium text-rust">Confirmer l'annulation ?</p>
              <p className="mb-4 text-xs text-slate">
                Les {duty.assignments.length} élèves seront notifiés de l'annulation.
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" fullWidth onClick={() => setCancelling(false)}>
                  Retour
                </Button>
                <Button variant="danger" fullWidth loading={cancelDuty.isPending} onClick={handleCancel}>
                  Confirmer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function PositionCard({
  title, icon, bg, accent, avatarBg, members,
}: {
  title: string;
  icon: React.ReactNode;
  bg: string;
  accent: string;
  avatarBg: string;
  members: { studentId: string; nom: string; prenom: string; side: string }[];
}) {
  return (
    <div className={cn("rounded-2xl p-4", bg)}>
      <div className={cn("mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide", accent)}>
        {icon} {title}
      </div>
      <ul className="space-y-2.5">
        {members.map((m) => (
          <li key={m.studentId} className="flex items-center gap-2.5">
            <Avatar nom={m.nom} prenom={m.prenom} size="sm" className={cn(avatarBg, "text-white")} />
            <p className="text-sm font-medium text-ink">{m.prenom} {m.nom}</p>
          </li>
        ))}
        {members.length === 0 && (
          <li className="text-xs text-slate italic">Aucun membre assigné</li>
        )}
      </ul>
    </div>
  );
}
