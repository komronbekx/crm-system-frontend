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
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex items-center gap-1.5" ref={ref}>
      <button
        type="button"
        onClick={() => setMode((prev) => (prev === "dark" ? "light" : "dark"))}
        title={mode === "dark" ? "Yorug' rejim" : "Qorong'i rejim"}
        aria-label={mode === "dark" ? "Yorug' rejim" : "Qorong'i rejim"}
        className="hover:text-theme flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50/90 text-slate-500 transition-all duration-150 hover:border-slate-300 hover:bg-white"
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
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 ${
            open
              ? "text-theme border-slate-300 bg-white shadow-sm"
              : "hover:text-theme border-slate-200/90 bg-slate-50/90 text-slate-500 hover:border-slate-300 hover:bg-white"
          }`}
        >
          <Palette className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 z-40 mt-2.5 flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-3 py-2 shadow-xl shadow-slate-900/12 backdrop-blur-md">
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
                      ? "scale-110 ring-2 ring-slate-900/80 ring-offset-2"
                      : "opacity-85 hover:opacity-100"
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
