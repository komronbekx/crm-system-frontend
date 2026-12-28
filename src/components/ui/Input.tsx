import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block px-0.5 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`h-10 w-full rounded-2xl border bg-white/70 px-3.5 text-sm text-slate-900 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] outline-none backdrop-blur-md transition-all duration-150 placeholder:text-slate-400 hover:bg-white/90 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-white/[0.06] dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.1] ${
          error
            ? "border-rose-400/80 focus:border-rose-500 focus:ring-rose-500/15"
            : "border-white/85 focus:border-neutral-900/25 focus:ring-neutral-950/10 dark:border-white/12 dark:focus:border-white/25 dark:focus:ring-white/10"
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="px-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
