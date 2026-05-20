import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "jade" | "superadmin";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary: "bg-navy-base text-white hover:bg-navy-mid active:bg-navy-deep disabled:bg-slate/40",
  secondary: "bg-navy-pale text-navy-base hover:bg-navy-pale/70 disabled:opacity-50",
  ghost: "bg-transparent text-navy-base hover:bg-navy-pale disabled:opacity-50",
  danger: "bg-rust text-white hover:bg-rust/90 disabled:opacity-50",
  jade: "bg-jade text-white hover:bg-jade-light disabled:opacity-50",
  superadmin: "bg-superadmin text-white hover:bg-superadmin-deep disabled:opacity-50",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, loading, fullWidth, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium font-display transition-colors focus:outline-none focus:ring-2 focus:ring-navy-light focus:ring-offset-2 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});
