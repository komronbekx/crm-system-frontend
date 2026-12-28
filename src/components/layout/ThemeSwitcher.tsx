import { Moon, Palette, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ThemeId = "ocean" | "emerald" | "violet" | "sunset" | "sky";
type ColorMode = "light" | "dark";

interface ThemeOption {
  id: ThemeId;
  label: string;
  swatch: string;
}

const THEME_KEY = "educrm_theme";
const MODE_KEY = "educrm_mode";

const THEMES: ThemeOption[] = [
  { id: "ocean", label: "Ko'k", swatch: "from-blue-600 to-indigo-600" },
  { id: "emerald", label: "Zumrad", swatch: "from-emerald-500 to-teal-500" },
  { id: "violet", label: "Binafsha", swatch: "from-violet-600 to-purple-500" },
  { id: "sunset", label: "Quyosh", swatch: "from-orange-500 to-rose-500" },
  { id: "sky", label: "Moviy", swatch: "from-sky-500 to-cyan-500" },
];

function getInitialTheme(): ThemeId {
  const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
  return THEMES.some((t) => t.id === saved) ? (saved as ThemeId) : "ocean";
}

function getInitialMode(): ColorMode {
  return localStorage.getItem(MODE_KEY) === "dark" ? "dark" : "light";
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(getInitialTheme);
  const [mode, setMode] = useState<ColorMode>(getInitialMode);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    localStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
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
    <div className="flex items-center gap-1.5" ref={ref}>
      <button
        type="button"
        onClick={() => setMode((prev) => (prev === "dark" ? "light" : "dark"))}
        title={mode === "dark" ? "Yorug' rejim" : "Qorong'i rejim"}
        aria-label={mode === "dark" ? "Yorug' rejim" : "Qorong'i rejim"}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/65 text-slate-600 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-150 hover:border-white hover:bg-white/85 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.12] dark:hover:text-white"
      >
        {mode === "dark" ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title="Rang mavzusi"
          aria-label="Rang mavzusi"
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/80 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-150 dark:border-white/10 dark:shadow-none ${
            open
              ? "bg-slate-900 text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950"
              : "bg-white/65 text-slate-600 hover:border-white hover:bg-white/85 hover:text-slate-900 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.12] dark:hover:text-white"
          }`}
        >
          <Palette className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 z-40 mt-2.5 flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 py-2 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl dark:border-white/12 dark:bg-[#111318]/92 dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)]">
            {THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => {
                    setTheme(item.id);
                    setOpen(false);
                  }}
                  className={`h-7 w-7 cursor-pointer rounded-full bg-gradient-to-br ${item.swatch} transition-all duration-150 hover:scale-110 ${
                    active
                      ? "scale-110 ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#111318]"
                      : "opacity-80 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
