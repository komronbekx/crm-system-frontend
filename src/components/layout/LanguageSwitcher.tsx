import { useLanguage, type Lang } from "@/context/LanguageContext";

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-0.5 shadow-xs"
    >
      {LANG_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-pressed={active}
            className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold tracking-wide transition-all duration-150 ${
              active
                ? "bg-theme-gradient text-white shadow-theme"
                : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
