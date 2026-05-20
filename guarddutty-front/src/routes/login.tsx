import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { IdCard, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Brand } from "@/shared/components/layout/Brand";
import { useAuthStore } from "@/shared/store/authStore";
import { authApi } from "@/features/auth/api/auth.api";
import { ApiException } from "@/shared/lib/apiClient";
import { ROUTES } from "@/shared/constants";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const login    = useAuthStore((s) => s.login);

  const [matricule, setMatricule] = useState("");
  const [password,  setPassword]  = useState("");
  const [showPwd,   setShowPwd]   = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await authApi.login({ matricule: matricule.trim(), password });
      login(res.accessToken, res.user, res.passwordMustChange);

      if (res.passwordMustChange) {
        navigate({ to: ROUTES.changePassword });
        return;
      }

      // Redirection selon le rôle
      const dest =
        res.user.role === "SUPER_ADMIN" ? ROUTES.superDashboard
        : res.user.role === "ADMIN"     ? ROUTES.adminDashboard
        :                                  ROUTES.studentDashboard;
      navigate({ to: dest });

    } catch (err) {
      if (err instanceof ApiException) {
        if (err.code === "ACCOUNT_DISABLED") {
          navigate({ to: ROUTES.accountSuspended });
          return;
        }
        setError("Matricule ou mot de passe incorrect.");
      } else {
        setError("Impossible de se connecter. Vérifiez votre connexion.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-navy-deep md:grid md:grid-cols-5">
      {/* Branding panel — desktop uniquement */}
      <div className="relative hidden md:col-span-2 md:flex md:flex-col md:justify-between bg-navy-deep p-10 text-white">
        <Brand size="md" />
        <div>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Gestion Permanence
          </h2>
          <p className="mt-3 text-sm text-white/70">
            Plateforme officielle de l'École Nationale des Douanes du Burkina Faso pour la gestion des rotations de garde.
          </p>
        </div>
        <div className="text-xs text-white/40">© Douanes Burkina Faso</div>
      </div>

      {/* Mobile hero */}
      <div className="flex h-44 items-center justify-center bg-navy-deep md:hidden">
        <Brand size="lg" />
      </div>

      {/* Formulaire */}
      <div className="relative flex flex-1 items-start justify-center bg-navy-mist md:col-span-3 md:items-center">
        <div className="-mt-6 w-full max-w-md rounded-3xl bg-white p-7 shadow-xl md:mt-0 md:rounded-2xl md:shadow-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-navy-deep">Connexion</h1>
            <p className="mt-1 text-sm text-slate">
              Identifiez-vous avec votre matricule pour accéder au planning.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-rust-pale px-3.5 py-3 text-sm text-rust">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Matricule"
              name="matricule"
              placeholder="2024-001"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value)}
              leftIcon={<IdCard className="h-4 w-4" />}
              autoComplete="username"
              required
              disabled={loading}
              mono
              error={error ? " " : undefined}
            />
            <Input
              label="Mot de passe"
              name="password"
              type={showPwd ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="text-slate hover:text-navy-base"
                  aria-label={showPwd ? "Masquer" : "Afficher"}
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              autoComplete="current-password"
              required
              disabled={loading}
              error={error ? " " : undefined}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Se connecter
            </Button>

            <p className="text-center text-xs text-slate">
              Mot de passe oublié ? Contacter l'administration.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
