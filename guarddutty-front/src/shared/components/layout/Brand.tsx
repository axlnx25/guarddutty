import { cn } from "@/shared/lib/cn";

interface BrandProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Brand({ size = "md", showText = true, className }: BrandProps) {
  const wrapSize = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-14 w-14" : "h-10 w-10";
  const imgSize  = size === "sm" ? "h-6 w-6"  : size === "lg" ? "h-12 w-12" : "h-8 w-8";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Circular icon container — white bg clips the source image cleanly */}
      <div
        className={cn(
          "flex flex-shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow ring-2 ring-white/20",
          wrapSize,
        )}
      >
        <img
          src="/logo-douanes.png"
          alt="École Nationale des Douanes"
          className={cn("object-contain rounded-full", imgSize)}
        />
      </div>
      {showText && (
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">Gestion Permanence</div>
          <div className="text-[10px] uppercase tracking-widest text-white/60">Douanes Burkina Faso</div>
        </div>
      )}
    </div>
  );
}
