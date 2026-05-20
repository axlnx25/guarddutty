import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export type BadgeVariant =
  | "PLANIFIEE"
  | "EN_COURS"
  | "TERMINEE"
  | "ANNULEE"
  | "ACTIF"
  | "SUSPENDU"
  | "NORD"
  | "SUD"
  | "ADMIN"
  | "SUPER_ADMIN"
  | "PROMOTION"
  | "neutral";

const styles: Record<BadgeVariant, string> = {
  PLANIFIEE: "bg-navy-pale text-navy-base",
  EN_COURS: "bg-jade-pale text-jade",
  TERMINEE: "bg-gold-pale text-gold",
  ANNULEE: "bg-rust-pale text-rust",
  ACTIF: "bg-jade-pale text-jade",
  SUSPENDU: "bg-rust-pale text-rust",
  NORD: "bg-navy-pale text-navy-base",
  SUD: "bg-jade-pale text-jade",
  ADMIN: "bg-navy-pale text-navy-base",
  SUPER_ADMIN: "bg-superadmin-pale text-superadmin",
  PROMOTION: "bg-gold-pale text-gold",
  neutral: "bg-slate-pale text-slate",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ variant = "neutral", children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "EN_COURS" ? "bg-jade animate-pulse" : "bg-current",
          )}
        />
      )}
      {children}
    </span>
  );
}
