import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, FileSpreadsheet, FileType, Info } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { PromotionSelector } from "@/shared/components/ui/PromotionSelector";
import { usePromotions } from "@/features/admin/hooks/useAdmin";
import { exportApi } from "@/features/admin/api/admin.api";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/export")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><ExportPage /></AppShell>
    </ProtectedRoute>
  ),
});

const OPTIONS = [
  { category: "Élèves",  label: "Liste élèves — Excel",        format: "xlsx" as const, type: "students" as const, icon: <FileSpreadsheet className="h-5 w-5" />, iconBg: "bg-jade-pale", iconColor: "text-jade",  desc: "Nom, prénom, groupe, statut · inclut les matricules" },
  { category: "Élèves",  label: "Liste élèves — PDF",          format: "pdf"  as const, type: "students" as const, icon: <FileType        className="h-5 w-5" />, iconBg: "bg-rust-pale", iconColor: "text-rust",  desc: "Tableau imprimable par promotion" },
  { category: "Planning", label: "Planning — Excel",           format: "xlsx" as const, type: "planning" as const, icon: <FileSpreadsheet className="h-5 w-5" />, iconBg: "bg-jade-pale", iconColor: "text-jade",  desc: "Créneaux, groupes, positions N/S" },
  { category: "Planning", label: "Planning — PDF (permanence)",   format: "pdf"  as const, type: "planning" as const, icon: <FileType        className="h-5 w-5" />, iconBg: "bg-rust-pale", iconColor: "text-rust",  desc: "Format imprimable · sans matricules" },
  { category: "Audit",   label: "Journal d'audit — CSV",       format: "csv"  as const, type: "audit"    as const, icon: <FileSpreadsheet className="h-5 w-5" />, iconBg: "bg-slate-pale", iconColor: "text-slate", desc: "Toutes les actions horodatées" },
];

function ExportPage() {
  const [promoId, setPromoId] = useState<string | null>(null);
  const [from,    setFrom]    = useState("2026-05-01");
  const [to,      setTo]      = useState("2026-05-31");
  const [loading, setLoading] = useState<string | null>(null);

  const { data: promotions } = usePromotions();
  const categories = [...new Set(OPTIONS.map((o) => o.category))];

  async function handleExport(opt: typeof OPTIONS[0]) {
    const key = `${opt.type}-${opt.format}`;
    setLoading(key);
    try {
      await exportApi.download(opt.type, opt.format, {
        promotionId: promoId ?? undefined,
        from,
        to,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-navy-deep tracking-tight">Exporter des données</h1>
        <p className="mt-0.5 text-xs text-slate">Généré côté serveur</p>
      </div>

      <Card className="mb-4">
        <CardContent>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">Périmètre</h2>
          <PromotionSelector promotions={promotions ?? []} activeId={promoId} onChange={setPromoId} />
          <div className="grid grid-cols-2 gap-3 mt-1">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Du</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                className="h-11 w-full rounded-lg border border-fog bg-white px-3 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Au</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
                className="h-11 w-full rounded-lg border border-fog bg-white px-3 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
            </div>
          </div>
        </CardContent>
      </Card>

      {categories.map((cat) => (
        <div key={cat} className="mb-4">
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate">{cat}</h2>
          <div className="space-y-2">
            {OPTIONS.filter((o) => o.category === cat).map((opt) => {
              const key = `${opt.type}-${opt.format}`;
              return (
                <button key={key} onClick={() => handleExport(opt)} disabled={loading === key}
                  className="flex w-full items-center gap-3 rounded-2xl border border-fog bg-white p-3.5 text-left transition-colors hover:bg-slate-pale/50 disabled:opacity-50">
                  <div className={cn("flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl", opt.iconBg)}>
                    <span className={opt.iconColor}>{opt.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink">{opt.label}</p>
                    <p className="text-xs text-slate mt-0.5">{opt.desc}</p>
                  </div>
                  <Download className={cn("h-4 w-4 flex-shrink-0 text-slate", loading === key && "animate-bounce")} />
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-start gap-2 rounded-xl border border-navy-light/20 bg-navy-pale px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-navy-base" />
        <p className="text-xs text-navy-base">Les matricules sont inclus dans les exports admin. Les exports planning publics les masquent.</p>
      </div>
    </div>
  );
}
