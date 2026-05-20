import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { IdCard, Phone } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useCreateStudent, usePromotions, useGroups } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/admin/students/new")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><StudentCreatePage /></AppShell>
    </ProtectedRoute>
  ),
});

function StudentCreatePage() {
  const navigate = useNavigate();
  const createStudent = useCreateStudent();
  const { data: promotions } = usePromotions();

  const [form, setForm] = useState({
    nom: "", prenom: "", matricule: "", telephone: "", promotionId: "", groupId: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: groups } = useGroups(form.promotionId || undefined);
  const availableGroups = (groups ?? []).filter((g) => g.memberCount < g.size);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.nom.trim())       e.nom        = "Le nom est requis";
    if (!form.prenom.trim())    e.prenom     = "Le prénom est requis";
    if (!form.matricule.trim()) e.matricule  = "Le matricule est requis";
    if (!form.promotionId)      e.promotionId = "La promotion est requise";
    return e;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    createStudent.mutate(
      {
        matricule:   form.matricule,
        nom:         form.nom,
        prenom:      form.prenom,
        telephone:   form.telephone || undefined,
        promotionId: form.promotionId,
        groupId:     form.groupId || undefined,
      },
      { onSuccess: () => navigate({ to: ROUTES.adminStudents }) },
    );
  }

  return (
    <div>
      <PageHeader title="Nouvel élève" onBack={() => navigate({ to: ROUTES.adminStudents })} backLabel="Élèves" />

      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Identité</h2>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input label="Nom *" placeholder="ex : OUEDRAOGO"
                value={form.nom} onChange={(e) => set("nom", e.target.value.toUpperCase())}
                error={errors.nom} />
              <Input label="Prénom *" placeholder="ex : Nourr"
                value={form.prenom} onChange={(e) => set("prenom", e.target.value)}
                error={errors.prenom} />
            </div>
            <Input label="Matricule *" placeholder="ex : 2024-099" mono
              leftIcon={<IdCard className="h-4 w-4" />}
              value={form.matricule}
              onChange={(e) => set("matricule", e.target.value.toUpperCase())}
              error={errors.matricule} />
            <div className="mt-3">
              <Input label="Téléphone" placeholder="+226 70 00 00 00"
                leftIcon={<Phone className="h-4 w-4" />}
                value={form.telephone} onChange={(e) => set("telephone", e.target.value)}
                helper="Optionnel" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Rattachement</h2>
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">
                  Promotion <span className="text-rust">*</span>
                </label>
                <select
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={form.promotionId}
                  onChange={(e) => set("promotionId", e.target.value)}
                >
                  <option value="">Sélectionner une promotion</option>
                  {(promotions ?? []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                {errors.promotionId && <p className="mt-1 text-xs text-rust">{errors.promotionId}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Groupe</label>
                <select
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={form.groupId}
                  onChange={(e) => set("groupId", e.target.value)}
                  disabled={!form.promotionId}
                >
                  <option value="">Aucun — attribuer plus tard</option>
                  {availableGroups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name} ({g.memberCount}/{g.size})</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-slate">L'élève peut rester sans groupe</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="info">
          <CardContent>
            <p className="text-sm text-navy-base">
              Un mot de passe provisoire sera généré automatiquement. L'élève devra le modifier à sa première connexion.
            </p>
          </CardContent>
        </Card>

        {createStudent.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">
            {createStudent.error.message}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminStudents })}>Annuler</Button>
          <Button type="submit" variant="primary" fullWidth loading={createStudent.isPending}>
            Créer l'élève
          </Button>
        </div>
      </form>
    </div>
  );
}
