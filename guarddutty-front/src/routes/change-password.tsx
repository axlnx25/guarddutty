import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Lock, Eye, EyeOff, Check, X, ShieldAlert } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Card } from "@/shared/components/ui/Card";
import { useAuthStore } from "@/shared/store/authStore";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { authApi } from "@/features/auth/api/auth.api";
import { ApiException } from "@/shared/lib/apiClient";
import { cn } from "@/shared/lib/cn";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/change-password")({
  component: () => (
    <ProtectedRoute>
      <ChangePasswordPage />
    </ProtectedRoute>
  ),
});

function ChangePasswordPage() {
  const navigate           = useNavigate();
  const setPasswordChanged = useAuthStore((s) => s.setPasswordChanged);
  const user               = useAuthStore((s) => s.user);

  const [current,  setCurrent]  = useState("");
  const [next,     setNext]     = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [show,     setShow]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const checks = useMemo(() => ({
    length: next.length >= 8,
    upper:  /[A-Z]/.test(next),
    digit:  /\d/.test(next),
    match:  next.length > 0 && next === confirm,
  }), [next, confirm]);

  const allValid = Object.values(checks).every(Boolean) && current.length > 0;
  const strength = [checks.length, checks.upper, checks.digit, next.length >= 12].filter(Boolean).length;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!allValid) return;
    setLoading(true);
    setError(null);

    try {
      await authApi.changePassword({
        currentPassword: current,
        newPassword: next,
        confirmPassword: confirm,
      });
      setPasswordChanged();

      // Redirection selon le rôle
      const dest =
        user?.role === "SUPER_ADMIN" ? ROUTES.superDashboard
        : user?.role === "ADMIN"     ? ROUTES.adminDashboard
        :                              ROUTES.studentDashboard;
      navigate({ to: dest });

    } catch (err) {
      if (err instanceof ApiException) {
        if (err.code === "INVALID_CURRENT_PASSWORD") {
          setError("Le mot de passe actuel est incorrect.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Une erreur est survenue. Réessayez.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-navy-mist pb-10">
      <div className="bg-navy-deep px-6 py-8 text-white md:px-10 md:py-10">
        <div className="mx-auto max-w-xl">
          <h1 className="text-2xl font-semibold tracking-tight">Sécuriser votre compte</h1>
          <p className="mt-1 text-sm text-white/70">Première connexion</p>
        </div>
      </div>

      <div className="mx-auto -mt-4 max-w-xl px-4 md:px-0">
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-gold-pale px-4 py-3.5 text-sm text-gold">
          <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>
            Vous devez définir un nouveau mot de passe avant de continuer.
            Votre mot de passe provisoire ne sera plus valide.
          </span>
        </div>

        <Card className="p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Mot de passe actuel (provisoire)"
              type={show ? "text" : "password"}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button type="button" onClick={() => setShow((v) => !v)} className="text-slate">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              required
            />

            <div>
              <Input
                label="Nouveau mot de passe"
                type={show ? "text" : "password"}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("h-1 flex-1 rounded-full",
                    i < strength
                      ? strength <= 1 ? "bg-rust" : strength === 2 ? "bg-gold" : "bg-jade"
                      : "bg-fog",
                  )} />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate">
                Force :{" "}
                {strength <= 1 ? "Faible" : strength === 2 ? "Moyen" : strength === 3 ? "Bon" : "Fort"}
              </p>
            </div>

            <Input
              label="Confirmer le nouveau mot de passe"
              type={show ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              required
            />

            <ul className="space-y-1.5 rounded-lg bg-navy-mist px-3.5 py-3 text-xs">
              <Req ok={checks.length}>Au moins 8 caractères</Req>
              <Req ok={checks.upper}>Au moins une majuscule</Req>
              <Req ok={checks.digit}>Au moins un chiffre</Req>
              <Req ok={checks.match}>Les deux mots de passe correspondent</Req>
            </ul>

            {error && (
              <div className="rounded-lg bg-rust-pale px-3 py-2 text-sm text-rust">{error}</div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={!allValid}
              loading={loading}
            >
              Confirmer et accéder
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Req({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-center gap-2", ok ? "text-jade" : "text-slate")}>
      {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
      {children}
    </li>
  );
}
