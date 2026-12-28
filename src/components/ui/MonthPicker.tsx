import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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

const POPOVER_WIDTH = 264;
const POPOVER_EST_HEIGHT = 270;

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
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  }>({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [parsedYear, parsedMonth] = value.split("-").map(Number);
  const now = new Date();
  const selectedYear = parsedYear || now.getFullYear();
  const selectedMonth = (parsedMonth || now.getMonth() + 1) - 1;

  const [viewYear, setViewYear] = useState(selectedYear);

  useEffect(() => {
    setViewYear(selectedYear);
  }, [selectedYear, open]);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp =
      spaceBelow < POPOVER_EST_HEIGHT && rect.top > POPOVER_EST_HEIGHT;

    const left = Math.max(
      8,
      Math.min(
        rect.right - POPOVER_WIDTH,
        window.innerWidth - POPOVER_WIDTH - 8,
      ),
    );

    if (openUp) {
      setCoords({ bottom: window.innerHeight - rect.top + 8, left });
    } else {
      setCoords({ top: rect.bottom + 8, left });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  const selectMonth = (year: number, monthIndex: number) => {
    const mm = String(monthIndex + 1).padStart(2, "0");
    onChange(`${year}-${mm}`);
    setOpen(false);
  };

  const displayLabel = `${MONTHS_FULL[lang][selectedMonth]} ${selectedYear}`;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-full border border-white/85 bg-white/75 px-4 text-sm font-semibold text-slate-900 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] outline-none backdrop-blur-md transition-all hover:bg-white focus:ring-4 focus:ring-neutral-950/10 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/[0.11]"
      >
        <span className="truncate">{displayLabel}</span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            style={{
              position: "fixed",
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              width: POPOVER_WIDTH,
            }}
            className="z-[9999] rounded-[24px] border border-white/90 bg-white/92 p-3.5 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.2)] backdrop-blur-2xl dark:border-white/14 dark:bg-slate-950/90"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setViewYear((y) => y - 1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-num text-sm font-bold text-slate-900 dark:text-white">
                {viewYear}
              </span>
              <button
                type="button"
                onClick={() => setViewYear((y) => y + 1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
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
                    className={`cursor-pointer rounded-full py-2 text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950"
                        : "text-slate-700 hover:bg-slate-900/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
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
              className="mt-3 w-full cursor-pointer rounded-full bg-slate-900/[0.06] py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-900/[0.11] dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
            >
              {THIS_MONTH_LABEL[lang]}
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
