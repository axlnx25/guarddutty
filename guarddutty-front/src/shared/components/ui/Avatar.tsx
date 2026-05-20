import { cn } from "@/shared/lib/cn";
import type { Role } from "@/shared/constants";

interface AvatarProps {
  nom: string;
  prenom: string;
  role?: Role;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const roleStyles: Record<string, string> = {
  ELEVE: "bg-navy-pale text-navy-base",
  ADMIN: "bg-superadmin-pale text-superadmin",
  SUPER_ADMIN: "bg-superadmin text-white",
};

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

export function Avatar({ nom, prenom, role = "ELEVE", size = "md", className }: AvatarProps) {
  const initials = `${prenom?.[0] ?? ""}${nom?.[0] ?? ""}`.toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold font-display",
        roleStyles[role] ?? roleStyles.ELEVE,
        sizes[size],
        className,
      )}
      aria-label={`${prenom} ${nom}`}
    >
      {initials || "??"}
    </span>
  );
}
