import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translations, type TranslationDict } from "@/i18n/translations";

export type Lang = "uz" | "ru" | "en";

const STORAGE_KEY = "educrm_lang";

const PAGE_TITLES: Record<Lang, string> = {
  uz: "EduCRM — O'quv markazi boshqaruv tizimi",
  ru: "EduCRM — Система управления учебным центром",
  en: "EduCRM — Education Center CRM",
};

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "uz";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "uz" || saved === "ru" || saved === "en") return saved;
  return "uz";
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = PAGE_TITLES[lang];
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: translations[lang],
    }),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
