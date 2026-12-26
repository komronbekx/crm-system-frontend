import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const MONTHS: Record<Lang, string[]> = {
  uz: [
    "Yanvar",
    "Fevral",
    "Mart",
    "Aprel",
    "May",
    "Iyun",
    "Iyul",
    "Avgust",
    "Sentabr",
    "Oktabr",
    "Noyabr",
    "Dekabr",
  ],
  ru: [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

const WEEKDAYS: Record<Lang, string[]> = {
  uz: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
};

const ACTIONS: Record<Lang, { clear: string; today: string }> = {
  uz: { clear: "Tozalash", today: "Bugun" },
  ru: { clear: "Очистить", today: "Сегодня" },
  en: { clear: "Clear", today: "Today" },
};

function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIso(value: string): Date | null {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

function formatDisplay(value: string): string {
  const parsed = parseIso(value);
  if (!parsed) return "";
  const d = String(parsed.getDate()).padStart(2, "0");
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${d}.${m}.${parsed.getFullYear()}`;
}

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "kk.oo.yyyy",
  align = "left",
  className = "",
}: DatePickerProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => new Date(), []);
  const selected = useMemo(() => parseIso(value), [value]);
  const [viewDate, setViewDate] = useState<Date>(selected ?? today);

  useEffect(() => {
    if (selected) setViewDate(selected);
  }, [selected]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const todayIso = toIso(today);

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday first
    const cells: { date: Date; inMonth: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(year, month, 1 - startOffset + i);
      cells.push({ date: d, inMonth: d.getMonth() === month });
    }
    return cells;
  }, [year, month]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="font-num inline-flex h-9 w-full min-w-[126px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 text-xs font-medium text-slate-700 outline-none transition-colors hover:border-slate-300 focus:border-blue-500 sm:h-8"
      >
        <span className={value ? "text-slate-900" : "text-slate-400"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          className={`absolute top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              {MONTHS[lang][month]} {year}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-0.5 text-center">
            {WEEKDAYS[lang].map((wd) => (
              <span
                key={wd}
                className="py-1 text-[10px] font-semibold text-slate-400"
              >
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {days.map(({ date, inMonth }) => {
              const iso = toIso(date);
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`font-num flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-xs transition-all ${
                    isSelected
                      ? "bg-theme-gradient font-bold text-white shadow-theme"
                      : isToday
                        ? "bg-theme-soft text-theme font-bold"
                        : inMonth
                          ? "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                          : "text-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="cursor-pointer text-[11px] font-semibold text-slate-500 transition-colors hover:text-slate-900"
            >
              {ACTIONS[lang].clear}
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
              className="text-theme cursor-pointer text-[11px] font-bold transition-opacity hover:opacity-80"
            >
              {ACTIONS[lang].today}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
