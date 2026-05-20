import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCreateGroup, usePromotions } from "@/features/admin/hooks/useAdmin";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/admin/groups/new")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><GroupCreatePage /></AppShell>
    </ProtectedRoute>
  ),
});

function GroupCreatePage() {
  const navigate = useNavigate();
  const { data: promotions } = usePromotions();
  const createGroup = useCreateGroup();
  const [form, setForm] = useState({ name: "", promotionId: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim())   errs.name        = "Le nom est requis";
    if (!form.promotionId)   errs.promotionId = "La promotion est requise";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    createGroup.mutate(
      { name: form.name.trim(), promotionId: form.promotionId },
      { onSuccess: () => navigate({ to: ROUTES.adminGroups }) },
    );
  }

  return (
    <div>
      <PageHeader
        title="Nouveau groupe"
        onBack={() => navigate({ to: ROUTES.adminGroups })}
        backLabel="Groupes"
      />
      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardContent>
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
              <Input
                label="Nom du groupe *"
                placeholder="ex : Groupe A"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                error={errors.name}
                helper="Doit être unique au sein de la promotion"
              />
            </div>
          </CardContent>
        </Card>

        <Card variant="info">
          <CardContent>
            <p className="text-sm text-navy-base">
              Après création, ajoutez les membres depuis la fiche du groupe.
              La taille cible est définie dans la <strong>Configuration</strong>.
            </p>
          </CardContent>
        </Card>

        {createGroup.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">
            {createGroup.error.message}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminGroups })}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" fullWidth loading={createGroup.isPending}>
            Créer le groupe
          </Button>
        </div>
      </form>
    </div>
  );
}
