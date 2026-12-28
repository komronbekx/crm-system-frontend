import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-neutral-950 text-white shadow-[0_6px_18px_-6px_rgba(13,15,20,0.5)] hover:bg-neutral-800 focus-visible:ring-neutral-950/20 dark:bg-white dark:text-neutral-950 dark:shadow-[0_6px_18px_-6px_rgba(255,255,255,0.28)] dark:hover:bg-slate-100",
  secondary:
    "border border-white/85 bg-white/75 text-slate-800 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] backdrop-blur-md hover:bg-white hover:text-slate-950 focus-visible:ring-slate-400/25 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/[0.12]",
  ghost:
    "text-slate-600 hover:bg-white/70 hover:text-slate-950 focus-visible:ring-slate-400/20 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
  danger:
    "bg-rose-600 text-white shadow-[0_6px_16px_-6px_rgba(225,29,72,0.45)] hover:bg-rose-700 focus-visible:ring-rose-500/35",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "h-8 px-3.5 text-xs",
  md: "h-10 px-4.5 text-[13.5px]",
  lg: "h-11 px-6 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
