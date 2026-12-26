import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "uz", label: "UZ" },
  { value: "ru", label: "RU" },
  { value: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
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
  }, []);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3.5 text-xs font-extrabold tracking-wide text-slate-900 shadow-xs backdrop-blur-md transition-colors hover:bg-slate-50"
      >
        <span>{lang.toUpperCase()}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full z-50 mt-2 w-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl"
        >
          {OPTIONS.map((opt) => {
            const active = lang === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLang(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-xs font-extrabold tracking-wide transition-all ${
                  active
                    ? "bg-theme-gradient text-white shadow-theme"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
