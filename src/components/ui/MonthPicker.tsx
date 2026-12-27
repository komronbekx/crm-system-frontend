import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const MONTHS_SHORT: Record<Lang, string[]> = {
  uz: [
    "Yan",
    "Fev",
    "Mar",
    "Apr",
    "May",
    "Iyn",
    "Iyl",
    "Avg",
    "Sen",
    "Okt",
    "Noy",
    "Dek",
  ],
  ru: [
    "Янв",
    "Фев",
    "Мар",
    "Апр",
    "Май",
    "Июн",
    "Июл",
    "Авг",
    "Сен",
    "Окт",
    "Ноя",
    "Дек",
  ],
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
};

const MONTHS_FULL: Record<Lang, string[]> = {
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

const THIS_MONTH_LABEL: Record<Lang, string> = {
  uz: "Shu oy",
  ru: "Этот месяц",
  en: "This month",
};

interface MonthPickerProps {
  value: string; // "YYYY-MM"
  onChange: (value: string) => void;
  className?: string;
}

export function MonthPicker({
  value,
  onChange,
  className = "",
}: MonthPickerProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [parsedYear, parsedMonth] = value.split("-").map(Number);
  const now = new Date();
  const selectedYear = parsedYear || now.getFullYear();
  const selectedMonth = (parsedMonth || now.getMonth() + 1) - 1;

  const [viewYear, setViewYear] = useState(selectedYear);

  useEffect(() => {
    setViewYear(selectedYear);
  }, [selectedYear, open]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const selectMonth = (year: number, monthIndex: number) => {
    const mm = String(monthIndex + 1).padStart(2, "0");
    onChange(`${year}-${mm}`);
    setOpen(false);
  };

  const displayLabel = `${MONTHS_FULL[lang][selectedMonth]} ${selectedYear}`;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-semibold text-slate-800 shadow-xs outline-none transition-all hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
      >
        <span className="truncate">{displayLabel}</span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xl sm:left-auto sm:right-0">
          <div className="mb-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold tabular-nums text-slate-900">
              {viewYear}
            </span>
            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS_SHORT[lang].map((label, idx) => {
              const isSelected =
                viewYear === selectedYear && idx === selectedMonth;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => selectMonth(viewYear, idx)}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? "bg-theme-gradient text-white shadow-theme"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => selectMonth(now.getFullYear(), now.getMonth())}
            className="mt-2.5 w-full cursor-pointer rounded-xl bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
          >
            {THIS_MONTH_LABEL[lang]}
          </button>
        </div>
      )}
    </div>
  );
}
