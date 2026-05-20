import { AlertTriangle } from "lucide-react";
import { Badge } from "./Badge";

interface ImpactWarningBannerProps {
  pastCount: number;
  currentCount: number;
  futureCount: number;
}

export function ImpactWarningBanner({
  pastCount,
  currentCount,
  futureCount,
}: ImpactWarningBannerProps) {
  return (
    <div className="border-l-4 border-gold bg-gold-pale rounded-r-xl p-3.5 mb-4">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-[#633806] mb-2">
            Modifier les membres impacte les permanences futures
          </p>
          <div className="space-y-1">
            {[
              { label: `${pastCount} créneaux passés`, tag: "Inchangés", variant: "ACTIF" as const },
              { label: `${currentCount} en cours`, tag: "Inchangé", variant: "ACTIF" as const },
              { label: `${futureCount} créneaux planifiés`, tag: "Recalcul N/S", variant: "TERMINEE" as const },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between text-xs text-[#633806]">
                <span>{row.label}</span>
                <Badge variant={row.variant}>{row.tag}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
