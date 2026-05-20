import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, Check, Download } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Badge } from "@/shared/components/ui/Badge";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useImportStudents, usePromotions } from "@/features/admin/hooks/useAdmin";
import { studentsApi } from "@/features/admin/api/admin.api";
import type { ImportResult } from "@/features/admin/types";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/students/import")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><ImportPage /></AppShell>
    </ProtectedRoute>
  ),
});

type Step = 1 | 2;

function ImportPage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [promoId, setPromoId] = useState("");
  const [fileName, setFileName] = useState("");
  const [overwrite, setOverwrite] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const { data: promotions } = usePromotions();
  const importStudents = useImportStudents();

  function handleFile(file: File) {
    if (!promoId) return;
    setFileName(file.name);
    importStudents.mutate(
      { file, promotionId: promoId, overwrite },
      {
        onSuccess: (data) => {
          setResult(data);
          setStep(2);
        },
      },
    );
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  const stepLabels = [
    { n: 1, label: "Upload" },
    { n: 2, label: "Résultat" },
  ] as const;

  return (
    <div>
      <PageHeader title="Import Excel" onBack={() => navigate({ to: ROUTES.adminStudents })} backLabel="Élèves" />

      <div className="mb-5 flex items-center">
        {stepLabels.map((s, i) => (
          <div key={s.n} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                  step > s.n ? "bg-jade text-white"
                    : step === s.n ? "bg-navy-base text-white"
                    : "bg-fog text-slate",
                )}
              >
                {step > s.n ? <Check className="h-3.5 w-3.5" /> : s.n}
              </div>
              <span className={cn("text-xs font-medium", step === s.n ? "text-navy-base" : "text-slate")}>
                {s.label}
              </span>
            </div>
            {i < stepLabels.length - 1 && (
              <div className={cn("mx-2 h-px flex-1", step > s.n ? "bg-jade" : "bg-fog")} />
            )}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <CardContent>
              <div className="mb-3">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">
                  Promotion *
                </label>
                <select
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={promoId}
                  onChange={(e) => setPromoId(e.target.value)}
                >
                  <option value="">Sélectionner une promotion</option>
                  {(promotions ?? []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                onClick={() => promoId && fileRef.current?.click()}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors",
                  !promoId && "pointer-events-none opacity-50",
                  isDragging ? "border-navy-light bg-navy-pale" : "border-fog hover:border-navy-light hover:bg-navy-mist",
                )}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-navy-pale">
                  <Upload className="h-6 w-6 text-navy-base" />
                </div>
                <p className="text-sm font-medium text-navy-deep">Glisser-déposer votre fichier</p>
                <p className="mt-1 text-xs text-slate">ou cliquez pour parcourir · .xlsx · max 10 Mo</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
              />

              {importStudents.error && (
                <p className="mt-3 rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">
                  {importStudents.error.message}
                </p>
              )}

              <div className="mt-3 flex items-center justify-between">
                <label className="flex cursor-pointer select-none items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOverwrite(!overwrite)}
                    className={cn("h-5 w-9 rounded-full transition-colors", overwrite ? "bg-navy-base" : "bg-fog")}
                  >
                    <span
                      className={cn(
                        "mt-0.5 block h-4 w-4 rounded-full bg-white shadow transition-transform",
                        overwrite ? "translate-x-4 ml-0.5" : "translate-x-0.5",
                      )}
                    />
                  </button>
                  <span className="text-xs text-slate">Écraser si matricule existant</span>
                </label>
                <button
                  type="button"
                  className="flex items-center gap-1 text-xs text-navy-base hover:underline"
                  onClick={() => studentsApi.downloadTemplate()}
                >
                  <Download className="h-3 w-3" /> Modèle Excel
                </button>
              </div>
            </CardContent>
          </Card>

          {importStudents.isPending && (
            <p className="text-center text-sm text-slate">Import en cours…</p>
          )}
        </div>
      )}

      {step === 2 && result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-fog bg-white p-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-jade-pale">
              <FileSpreadsheet className="h-5 w-5 text-jade" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{fileName || "import.xlsx"}</p>
              <p className="text-xs text-slate">{result.totalRows} lignes traitées</p>
            </div>
            <span className="text-xs font-medium text-jade">Terminé</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { val: result.successRows, label: "Importés", bg: "bg-jade-pale", text: "text-jade" },
              { val: result.duplicateRows, label: "Doublons", bg: "bg-gold-pale", text: "text-gold" },
              { val: result.failedRows, label: "Erreurs", bg: "bg-rust-pale", text: "text-rust" },
            ].map((s) => (
              <div key={s.label} className={cn("rounded-xl p-3 text-center", s.bg)}>
                <div className={cn("text-2xl font-bold", s.text)}>{s.val}</div>
                <div className={cn("mt-0.5 text-xs", s.text)}>{s.label}</div>
              </div>
            ))}
          </div>

          {result.errors.length > 0 && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate">
                  Lignes avec problèmes
                </h2>
                <div className="divide-y divide-fog">
                  {result.errors.map((err, idx) => (
                    <div key={`${err.line}-${idx}`} className="flex items-center gap-3 py-2.5">
                      <span className="w-8 font-mono text-xs text-slate">L.{err.line}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-rust">{err.message}</p>
                        {err.field && <p className="text-xs text-slate">Champ : {err.field}</p>}
                      </div>
                      <Badge variant="ANNULEE">
                        {err.field === "matricule" ? "Doublon" : "Erreur"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="ghost" fullWidth onClick={() => { setStep(1); setResult(null); }}>
              Nouvel import
            </Button>
            <Button variant="primary" fullWidth onClick={() => navigate({ to: ROUTES.adminStudents })}>
              Voir la liste des élèves
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
