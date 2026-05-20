import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { IdCard, Phone } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Badge } from "@/shared/components/ui/Badge";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useStudent, useUpdateStudent, usePromotions } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/admin/students/$id/edit")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><StudentEditPage /></AppShell>
    </ProtectedRoute>
  ),
});

function StudentEditPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: student, isLoading } = useStudent(id);
  const updateStudent = useUpdateStudent();
  const { data: promotions } = usePromotions();

  const [form, setForm] = useState({
    nom: "", prenom: "", telephone: "", promotionId: "", statut: "ACTIF" as "ACTIF" | "SUSPENDU",
  });

  useEffect(() => {
    if (student) {
      setForm({
        nom:         student.nom,
        prenom:      student.prenom,
        telephone:   student.telephone ?? "",
        promotionId: student.promotionId,
        statut:      student.statut,
      });
    }
  }, [student]);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!student) return;
    updateStudent.mutate(
      { id: student.id, data: { nom: form.nom, prenom: form.prenom, telephone: form.telephone || undefined, promotionId: form.promotionId, statut: form.statut } },
      { onSuccess: () => navigate({ to: ROUTES.adminStudents }) },
    );
  }

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-7 w-48" /><Skeleton className="h-64 rounded-2xl" /></div>;
  }

  if (!student) return null;

  return (
    <div>
      <PageHeader title="Modifier l'élève" onBack={() => navigate({ to: ROUTES.adminStudents })} backLabel="Élèves" />

      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardContent>
            <div className="mb-4 flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-navy-pale flex items-center justify-center font-semibold text-navy-base">
                {student.prenom[0]}{student.nom[0]}
              </div>
              <div>
                <p className="text-base font-semibold text-navy-deep">{student.prenom} {student.nom}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-xs text-slate">{student.matricule}</span>
                  <Badge variant={student.statut as any}>{student.statut === "ACTIF" ? "Actif" : "Suspendu"}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input label="Nom *" value={form.nom} onChange={(e) => set("nom", e.target.value.toUpperCase())} />
              <Input label="Prénom *" value={form.prenom} onChange={(e) => set("prenom", e.target.value)} />
            </div>

            <Input label="Matricule" value={student.matricule} disabled
              leftIcon={<IdCard className="h-4 w-4" />} mono helper="Non modifiable" />

            <div className="mt-3">
              <Input label="Téléphone" leftIcon={<Phone className="h-4 w-4" />}
                value={form.telephone} onChange={(e) => set("telephone", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Promotion</h2>
            <select
              className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
              value={form.promotionId}
              onChange={(e) => set("promotionId", e.target.value)}
            >
              {(promotions ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {form.promotionId !== student.promotionId && (
              <div className="mt-2 flex items-start gap-2 rounded-lg bg-gold-pale px-3 py-2 text-xs text-[#633806]">
                <span className="mt-0.5">⚠</span>
                <span>Changer de promotion retire l'élève de son groupe actuel et impacte les permanences futures.</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Compte {form.statut === "ACTIF" ? "actif" : "suspendu"}</p>
                <p className="text-xs text-slate mt-0.5">
                  {form.statut === "ACTIF" ? "L'élève peut se connecter" : "L'élève ne peut plus se connecter"}
                </p>
              </div>
              <button type="button"
                onClick={() => set("statut", form.statut === "ACTIF" ? "SUSPENDU" : "ACTIF")}
                className={`relative h-6 w-11 rounded-full transition-colors ${form.statut === "ACTIF" ? "bg-navy-base" : "bg-fog"}`}
                role="switch" aria-checked={form.statut === "ACTIF"}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${form.statut === "ACTIF" ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
          </CardContent>
        </Card>

        {updateStudent.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{updateStudent.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminStudents })}>Annuler</Button>
          <Button type="submit" variant="primary" fullWidth loading={updateStudent.isPending}>Enregistrer</Button>
        </div>
      </form>
    </div>
  );
}
