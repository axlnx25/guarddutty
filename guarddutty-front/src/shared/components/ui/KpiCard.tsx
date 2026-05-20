import { cn } from "@/shared/lib/cn";
import type { LucideIcon } from "lucide-react";

type Accent = "jade" | "navy" | "gold" | "rust";

const accentMap: Record<Accent, { bg: string; text: string; iconBg: string }> = {
  jade: { bg: "bg-white", text: "text-jade", iconBg: "bg-jade-pale text-jade" },
  navy: { bg: "bg-white", text: "text-navy-base", iconBg: "bg-navy-pale text-navy-base" },
  gold: { bg: "bg-white", text: "text-gold", iconBg: "bg-gold-pale text-gold" },
  rust: { bg: "bg-white", text: "text-rust", iconBg: "bg-rust-pale text-rust" },
};

interface KpiCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accent?: Accent;
  icon?: LucideIcon;
  className?: string;
}

export function KpiCard({ label, value, sub, accent = "navy", icon: Icon, className }: KpiCardProps) {
  const { bg, text, iconBg } = accentMap[accent];
  return (
    <div className={cn("rounded-2xl border border-fog p-4 shadow-[0_1px_3px_rgba(26,40,80,0.08)]", bg, className)}>
      {Icon && (
        <div className={cn("mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg", iconBg)}>
          <Icon className="h-4 w-4" />
        </div>
      )}
      <div className={cn("text-2xl font-semibold tabular-nums", text)}>{value}</div>
      <div className="mt-0.5 text-xs text-slate">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-slate">{sub}</div>}
    </div>
  );
}

export function KpiGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3", className)}>
      {children}
    </div>
  );
}
