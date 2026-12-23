import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_20px_-6px_rgba(15,23,42,0.06)] transition-all duration-200 hover:border-slate-300/80 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05),0_12px_28px_-8px_rgba(15,23,42,0.09)] ${className}`}
    >
      {children}
    </div>
  );
}
