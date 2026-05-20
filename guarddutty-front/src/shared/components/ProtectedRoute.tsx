import { type ReactNode, useEffect, useState } from "react";
import { Navigate, useRouterState } from "@tanstack/react-router";
import { useAuthStore } from "@/shared/store/authStore";
import type { Role } from "@/shared/constants";

interface Props {
  roles?: Role[];
  children: ReactNode;
}

export function ProtectedRoute({ roles, children }: Props) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const { isAuthenticated, user, passwordMustChange } = useAuthStore();
  const path = useRouterState({ select: (r) => r.location.pathname });

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-mist">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy-base border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" />;
  }

  if (passwordMustChange && path !== "/change-password") {
    return <Navigate to="/change-password" />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}
