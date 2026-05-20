import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, backLabel, onBack, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4 md:mb-5">
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-slate mb-1.5 hover:text-navy-base transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel ?? "Retour"}
          </button>
        )}
        <h1 className="text-xl font-semibold text-navy-deep tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs text-slate mt-0.5">{subtitle}</p>}
      </div>
      {action && (
        <div className="flex items-center gap-2 flex-shrink-0 ml-3">{action}</div>
      )}
    </div>
  );
}
