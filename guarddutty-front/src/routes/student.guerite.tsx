import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp, ArrowDown, Building2, Info, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Badge } from "@/shared/components/ui/Badge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Avatar } from "@/shared/components/ui/Avatar";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { Button } from "@/shared/components/ui/Button";
import { useCurrentDuty } from "@/features/portal/hooks/usePortal";

export const Route = createFileRoute("/student/guerite")({
  component: () => (
    <ProtectedRoute roles={["ELEVE"]}>
      <AppShell><GueritePage /></AppShell>
    </ProtectedRoute>
  ),
});

function GueritePage() {
  const { data: duty, isLoading, error, refetch } = useCurrentDuty();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center py-16 gap-4 text-center">
        <p className="text-sm text-slate">Impossible de charger la guérite.</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()} icon={<RefreshCcw className="h-4 w-4" />}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!duty) {
    return (
      <EmptyState
        icon={<Building2 className="h-12 w-12" />}
        title="Aucune permanence en cours"
        description="Le prochain créneau démarrera bientôt pour votre promotion."
      />
    );
  }

  return (
    <div>
      {/* En-tête live */}
      <div className="overflow-hidden rounded-2xl bg-navy-deep p-6 text-white md:p-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-white/60">
              En guérite maintenant
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{duty.groupName}</h1>
            <p className="mt-1 font-mono text-sm text-white/80">
              {duty.startTime} – {duty.endTime}
            </p>
          </div>
          <Badge variant="EN_COURS" dot className="bg-jade text-white">
            En direct
          </Badge>
        </div>
      </div>

      {/* Positions Nord / Sud */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <PositionCard
          title="Guérite Nord"
          icon={<ArrowUp className="h-4 w-4" />}
          bg="bg-navy-pale"
          accent="text-navy-base"
          avatarBg="bg-navy-base text-white"
          members={duty.north}
        />
        <PositionCard
          title="Guérite Sud"
          icon={<ArrowDown className="h-4 w-4" />}
          bg="bg-jade-pale"
          accent="text-jade"
          avatarBg="bg-jade text-white"
          members={duty.south}
        />
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate">
        <Info className="h-3 w-3" /> Confidentialité — les matricules ne sont jamais affichés.
      </p>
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
  members: { studentId: string; nom: string; prenom: string }[];
}) {
  return (
    <div className={`rounded-2xl ${bg} p-5`}>
      <div className={`flex items-center gap-2 text-sm font-medium ${accent}`}>
        {icon} {title}
      </div>
      <ul className="mt-4 space-y-3">
        {members.map((m) => (
          <li key={m.studentId} className="flex items-center gap-3 rounded-lg bg-white/60 px-3 py-2.5">
            <Avatar nom={m.nom} prenom={m.prenom} size="md" className={avatarBg} />
            {/* Nom + prénom uniquement — JAMAIS de matricule */}
            <div className="text-sm font-medium text-ink">
              {m.prenom} {m.nom}
            </div>
          </li>
        ))}
        {members.length === 0 && (
          <li className="text-xs text-slate italic px-1">Aucun membre assigné</li>
        )}
      </ul>
    </div>
  );
}
