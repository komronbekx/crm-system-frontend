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
      className={`glass-card rounded-[26px] transition-all duration-200 hover:shadow-[0_16px_40px_-14px_rgba(15,23,42,0.13)] dark:hover:border-white/[0.16] dark:hover:shadow-[0_20px_50px_-14px_rgba(0,0,0,0.62)] ${className}`}
    >
      {children}
    </div>
  );
}
