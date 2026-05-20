import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Send, Eye, Search, User, X } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useSendNotification, usePromotions, useGroups, useStudents } from "@/features/admin/hooks/useAdmin";
import type { Student } from "@/features/admin/types";
import { ROUTES } from "@/shared/constants";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/admin/messages")({
  component: () => (
    <ProtectedRoute roles={["ADMIN", "SUPER_ADMIN"]}>
      <AppShell><SendMessagePage /></AppShell>
    </ProtectedRoute>
  ),
});

type Scope = "ALL" | "PROMOTION" | "GROUP" | "INDIVIDUAL";

function SendMessagePage() {
  const navigate = useNavigate();
  const sendNotification = useSendNotification();
  const { data: promotions } = usePromotions();

  const [scope,   setScope]   = useState<Scope>("ALL");
  const [promoId, setPromoId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [title,   setTitle]   = useState("");
  const [body,    setBody]    = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  useEffect(() => {
    if (promotions?.length && !promoId) {
      setPromoId(promotions[0].id);
    }
  }, [promotions, promoId]);

  const { data: groups } = useGroups(
    scope === "GROUP" || scope === "INDIVIDUAL" ? promoId || undefined : undefined,
  );

  const searchQuery = studentSearch.trim();
  const { data: studentsPage, isLoading: searchingStudents } = useStudents({
    promotionId: scope === "INDIVIDUAL" ? promoId : undefined,
    search: scope === "INDIVIDUAL" && searchQuery.length >= 2 ? searchQuery : undefined,
    size: 15,
  });

  const promo = promotions?.find((p) => p.id === promoId);
  const group = groups?.find((g) => g.id === groupId);

  const recipients =
    scope === "ALL"         ? (promotions ?? []).reduce((a, p) => a + p.studentCount, 0)
    : scope === "PROMOTION" ? (promo?.studentCount ?? 0)
    : scope === "GROUP"     ? (group?.memberCount ?? 0)
    : selectedStudent       ? 1
    : 0;

  function onScopeChange(next: Scope) {
    setScope(next);
    setGroupId("");
    setSelectedStudent(null);
    setStudentSearch("");
  }

  function send() {
    if (scope === "INDIVIDUAL" && !selectedStudent) return;

    sendNotification.mutate(
      {
        title,
        message: body,
        type: "ANNONCE",
        recipientScope: scope,
        promotionId: scope !== "ALL" ? promoId : undefined,
        groupId: scope === "GROUP" ? groupId : undefined,
        recipientId: scope === "INDIVIDUAL" ? selectedStudent?.id : undefined,
      },
      { onSuccess: () => navigate({ to: ROUTES.adminDashboard }) },
    );
  }

  const canSend =
    title.trim().length > 0
    && body.trim().length > 0
    && (scope !== "GROUP" || !!groupId)
    && (scope !== "INDIVIDUAL" || !!selectedStudent)
    && (scope === "ALL" || !!promoId);

  return (
    <div>
      <PageHeader title="Envoyer un message" />
      <div className="space-y-4">
        <Card>
          <CardContent>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-slate">Destinataires</h2>
            <div className="mb-4 grid grid-cols-2 gap-1 sm:grid-cols-4">
              {([["ALL", "Tous"], ["PROMOTION", "Promotion"], ["GROUP", "Groupe"], ["INDIVIDUAL", "Élève"]] as [Scope, string][]).map(([s, label]) => (
                <button key={s} type="button" onClick={() => onScopeChange(s)}
                  className={cn("rounded-lg py-2 text-xs font-medium transition-colors border",
                    scope === s ? "bg-navy-base text-white border-navy-base" : "bg-white text-slate border-fog hover:border-navy-light",
                  )}>
                  {label}
                </button>
              ))}
            </div>

            {(scope === "PROMOTION" || scope === "GROUP" || scope === "INDIVIDUAL") && (
              <div className="mb-3">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Promotion</label>
                <select
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={promoId}
                  onChange={(e) => {
                    setPromoId(e.target.value);
                    setGroupId("");
                    setSelectedStudent(null);
                    setStudentSearch("");
                  }}
                >
                  <option value="">Sélectionner une promotion</option>
                  {(promotions ?? []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {scope === "GROUP" && (
              <div className="mb-3">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Groupe</label>
                <select
                  className="h-11 w-full rounded-lg border border-fog bg-white px-3.5 text-sm text-ink focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                >
                  <option value="">Sélectionner un groupe</option>
                  {(groups ?? []).map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
            )}

            {scope === "INDIVIDUAL" && (
              <div className="mb-3 space-y-3">
                <Input
                  label="Rechercher un élève"
                  placeholder="Matricule, nom ou prénom…"
                  value={studentSearch}
                  onChange={(e) => {
                    setStudentSearch(e.target.value);
                    setSelectedStudent(null);
                  }}
                  leftIcon={<Search className="h-4 w-4" />}
                  helper="Saisissez au moins 2 caractères (ex. 2026-001)"
                />

                {selectedStudent ? (
                  <div className="flex items-center justify-between rounded-lg border border-jade/30 bg-jade-pale px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-jade text-white">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-navy-deep">
                          {selectedStudent.prenom} {selectedStudent.nom}
                        </p>
                        <p className="font-mono text-xs text-slate">{selectedStudent.matricule}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(null)}
                      className="rounded-lg p-1.5 text-slate hover:bg-white hover:text-rust"
                      aria-label="Retirer la sélection"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    {searchQuery.length >= 2 && searchingStudents && (
                      <p className="text-xs text-slate">Recherche en cours…</p>
                    )}
                    {searchQuery.length >= 2 && !searchingStudents && studentsPage?.content?.length === 0 && (
                      <p className="text-xs text-rust">Aucun élève trouvé pour « {searchQuery} »</p>
                    )}
                    {searchQuery.length >= 2 && (studentsPage?.content?.length ?? 0) > 0 && (
                      <ul className="max-h-48 overflow-y-auto rounded-lg border border-fog divide-y divide-fog">
                        {studentsPage!.content.map((s) => (
                          <li key={s.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedStudent(s);
                                setStudentSearch(s.matricule);
                              }}
                              className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-navy-mist"
                            >
                              <span className="text-sm font-medium text-ink">
                                {s.prenom} {s.nom}
                              </span>
                              <span className="font-mono text-xs text-slate">{s.matricule}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {searchQuery.length > 0 && searchQuery.length < 2 && (
                      <p className="text-xs text-slate">Tapez au moins 2 caractères pour lancer la recherche.</p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="mt-4 space-y-3">
              <Input label="Titre *" placeholder="ex : Modification du planning" value={title}
                onChange={(e) => setTitle(e.target.value)} helper={`${title.length}/200`} />
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate">Message <span className="text-rust">*</span></label>
                <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)}
                  placeholder="Contenu du message…"
                  className="w-full resize-none rounded-lg border border-fog bg-white px-3.5 py-3 text-sm text-ink placeholder:text-slate/50 focus:border-navy-light focus:outline-none focus:ring-2 focus:ring-navy-light/40" />
              </div>
            </div>
          </CardContent>
        </Card>

        {(title || body) && (
          <Card variant="info">
            <CardContent>
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" /> Aperçu
              </h2>
              {title && <p className="text-sm font-semibold text-navy-deep">{title}</p>}
              {body  && <p className="mt-1 text-sm text-ink line-clamp-3">{body}</p>}
              <p className="mt-2 text-xs text-slate">
                → {recipients} destinataire{recipients > 1 ? "s" : ""}
                {scope === "INDIVIDUAL" && selectedStudent && (
                  <> · <span className="font-mono">{selectedStudent.matricule}</span></>
                )}
              </p>
            </CardContent>
          </Card>
        )}

        {sendNotification.error && (
          <p className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{sendNotification.error.message}</p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sticky bottom-16 lg:bottom-0 bg-navy-mist py-3 -mx-4 px-4 lg:mx-0 lg:px-0">
          <Button variant="ghost" fullWidth onClick={() => navigate({ to: ROUTES.adminDashboard })}>Annuler</Button>
          <Button variant="primary" fullWidth loading={sendNotification.isPending}
            disabled={!canSend} onClick={send} icon={<Send className="h-4 w-4" />}>
            Envoyer le message
          </Button>
        </div>
      </div>
    </div>
  );
}
