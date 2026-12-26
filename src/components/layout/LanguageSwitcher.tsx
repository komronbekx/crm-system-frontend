import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useLanguage, type Lang } from "@/context/LanguageContext";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "uz", label: "O'zbekcha" },
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
];

export function FlagIcon({ lang }: { lang: Lang }) {
  if (lang === "uz") {
    return (
      <svg
        viewBox="0 0 24 16"
        className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10"
        aria-hidden="true"
      >
        <rect width="24" height="5.2" fill="#1EB53A" y="10.8" />
        <rect width="24" height="5.2" fill="#FFFFFF" y="5.4" />
        <rect width="24" height="5.2" fill="#0099B5" y="0" />
        <rect width="24" height="0.5" fill="#CE1126" y="5.1" />
        <rect width="24" height="0.5" fill="#CE1126" y="10.4" />
        <circle cx="4" cy="2.6" r="1.5" fill="#FFFFFF" />
        <circle cx="4.6" cy="2.6" r="1.25" fill="#0099B5" />
      </svg>
    );
  }

  if (lang === "ru") {
    return (
      <svg
        viewBox="0 0 24 16"
        className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10"
        aria-hidden="true"
      >
        <rect width="24" height="5.33" fill="#FFFFFF" y="0" />
        <rect width="24" height="5.34" fill="#0039A6" y="5.33" />
        <rect width="24" height="5.33" fill="#D52B1E" y="10.67" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 16"
      className="h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10"
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.8" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.8" />
    </svg>
  );
}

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
        aria-label="Language"
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-2.5 text-xs font-semibold uppercase text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50"
      >
        <FlagIcon lang={lang} />
        <span>{lang}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full z-50 mt-2 w-36 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-xl shadow-slate-900/10"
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
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-theme-gradient shadow-theme text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2">
                  <FlagIcon lang={opt.value} />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
