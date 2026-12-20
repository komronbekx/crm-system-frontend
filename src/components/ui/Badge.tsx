import type { ReactNode } from "react";

type BadgeVariant = "default" | "info" | "success" | "warning" | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-slate-100/90 text-slate-700 ring-slate-200/80",
  info: "bg-blue-50/90 text-blue-700 ring-blue-200/70",
  success: "bg-emerald-50/90 text-emerald-700 ring-emerald-200/70",
  warning: "bg-amber-50/90 text-amber-700 ring-amber-200/70",
  danger: "bg-rose-50/90 text-rose-700 ring-rose-200/70",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-slate-400",
  info: "bg-blue-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${BADGE_CLASSES[variant]} ${className}`}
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
