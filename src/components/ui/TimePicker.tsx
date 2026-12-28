import { Clock } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const LABELS: Record<Lang, { hour: string; minute: string; done: string }> = {
  uz: { hour: "Soat", minute: "Daqiqa", done: "Tayyor" },
  ru: { hour: "Час", minute: "Минуты", done: "Готово" },
  en: { hour: "Hour", minute: "Min", done: "Done" },
};

const POPOVER_WIDTH = 184;
const POPOVER_EST_HEIGHT = 280;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseTime(value: string): { h: string; m: string } {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) return { h: "14", m: "00" };
  return { h: match[1], m: match[2] };
}

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  minuteStep?: number;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
}

export function TimePicker({
  value,
  onChange,
  minuteStep = 5,
  placeholder = "00:00",
  align = "left",
  className = "",
}: TimePickerProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  }>({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const { h: selectedH, m: selectedM } = useMemo(
    () => parseTime(value),
    [value],
  );

  const hours = useMemo(
    () => Array.from({ length: 24 }, (_, i) => pad2(i)),
    [],
  );

  const minutes = useMemo(() => {
    const list: string[] = [];
    for (let i = 0; i < 60; i += minuteStep) {
      list.push(pad2(i));
    }
    if (value && !list.includes(selectedM)) {
      list.push(selectedM);
      list.sort();
    }
    return list;
  }, [minuteStep, selectedM, value]);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp =
      spaceBelow < POPOVER_EST_HEIGHT && rect.top > POPOVER_EST_HEIGHT;

    let left = align === "right" ? rect.right - POPOVER_WIDTH : rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - POPOVER_WIDTH - 8));

    if (openUp) {
      setCoords({ bottom: window.innerHeight - rect.top + 8, left });
    } else {
      setCoords({ top: rect.bottom + 8, left });
    }
  }, [align]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="font-num inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-white/85 bg-white/75 px-4 text-sm font-semibold text-slate-800 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] outline-none backdrop-blur-md transition-all hover:bg-white focus:ring-4 focus:ring-neutral-950/10 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/[0.11]"
      >
        <span
          className={
            value ? "text-slate-900 dark:text-white" : "text-slate-400"
          }
        >
          {value ? `${selectedH}:${selectedM}` : placeholder}
        </span>
        <Clock className="h-4 w-4 shrink-0 text-slate-400" />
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
            className="z-[9999] rounded-[24px] border border-white/90 bg-white/92 p-3 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.2)] backdrop-blur-2xl dark:border-white/14 dark:bg-slate-950/90"
          >
            <div className="mb-2 grid grid-cols-2 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <span>{LABELS[lang].hour}</span>
              <span>{LABELS[lang].minute}</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div className="max-h-48 space-y-0.5 overflow-y-auto pr-0.5">
                {hours.map((h) => {
                  const active = h === selectedH;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => onChange(`${h}:${selectedM}`)}
                      className={`font-num flex h-8 w-full cursor-pointer items-center justify-center rounded-full text-xs transition-all ${
                        active
                          ? "bg-neutral-950 font-bold text-white shadow-sm dark:bg-white dark:text-neutral-950"
                          : "font-medium text-slate-700 hover:bg-slate-900/[0.06] hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      {h}
                    </button>
                  );
                })}
              </div>

              <div className="max-h-48 space-y-0.5 overflow-y-auto pr-0.5">
                {minutes.map((m) => {
                  const active = m === selectedM;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        onChange(`${selectedH}:${m}`);
                        setOpen(false);
                      }}
                      className={`font-num flex h-8 w-full cursor-pointer items-center justify-center rounded-full text-xs transition-all ${
                        active
                          ? "bg-neutral-950 font-bold text-white shadow-sm dark:bg-white dark:text-neutral-950"
                          : "font-medium text-slate-700 hover:bg-slate-900/[0.06] hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2.5 border-t border-slate-200/60 pt-2 dark:border-white/10">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full cursor-pointer rounded-full bg-slate-900/[0.06] py-1.5 text-center text-[11px] font-bold text-slate-800 transition-colors hover:bg-slate-900/[0.11] dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                {LABELS[lang].done}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
