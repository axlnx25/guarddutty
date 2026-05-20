import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Settings, BarChart2 } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { SkeletonCard } from "@/shared/components/ui/Skeleton";
import { usePromotions, useCreatePromotion } from "@/features/admin/hooks/useAdmin";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/superadmin/promotions")({
  component: () => (
    <ProtectedRoute roles={["SUPER_ADMIN"]}>
      <AppShell><PromotionListPage /></AppShell>
    </ProtectedRoute>
  ),
});

function PromotionListPage() {
  const navigate = useNavigate();
  const { data: promotions, isLoading } = usePromotions();
  const createPromotion = useCreatePromotion();

  const [showForm,      setShowForm]      = useState(false);
  const [form,          setForm]          = useState({ name: "", code: "", anneeScolaire: "" });

  function set(f: string, v: string) { setForm((p) => ({ ...p, [f]: v })); }

  function create() {
    createPromotion.mutate(form, {
      onSuccess: () => { setShowForm(false); setForm({ name: "", code: "", anneeScolaire: "" }); },
    });
  }

  const active   = (promotions ?? []).filter((p) => p.isActive);
  const archived = (promotions ?? []).filter((p) => !p.isActive);

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Promotions</h1>
          <p className="mt-0.5 text-xs text-slate">{active.length} actives · {archived.length} archivée{archived.length > 1 ? "s" : ""}</p>
        </div>
        <Button variant="superadmin" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setShowForm(true)}>
          Nouvelle
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({length:2}).map((_,i)=><SkeletonCard key={i}/>)}</div>
      ) : (
        <>
          <div className="space-y-3 mb-5">
            {active.map((p) => (
              <Card key={p.id} className="overflow-hidden">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gold-pale text-lg font-bold text-gold">
                    {p.code.slice(-2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-navy-deep">{p.name}</span>
                      <Badge variant="ACTIF">Active</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-xs text-slate">{p.code}</span>
                      <span className="text-xs text-slate">· {p.anneeScolaire}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {[{ v: p.studentCount, l: "élèves" }, { v: p.groupCount, l: "groupes" }, { v: p.hasConfig ? "Oui" : "Non", l: "config" }].map((s) => (
                        <div key={s.l} className="rounded-md bg-navy-mist px-2 py-1 text-center">
                          <div className="text-xs font-semibold text-navy-deep">{s.v}</div>
                          <div className="text-[9px] text-slate">{s.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-fog text-slate hover:border-navy-light hover:text-navy-base transition-colors" aria-label="Configurer">
                      <Settings className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {archived.length > 0 && (
            <>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">Archivées</h2>
              {archived.map((p) => (
                <Card key={p.id} className="overflow-hidden opacity-60 mb-3">
                  <div className="flex items-center gap-3 p-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-slate-pale text-lg font-bold text-slate">{p.code.slice(-2)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate">{p.name}</span>
                        <Badge variant="SUSPENDU">Archivée</Badge>
                      </div>
                      <span className="font-mono text-xs text-slate">{p.code} · {p.anneeScolaire}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </>
          )}
        </>
      )}

      {showForm && (
        <Card className="mt-4">
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Nouvelle promotion</h2>
            <div className="space-y-3">
              <Input label="Nom *" placeholder="ex : Promotion 2026" value={form.name} onChange={(e) => set("name", e.target.value)} />
              <Input label="Code unique *" placeholder="ex : PROMO-2026" mono value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} />
              <Input label="Année scolaire *" placeholder="2026-2027" value={form.anneeScolaire} onChange={(e) => set("anneeScolaire", e.target.value)} />
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-gold-pale border border-gold/20 px-3 py-2.5">
              <span className="text-gold mt-0.5 text-xs">⚠</span>
              <p className="text-xs text-[#633806]">La configuration sera définie après création.</p>
            </div>
            {createPromotion.error && (
              <p className="mt-2 rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{createPromotion.error.message}</p>
            )}
            <div className="mt-4 flex gap-2">
              <Button variant="ghost" fullWidth onClick={() => setShowForm(false)}>Annuler</Button>
              <Button variant="superadmin" fullWidth loading={createPromotion.isPending}
                disabled={!form.name || !form.code || !form.anneeScolaire} onClick={create}>
                Créer la promotion
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
