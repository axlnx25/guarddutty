import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  error?: string;
  helper?: string;
  label?: string;
  mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leftIcon, rightIcon, error, helper, label, mono, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "h-11 w-full rounded-lg border bg-white text-sm text-ink placeholder:text-slate/60 transition-colors focus:outline-none focus:ring-2 focus:ring-navy-light/40 disabled:bg-slate-pale disabled:text-slate",
            leftIcon ? "pl-10" : "pl-3.5",
            rightIcon ? "pr-10" : "pr-3.5",
            error ? "border-rust focus:border-rust focus:ring-rust/30" : "border-fog focus:border-navy-light",
            mono && "font-mono tracking-wide",
            className,
          )}
          {...rest}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate">{rightIcon}</span>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-rust">{error}</p>}
      {!error && helper && <p className="mt-1.5 text-xs text-slate">{helper}</p>}
    </div>
  );
});
