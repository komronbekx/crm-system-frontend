import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useLanguage, type Lang } from "@/context/LanguageContext";

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  align?: "left" | "right";
}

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

const LABELS: Record<
  Lang,
  { today: string; clear: string; placeholder: string }
> = {
  uz: { today: "Bugun", clear: "Tozalash", placeholder: "Sanani tanlang" },
  ru: { today: "Сегодня", clear: "Очистить", placeholder: "Выберите дату" },
  en: { today: "Today", clear: "Clear", placeholder: "Select date" },
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseIsoDate(
  value: string,
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function DatePicker({
  value,
  onChange,
  placeholder,
  className = "",
  disabled = false,
  align = "left",
}: DatePickerProps) {
  const { lang } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      iso: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    };
  }, []);

  const parsed = useMemo(() => parseIsoDate(value), [value]);

  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? today.year);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.month);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      setViewYear(parsed?.year ?? today.year);
      setViewMonth(parsed?.month ?? today.month);
      if (rootRef.current) {
        const rect = rootRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        setOpenUp(spaceBelow < 340 && rect.top > 340);
      }
    }
    setOpen((prev) => !prev);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const startOffset = (firstDay + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      year: number;
      month: number;
      day: number;
      current: boolean;
      iso: string;
    }> = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const month = viewMonth === 0 ? 11 : viewMonth - 1;
      const year = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        year,
        month,
        day,
        current: false,
        iso: toIsoDate(year, month, day),
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        year: viewYear,
        month: viewMonth,
        day,
        current: true,
        iso: toIsoDate(viewYear, viewMonth, day),
      });
    }

    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      const month = viewMonth === 11 ? 0 : viewMonth + 1;
      const year = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({
        year,
        month,
        day,
        current: false,
        iso: toIsoDate(year, month, day),
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const displayLabel = parsed
    ? `${pad2(parsed.day)}.${pad2(parsed.month + 1)}.${parsed.year}`
    : (placeholder ?? LABELS[lang].placeholder);

  const handleSelect = (iso: string) => {
    onChange(iso);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={toggleOpen}
        className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/40 px-3.5 text-sm font-medium text-slate-900 outline-none transition-all hover:border-slate-300 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          className={parsed ? "tabular-nums text-slate-900" : "text-slate-400"}
        >
          {displayLabel}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          className={`absolute z-50 w-[290px] rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xl ${
            openUp ? "bottom-full mb-2" : "top-full mt-2"
          } ${align === "right" ? "right-0" : "left-0"}`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-slate-900">
              {MONTHS[lang][viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAYS[lang].map((d) => (
              <span
                key={d}
                className="py-1 text-[11px] font-bold uppercase text-slate-400"
              >
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {calendarDays.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === today.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => handleSelect(cell.iso)}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[13px] font-semibold tabular-nums transition-all ${
                    isSelected
                      ? "bg-theme-gradient text-white shadow-theme"
                      : isToday
                        ? "border border-blue-500/40 bg-blue-50 text-blue-600"
                        : cell.current
                          ? "text-slate-800 hover:bg-slate-100"
                          : "text-slate-300 hover:bg-slate-50 hover:text-slate-500"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => handleSelect("")}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              {LABELS[lang].clear}
            </button>
            <button
              type="button"
              onClick={() => handleSelect(today.iso)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
            >
              {LABELS[lang].today}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
