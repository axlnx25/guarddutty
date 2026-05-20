import { Link, type LinkProps } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "jade" | "superadmin";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-navy-base text-white hover:bg-navy-mid active:bg-navy-deep",
  secondary: "bg-navy-pale text-navy-base hover:bg-navy-pale/70",
  ghost: "bg-transparent text-navy-base hover:bg-navy-pale",
  danger: "bg-rust text-white hover:bg-rust/90",
  jade: "bg-jade text-white hover:bg-jade-light",
  superadmin: "bg-superadmin text-white hover:bg-superadmin-deep",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

interface LinkButtonProps extends LinkProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

/** Lien stylé en bouton — évite <button> dans <a> qui casse la navigation. */
export function LinkButton({
  variant = "primary",
  size = "md",
  icon,
  fullWidth,
  className,
  children,
  ...linkProps
}: LinkButtonProps) {
  return (
    <Link
      {...linkProps}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium font-display transition-colors focus:outline-none focus:ring-2 focus:ring-navy-light focus:ring-offset-2",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className,
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
