import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Check, UserPlus, Shield } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useCreateAdminUser } from "@/features/admin/hooks/useAdmin";
import type { CreateAdminUserResponse } from "@/features/admin/types";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/superadmin/admins/new")({
  component: () => (
    <ProtectedRoute roles={["SUPER_ADMIN"]}>
      <AppShell><AdminCreatePage /></AppShell>
    </ProtectedRoute>
  ),
});

function AdminCreatePage() {
  const navigate    = useNavigate();
  const createAdmin = useCreateAdminUser();

  const [matricule, setMatricule] = useState("");
  const [result,    setResult]    = useState<CreateAdminUserResponse | null>(null);
  const [copied,    setCopied]    = useState(false);

  function onCreate() {
    if (!matricule.trim()) return;
    createAdmin.mutate(
      { matricule: matricule.trim(), role: "ADMIN" },
      { onSuccess: (res) => setResult(res) },
    );
  }

  function copy() {
    if (!result) return;
    navigator.clipboard.writeText(result.temporaryPassword).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (result) {
    return (
      <div>
        <PageHeader title="Compte créé" onBack={() => navigate({ to: ROUTES.superAdmins })} backLabel="Administrateurs" />
        <div className="space-y-4">
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-jade-pale">
              <Check className="h-7 w-7 text-jade" />
            </div>
            <h2 className="text-lg font-semibold text-navy-deep">Compte {result.user.matricule} créé</h2>
            <p className="mt-1 text-sm text-slate">Rôle : Administrateur</p>
          </div>

          <Card>
            <CardContent>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">Mot de passe provisoire</p>
              <div className="flex items-center gap-3 rounded-xl bg-navy-deep px-4 py-3">
                <span className="flex-1 font-mono text-lg font-medium tracking-wider text-white select-all">
                  {result.temporaryPassword}
                </span>
                <button onClick={copy}
                  className="flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 transition-colors">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copié" : "Copier"}
                </button>
              </div>
            </CardContent>
          </Card>

          <Card variant="danger">
            <CardContent>
              <p className="text-sm text-rust font-medium mb-1">Affiché une seule fois</p>
              <p className="text-xs text-slate">Ce mot de passe ne peut pas être récupéré. Transmettez-le immédiatement.</p>
            </CardContent>
          </Card>

          <Card variant="info">
            <CardContent>
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-navy-base">Ce qui se passera</p>
              <div className="space-y-3">
                {[
                  `Se connecter avec le matricule ${result.user.matricule} et ce mot de passe`,
                  "Redirection automatique vers l'écran de changement de mot de passe",
                  "Accès au dashboard admin après validation",
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-navy-base text-[10px] font-bold text-white">{i + 1}</span>
                    <p className="text-sm text-ink">{step}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.superAdmins })}>
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Créer un administrateur" onBack={() => navigate({ to: ROUTES.superAdmins })} backLabel="Administrateurs" />
      <div className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate flex items-center gap-1.5">
              <UserPlus className="h-3.5 w-3.5" /> Informations du compte
            </h2>
            <div className="space-y-3">
              <Input label="Matricule *" placeholder="ex : ADMIN-04" mono
                value={matricule} onChange={(e) => setMatricule(e.target.value.toUpperCase())}
                helper="Sera l'identifiant de connexion" />
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Rôle</label>
                <select disabled className="h-11 w-full rounded-lg border border-fog bg-slate-pale px-3.5 text-sm text-slate cursor-not-allowed">
                  <option>Administrateur</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="info">
          <CardContent>
            <div className="flex items-start gap-2.5">
              <Shield className="h-4 w-4 flex-shrink-0 text-navy-base mt-0.5" />
              <p className="text-sm text-navy-base">
                Le mot de passe provisoire sera généré automatiquement et affiché <strong>une seule fois</strong>.
              </p>
            </div>
          </CardContent>
        </Card>

        {createAdmin.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{createAdmin.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.superAdmins })}>Annuler</Button>
          <Button variant="superadmin" fullWidth loading={createAdmin.isPending}
            disabled={!matricule.trim()} onClick={onCreate} icon={<UserPlus className="h-4 w-4" />}>
            Créer le compte
          </Button>
        </div>
      </div>
    </div>
  );
}
