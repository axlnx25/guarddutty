import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Wand2, AlertTriangle } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useGenerateGroups, usePromotions } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/admin/groups/generate")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><GroupGeneratePage /></AppShell>
    </ProtectedRoute>
  ),
});

function GroupGeneratePage() {
  const navigate = useNavigate();
  const { data: promotions } = usePromotions();
  const generateGroups = useGenerateGroups();

  const [promoId, setPromoId] = useState("");
  const [groupSize, setGroupSize] = useState(4);
  const [reset, setReset] = useState(false);

  // Auto-select first promotion once loaded
  useEffect(() => {
    if (!promoId && promotions && promotions.length > 0) {
      setPromoId(promotions[0].id);
    }
  }, [promotions, promoId]);

  const promo = promotions?.find((p) => p.id === promoId);
  const studentCount = promo?.studentCount ?? 0;
  const fullGroups   = Math.floor(studentCount / groupSize);
  const remainder    = studentCount % groupSize;
  const totalGroups  = fullGroups + (remainder > 0 ? 1 : 0);

  function generate() {
    generateGroups.mutate(
      { promotionId: promoId, groupSize, reset },
      { onSuccess: () => navigate({ to: ROUTES.adminGroups }) },
    );
  }

  return (
    <div>
      <PageHeader title="Générer les groupes" onBack={() => navigate({ to: ROUTES.adminGroups })} backLabel="Groupes" />
      <div className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Paramètres</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Promotion</label>
                <select className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={promoId} onChange={(e) => setPromoId(e.target.value)}>
                  {(promotions ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Taille des groupes</label>
                <div className="relative">
                  <input type="number" min={2} max={20} value={groupSize}
                    onChange={(e) => setGroupSize(Number(e.target.value))}
                    className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 pr-16 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate">élèves</span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-navy-mist px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Réinitialiser les groupes existants</p>
                  <p className="mt-0.5 text-xs text-slate">{reset ? "Tous les groupes seront supprimés et recréés" : "Seuls les élèves sans groupe seront répartis"}</p>
                </div>
                <button type="button" onClick={() => setReset((v) => !v)}
                  className={`relative flex-shrink-0 h-6 w-11 rounded-full transition-colors duration-200 ${reset ? "bg-navy-base" : "bg-fog"}`}>
                  <span className={`absolute top-0.5 left-0 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${reset ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Aperçu</h2>
            <div className="divide-y divide-fog">
              {[
                { label: "Élèves à répartir", value: studentCount, color: "text-ink" },
                { label: "Groupes complets",   value: `${fullGroups} × ${groupSize}`, color: "text-jade" },
                { label: "Groupe restant",     value: remainder > 0 ? `1 × ${remainder}` : "Aucun", color: remainder > 0 ? "text-gold" : "text-jade" },
                { label: "Total créés",        value: totalGroups, color: "text-navy-base" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-slate">{row.label}</span>
                  <span className={`font-semibold ${row.color}`}>{String(row.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {reset && promo && promo.groupCount > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-rust/20 bg-rust-pale px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rust" />
            <p className="text-sm text-rust">{promo.groupCount} groupes existants seront supprimés.</p>
          </div>
        )}

        {generateGroups.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{generateGroups.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminGroups })}>Annuler</Button>
          <Button variant="primary" fullWidth loading={generateGroups.isPending} onClick={generate}
            disabled={!promoId} icon={<Wand2 className="h-4 w-4" />}>
            Générer {totalGroups} groupes
          </Button>
        </div>
      </div>
    </div>
  );
}
