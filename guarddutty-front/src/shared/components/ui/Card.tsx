import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

type CardVariant =
  | "default"
  | "highlighted"
  | "danger"
  | "warning"
  | "info"
  | "success"
  | "muted";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const variants: Record<CardVariant, string> = {
  default:     "border-fog bg-white",
  highlighted: "border-navy-light bg-white",
  danger:      "border-rust/20 bg-rust-pale",
  warning:     "border-gold/25 bg-gold-pale",
  info:        "border-navy-light/30 bg-navy-pale",
  success:     "border-jade/30 bg-jade-pale",
  muted:       "border-fog bg-slate-pale",
};

export function Card({ variant = "default", className, ...rest }: CardProps) {
  return (
    <div
      className={cn("rounded-2xl border shadow-[0_1px_3px_rgba(26,40,80,0.08)]", variants[variant], className)}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center justify-between p-4 pb-0 md:p-5 md:pb-0", className)} {...props} />;
}

export function CardTitle({
  className,
  icon,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { icon?: React.ReactNode }) {
  return (
    <h3 className={cn("flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate", className)} {...props}>
      {icon && <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>}
      {children}
    </h3>
  );
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4 md:p-5", className)} {...props} />;
}
