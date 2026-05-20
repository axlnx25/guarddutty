import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

export const Route = createFileRoute("/account-suspended")({
  component: AccountSuspendedPage,
});

function AccountSuspendedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-mist px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-rust-pale">
          <Lock className="h-9 w-9 text-rust" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-deep">Compte suspendu</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate">
          Votre compte a été suspendu. Contactez l'administration des Douanes pour plus
          d'informations.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-navy-base px-6 text-sm font-medium text-white transition-colors hover:bg-navy-mid"
        >
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
