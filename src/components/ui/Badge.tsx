import type { ReactNode } from "react";

type BadgeVariant = "default" | "info" | "success" | "warning" | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default:
    "bg-slate-900/[0.05] text-slate-700 ring-slate-900/[0.06] dark:bg-white/10 dark:text-slate-200 dark:ring-white/10",
  info: "badge-theme",
  success:
    "bg-emerald-500/[0.13] text-emerald-700 ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25",
  warning:
    "bg-amber-500/[0.14] text-amber-800 ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/25",
  danger:
    "bg-rose-500/[0.12] text-rose-700 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-slate-400 dark:bg-slate-400",
  info: "dot-theme",
  success: "bg-emerald-500 dark:bg-emerald-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  danger: "bg-rose-500 dark:bg-rose-400",
};

export function Badge({
  children,
  variant = "default",
  dot = false,
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ring-1 ring-inset tabular-nums ${BADGE_CLASSES[variant]} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[variant]}`}
        />
      )}
      {children}
    </span>
  );
}
