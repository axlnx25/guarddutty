import { useEffect } from "react";
import { Users } from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface Promotion {
  id: string;
  code: string;
  name: string;
}

interface PromotionSelectorProps {
  promotions: Promotion[];
  activeId: string | null;
  onChange: (id: string | null) => void;
  /** Sélectionne la 1ʳᵉ promotion au chargement (groupes, planning, config). */
  autoSelectFirst?: boolean;
  /** Affiche le filtre « Toutes » (liste élèves). */
  showAll?: boolean;
  className?: string;
}

export function PromotionSelector({
  promotions,
  activeId,
  onChange,
  autoSelectFirst = false,
  showAll = true,
  className,
}: PromotionSelectorProps) {
  useEffect(() => {
    if (autoSelectFirst && promotions.length > 0 && activeId == null) {
      onChange(promotions[0].id);
    }
  }, [autoSelectFirst, promotions, activeId, onChange]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide mb-4",
        className,
      )}
    >
      {showAll && (
        <button
          onClick={() => onChange(null)}
          className={cn(
            "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
            !activeId
              ? "bg-navy-base text-white border-navy-base"
              : "bg-white text-slate border-fog hover:border-navy-light",
          )}
        >
          Toutes
        </button>
      )}

      {promotions.map((p) => (
        <button
          key={p.id}
          onClick={() => onChange(p.id)}
          className={cn(
            "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
            activeId === p.id
              ? "bg-gold-pale text-gold border-gold/30"
              : "bg-white text-slate border-fog hover:border-gold/40",
          )}
        >
          <Users className="h-3 w-3" />
          <span className="font-mono">{p.code}</span>
        </button>
      ))}
    </div>
  );
}
