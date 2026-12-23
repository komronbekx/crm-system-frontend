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
          className="block text-[13px] font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`h-10 w-full rounded-xl border bg-slate-50/40 px-3.5 text-sm text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-150 placeholder:text-slate-400 hover:bg-white focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-100/80 disabled:text-slate-500 ${
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/12"
            : "border-slate-200/90 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/12"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
