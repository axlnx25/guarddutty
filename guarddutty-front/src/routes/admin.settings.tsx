import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Save, AlertTriangle } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { useSettings, useUpdateSettings, usePromotions } from "@/features/admin/hooks/useAdmin";
import type { UpdateSettingsRequest } from "@/features/admin/types";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/settings")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><SettingsPage /></AppShell>
    </ProtectedRoute>
  ),
});

function SettingsPage() {
  const { data: promotions } = usePromotions();
  const [promoId, setPromoId] = useState<string | null>(null);

  const activePromoId = promoId ?? promotions?.[0]?.id ?? "";
  const { data: settings, isLoading } = useSettings(activePromoId);
  const updateSettings = useUpdateSettings();

  const [form, setForm] = useState<UpdateSettingsRequest>({
    startHour: "06:00", endHour: "18:00", slotDuration: 2,
    groupSize: 4, alertDelay: 15, planningDays: 30,
  });

  useEffect(() => {
    if (settings) {
      setForm({
        startHour:   settings.startHour,
        endHour:     settings.endHour,
        slotDuration: settings.slotDuration,
        groupSize:   settings.groupSize,
        alertDelay:  settings.alertDelay,
        planningDays: settings.planningDays,
      });
    }
  }, [settings]);

  const original = settings;
  const dirty = original ? JSON.stringify(form) !== JSON.stringify({
    startHour: original.startHour, endHour: original.endHour,
    slotDuration: original.slotDuration, groupSize: original.groupSize,
    alertDelay: original.alertDelay, planningDays: original.planningDays,
  }) : false;

  function set(field: keyof UpdateSettingsRequest, value: string | number) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function save() {
    updateSettings.mutate({ promotionId: activePromoId, data: form });
  }

  const slotsPerDay = original
    ? Math.floor((timeToMin(form.endHour) - timeToMin(form.startHour)) / (form.slotDuration * 60))
    : 0;
  const origSlots = original
    ? Math.floor((timeToMin(original.endHour) - timeToMin(original.startHour)) / (original.slotDuration * 60))
    : 0;

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-7 w-48" />{Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-40 rounded-2xl"/>)}</div>;
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Configuration</h1>
        <p className="mt-0.5 text-xs text-slate">Paramètres métier par promotion</p>
      </div>

      <PromotionSelector promotions={promotions ?? []} activeId={promoId} onChange={setPromoId} autoSelectFirst showAll={false} />

      <div className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Horaires</h2>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Début</label>
                <input type="time" value={form.startHour} onChange={(e) => set("startHour", e.target.value)}
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 font-mono text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Fin</label>
                <input type="time" value={form.endHour} onChange={(e) => set("endHour", e.target.value)}
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 font-mono text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Durée créneau</label>
              <div className="relative">
                <input type="number" min={1} max={24} step={1} value={form.slotDuration}
                  onChange={(e) => set("slotDuration", Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 pr-14 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate">h</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Groupes & Notifications</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Taille groupe</label>
                <div className="relative">
                  <input type="number" min={2} max={20} value={form.groupSize}
                    onChange={(e) => set("groupSize", Number(e.target.value))}
                    className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 pr-12 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate">élèves</span>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Alerte avant</label>
                <div className="relative">
                  <input type="number" min={0} max={120} value={form.alertDelay}
                    onChange={(e) => set("alertDelay", Number(e.target.value))}
                    className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 pr-10 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate">min</span>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Horizon planning</label>
                <div className="relative">
                  <input type="number" min={7} max={365} value={form.planningDays}
                    onChange={(e) => set("planningDays", Number(e.target.value))}
                    className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 pr-8 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate">j</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {original && (
          <Card variant={dirty ? "warning" : "muted"}>
            <CardContent>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Aperçu de l'impact</h2>
              <div className="divide-y divide-fog text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate">Créneaux par jour</span>
                  <span className={cn("font-semibold", slotsPerDay !== origSlots ? "text-gold" : "text-ink")}>
                    {slotsPerDay}
                    {slotsPerDay !== origSlots && <span className="ml-2 text-xs font-normal text-slate line-through">{origSlots}</span>}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate">Créneaux sur l'horizon</span>
                  <span className="font-semibold text-ink">{slotsPerDay * form.planningDays}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {dirty && (
          <div className="flex items-start gap-2 rounded-xl border border-rust/20 bg-rust-pale px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rust" />
            <p className="text-xs text-rust">La sauvegarde <strong>régénère automatiquement</strong> le planning de cette promotion.</p>
          </div>
        )}

        {updateSettings.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{updateSettings.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => settings && setForm({ startHour: settings.startHour, endHour: settings.endHour, slotDuration: settings.slotDuration, groupSize: settings.groupSize, alertDelay: settings.alertDelay, planningDays: settings.planningDays })} disabled={!dirty}>
            Annuler les modifications
          </Button>
          <Button variant="primary" fullWidth loading={updateSettings.isPending} onClick={save}
            disabled={!dirty} icon={<Save className="h-4 w-4" />}>
            Sauvegarder et régénérer
          </Button>
        </div>
      </div>
    </div>
  );
}

function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
