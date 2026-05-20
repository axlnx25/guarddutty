import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/shared/store/authStore";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const { isAuthenticated, user, passwordMustChange } = useAuthStore();

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-mist">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy-base border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (passwordMustChange) return <Navigate to="/change-password" />;
  if (user.role === "ELEVE") return <Navigate to="/student/dashboard" />;
  return <Navigate to="/login" />;
}
