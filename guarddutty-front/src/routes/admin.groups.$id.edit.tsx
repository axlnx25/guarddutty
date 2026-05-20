import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { X, Trash2 } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Badge } from "@/shared/components/ui/Badge";
import { Avatar } from "@/shared/components/ui/Avatar";
import { ImpactWarningBanner } from "@/shared/components/ui/ImpactWarningBanner";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import {
  useGroup, useUpdateGroupMembers, useDeleteGroup, useStudents,
} from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

type MemberRow = { studentId: string; nom: string; prenom: string };

export const Route = createFileRoute("/admin/groups/$id/edit")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><GroupEditPage /></AppShell>
    </ProtectedRoute>
  ),
});

function GroupEditPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: group, isLoading } = useGroup(id);
  const updateMembers = useUpdateGroupMembers();
  const deleteGroup = useDeleteGroup();

  const [members, setMembers] = useState<MemberRow[]>([]);
  const [initialKey, setInitialKey] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const { data: studentsPage } = useStudents(
    group ? { promotionId: group.promotionId, statut: "ACTIF", size: 500 } : {},
  );

  useEffect(() => {
    if (group) {
      const rows = group.members.map((m) => ({
        studentId: m.studentId,
        nom: m.nom,
        prenom: m.prenom,
      }));
      setMembers(rows);
      setInitialKey(rows.map((r) => r.studentId).join(","));
    }
  }, [group]);

  const studentsWithoutGroup = useMemo(() => {
    if (!studentsPage?.content) return [];
    const inGroup = new Set(members.map((m) => m.studentId));
    return studentsPage.content.filter((s) => !s.groupId && !inGroup.has(s.id));
  }, [studentsPage, members]);

  if (isLoading || !group) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const full = members.length >= group.size;
  const isDirty = members.map((m) => m.studentId).join(",") !== initialKey;

  function removeMember(studentId: string) {
    setMembers((m) => m.filter((x) => x.studentId !== studentId));
  }

  function addMember(s: { id: string; nom: string; prenom: string }) {
    if (full || members.some((m) => m.studentId === s.id)) return;
    setMembers((m) => [...m, { studentId: s.id, nom: s.nom, prenom: s.prenom }]);
  }

  function save() {
    updateMembers.mutate(
      { id, data: { memberIds: members.map((m) => m.studentId) } },
      { onSuccess: () => navigate({ to: ROUTES.adminGroups }) },
    );
  }

  return (
    <div>
      <PageHeader
        title={group.name}
        onBack={() => navigate({ to: ROUTES.adminGroups })}
        backLabel="Groupes"
        action={
          <button
            type="button"
            onClick={() => setShowConfirmDelete(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-rust/20 text-rust hover:bg-rust-pale"
            aria-label="Supprimer le groupe"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        }
      />

      {isDirty && (
        <ImpactWarningBanner pastCount={0} currentCount={0} futureCount={1} />
      )}

      <div className="space-y-4">
        <Card>
          <CardContent>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-wide text-slate">
                Membres ({members.length}/{group.size})
              </h2>
              <Badge variant={full ? "ACTIF" : "TERMINEE"}>
                {full ? "Complet" : `${group.size - members.length} place(s) disponible(s)`}
              </Badge>
            </div>
            <ul className="divide-y divide-fog">
              {members.map((m) => (
                <li key={m.studentId} className="flex items-center gap-3 py-2.5">
                  <Avatar nom={m.nom} prenom={m.prenom} size="sm" />
                  <span className="flex-1 text-sm font-medium text-ink">
                    {m.prenom} {m.nom}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMember(m.studentId)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-rust/20 bg-rust-pale text-rust"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {!full && studentsWithoutGroup.length > 0 && (
          <Card>
            <CardContent>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">
                Élèves sans groupe ({studentsWithoutGroup.length})
              </h2>
              <ul className="divide-y divide-fog">
                {studentsWithoutGroup.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-2.5">
                    <Avatar nom={s.nom} prenom={s.prenom} size="sm" />
                    <span className="flex-1 text-sm font-medium text-ink">
                      {s.prenom} {s.nom}
                    </span>
                    <button
                      type="button"
                      onClick={() => addMember(s)}
                      className="rounded-lg border border-navy-light/30 bg-navy-pale px-2 py-1 text-xs text-navy-base"
                    >
                      Ajouter
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {showConfirmDelete && (
          <Card variant="danger">
            <CardContent>
              <p className="mb-3 text-sm font-medium text-rust">Supprimer ce groupe ?</p>
              <p className="mb-4 text-xs text-slate">
                Impossible si des permanences planifiées existent pour ce groupe.
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" fullWidth onClick={() => setShowConfirmDelete(false)}>
                  Annuler
                </Button>
                <Button variant="danger" size="sm" fullWidth loading={deleteGroup.isPending}
                  onClick={() => deleteGroup.mutate(id, { onSuccess: () => navigate({ to: ROUTES.adminGroups }) })}>
                  Supprimer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="sticky bottom-16 -mx-4 mt-4 flex flex-col-reverse gap-2 bg-navy-mist px-4 py-3 sm:flex-row lg:bottom-0 lg:mx-0 lg:px-0">
        <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminGroups })}>
          Annuler
        </Button>
        <Button variant="primary" fullWidth loading={updateMembers.isPending} onClick={save} disabled={!isDirty}>
          {isDirty ? "Enregistrer et recalculer" : "Aucune modification"}
        </Button>
      </div>
    </div>
  );
}
