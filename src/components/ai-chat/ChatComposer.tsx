import {
  ArrowUp,
  BarChart3,
  CalendarCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { FormEvent, KeyboardEvent, RefObject } from "react";

import type { CopySchema } from "./types";

interface ChatComposerProps {
  c: CopySchema;
  input: string;
  selectedTag: string | null;
  loading: boolean;
  usagePercent: number;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onInputChange: (val: string) => void;
  onSelectTag: (tag: string | null) => void;
  onSubmit: (e: FormEvent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
}

export function ChatComposer({
  c,
  input,
  selectedTag,
  loading,
  usagePercent,
  textareaRef,
  onInputChange,
  onSelectTag,
  onSubmit,
  onKeyDown,
}: ChatComposerProps) {
  const ringRadius = 6;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (usagePercent / 100) * ringCircumference;

  const chipItems = [
    { label: c.chipStudents, icon: Users },
    { label: c.chipFinance, icon: Wallet },
    { label: c.chipLeads, icon: BarChart3 },
    { label: c.chipAttendance, icon: CalendarCheck },
  ];

  return (
    <div className="relative z-10 mx-auto mt-auto w-full max-w-3xl">
      <form
        onSubmit={onSubmit}
        className="rounded-[24px] border border-white/90 bg-white/85 p-3 shadow-[0_16px_42px_-18px_rgba(15,23,42,0.25)] backdrop-blur-2xl dark:border-white/[0.11] dark:bg-slate-900/82"
      >
        {selectedTag && (
          <div className="mb-1.5 flex items-center gap-1.5 px-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.045] px-2.5 py-1 text-[11.5px] font-medium text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-slate-200">
              <Sparkles className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
              {selectedTag}
              <button
                type="button"
                onClick={() => onSelectTag(null)}
                className="ml-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          </div>
        )}

        <textarea
          ref={textareaRef}
          rows={2}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={c.placeholder}
          disabled={loading}
          className="w-full resize-none px-1.5 py-1 text-[14px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
          style={{
            backgroundColor: "transparent",
            border: "none",
            boxShadow: "none",
            backdropFilter: "none",
            WebkitBackdropFilter: "none",
          }}
        />

        <div className="mt-1.5 flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {chipItems.map(({ label, icon: Icon }) => {
              const active = selectedTag === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onSelectTag(active ? null : label)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all ${
                    active
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "bg-slate-900/[0.045] text-slate-600 hover:bg-slate-900/[0.09] dark:bg-white/[0.07] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:inline-flex dark:text-slate-400">
              <svg className="h-4 w-4 -rotate-90" viewBox="0 0 16 16">
                <circle
                  cx="8"
                  cy="8"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="2"
                />
                <circle
                  cx="8"
                  cy="8"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="tabular-nums">
                {usagePercent}% {c.contextLabel}
              </span>
            </span>

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_8px_18px_-6px_rgba(15,23,42,0.55)] transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      <p className="mt-2 text-center text-[10.5px] text-slate-500/80 dark:text-slate-400/80">
        <kbd className="rounded bg-white/60 px-1 py-0.5 font-mono text-[10px] dark:bg-white/10">
          ↵
        </kbd>{" "}
        {c.hintSend} ·{" "}
        <kbd className="rounded bg-white/60 px-1 py-0.5 font-mono text-[10px] dark:bg-white/10">
          ⇧↵
        </kbd>{" "}
        {c.hintNewline}
      </p>
    </div>
  );
}
