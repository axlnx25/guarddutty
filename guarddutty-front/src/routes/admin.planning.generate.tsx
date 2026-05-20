import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { RefreshCcw, AlertTriangle } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useGeneratePlanning, usePromotions, useDuties } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/planning/generate")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><PlanningGeneratePage /></AppShell>
    </ProtectedRoute>
  ),
});

function PlanningGeneratePage() {
  const navigate  = useNavigate();
  const { data: promotions } = usePromotions();
  const generatePlanning = useGeneratePlanning();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [promoId,   setPromoId]   = useState("");
  const [fromDate,  setFrom]      = useState(tomorrow.toISOString().slice(0, 10));
  const [overwrite, setOverwrite] = useState(true);

  // Auto-select first promotion once loaded
  useEffect(() => {
    if (!promoId && promotions && promotions.length > 0) {
      setPromoId(promotions[0].id);
    }
  }, [promotions, promoId]);

  const { data: duties } = useDuties({ promotionId: promoId || undefined });
  const planned   = (duties ?? []).filter((d) => d.status === "PLANIFIEE").length;
  const done      = (duties ?? []).filter((d) => d.status === "TERMINEE").length;
  const cancelled = (duties ?? []).filter((d) => d.status === "ANNULEE").length;

  function generate() {
    generatePlanning.mutate(
      { promotionId: promoId, fromDate, forceOverwrite: overwrite },
      { onSuccess: () => navigate({ to: ROUTES.adminPlanning }) },
    );
  }

  return (
    <div>
      <PageHeader title="Régénérer le planning" onBack={() => navigate({ to: ROUTES.adminPlanning })} backLabel="Planning" />
      <div className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Planning actuel</h2>
            <div className="divide-y divide-fog text-sm">
              <div className="flex justify-between py-2"><span className="text-slate">Planifiés</span><span className="font-semibold text-navy-base">{planned}</span></div>
              <div className="flex justify-between py-2"><span className="text-slate">Terminés</span><span className="font-semibold text-jade">{done}</span></div>
              <div className="flex justify-between py-2"><span className="text-slate">Annulés</span><span className="font-semibold text-rust">{cancelled}</span></div>
            </div>
          </CardContent>
        </Card>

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
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Générer à partir du</label>
                <input type="date" value={fromDate} onChange={(e) => setFrom(e.target.value)}
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-navy-mist px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Écraser les planifiés existants</p>
                  <p className="mt-0.5 text-xs text-slate">{overwrite ? "Les futurs planifiés seront supprimés et recréés" : "Seuls les créneaux manquants seront ajoutés"}</p>
                </div>
                <button type="button" onClick={() => setOverwrite((v) => !v)}
                  className={cn("relative flex-shrink-0 h-6 w-11 rounded-full transition-colors duration-200", overwrite ? "bg-navy-base" : "bg-fog")}>
                  <span className={cn("absolute top-0.5 left-0 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200", overwrite ? "translate-x-5" : "translate-x-0.5")} />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-start gap-2 rounded-xl border border-rust/20 bg-rust-pale px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rust" />
          <p className="text-xs text-rust">Les créneaux <strong>terminés et en cours</strong> ne seront jamais modifiés.</p>
        </div>

        {generatePlanning.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{generatePlanning.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminPlanning })}>Annuler</Button>
          <Button variant="primary" fullWidth loading={generatePlanning.isPending} onClick={generate}
            disabled={!promoId} icon={<RefreshCcw className="h-4 w-4" />}>
            Confirmer et régénérer
          </Button>
        </div>
      </div>
    </div>
  );
}
