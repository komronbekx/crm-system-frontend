import {
  CornerDownLeft,
  GraduationCap,
  Loader2,
  Search,
  UserCog,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

import { apiClient } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

interface GlobalSearchResponse {
  students: SearchResultItem[];
  groups: SearchResultItem[];
  leads: SearchResultItem[];
  staff: SearchResultItem[];
}

interface FlatItem extends SearchResultItem {
  category: string;
  icon: LucideIcon;
  colorClass: string;
}

interface GlobalSearchCopy {
  catStudents: string;
  catGroups: string;
  catLeads: string;
  catStaff: string;
  triggerPlaceholder: string;
  searchAria: string;
  inputPlaceholder: string;
  closeAria: string;
  minCharsHint: string;
  noResults: (query: string) => string;
  hintSelect: string;
  hintOpen: string;
  hintClose: string;
}

const COPY: Record<Lang, GlobalSearchCopy> = {
  uz: {
    catStudents: "O'quvchilar",
    catGroups: "Guruhlar",
    catLeads: "Lidlar",
    catStaff: "Xodimlar",
    triggerPlaceholder: "O'quvchi, guruh, lid qidirish...",
    searchAria: "Qidirish",
    inputPlaceholder: "O'quvchi, guruh, lid yoki xodim qidirish...",
    closeAria: "Yopish",
    minCharsHint: "Kamida 2 ta belgi kiriting (ism, telefon yoki guruh nomi)",
    noResults: (q) => `"${q}" bo'yicha hech narsa topilmadi.`,
    hintSelect: "tanlash",
    hintOpen: "ochish",
    hintClose: "yopish",
  },
  ru: {
    catStudents: "Ученики",
    catGroups: "Группы",
    catLeads: "Лиды",
    catStaff: "Сотрудники",
    triggerPlaceholder: "Поиск ученика, группы, лида...",
    searchAria: "Поиск",
    inputPlaceholder: "Поиск ученика, группы, лида или сотрудника...",
    closeAria: "Закрыть",
    minCharsHint:
      "Введите минимум 2 символа (имя, телефон или название группы)",
    noResults: (q) => `По запросу «${q}» ничего не найдено.`,
    hintSelect: "выбрать",
    hintOpen: "открыть",
    hintClose: "закрыть",
  },
  en: {
    catStudents: "Students",
    catGroups: "Groups",
    catLeads: "Leads",
    catStaff: "Staff",
    triggerPlaceholder: "Search students, groups, leads...",
    searchAria: "Search",
    inputPlaceholder: "Search students, groups, leads, or staff...",
    closeAria: "Close",
    minCharsHint: "Type at least 2 characters (name, phone, or group title)",
    noResults: (q) => `No results found for "${q}".`,
    hintSelect: "select",
    hintOpen: "open",
    hintClose: "close",
  },
};

const EMPTY_RESULTS: GlobalSearchResponse = {
  students: [],
  groups: [],
  leads: [],
  staff: [],
};

export function GlobalSearch() {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const { lang } = useLanguage();
  const c = COPY[lang];
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResponse>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const flatItems = useMemo<FlatItem[]>(() => {
    return [
      ...results.students.map((item) => ({
        ...item,
        category: c.catStudents,
        icon: Users,
        colorClass: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/60",
      })),
      ...results.groups.map((item) => ({
        ...item,
        category: c.catGroups,
        icon: GraduationCap,
        colorClass: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/60",
      })),
      ...results.leads.map((item) => ({
        ...item,
        category: c.catLeads,
        icon: UserPlus,
        colorClass: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/60",
      })),
      ...results.staff.map((item) => ({
        ...item,
        category: c.catStaff,
        icon: UserCog,
        colorClass: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60",
      })),
    ];
  }, [results, c.catGroups, c.catLeads, c.catStaff, c.catStudents]);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    if (user?.role === "student") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user?.role]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
      setResults(EMPTY_RESULTS);
      setActiveIndex(0);
    }
  }, [open]);

  // Debounced API search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      const params: Record<string, string> = { q: trimmed };
      if (activeBranchId) params.branch_id = activeBranchId;

      apiClient
        .get<GlobalSearchResponse>("/search/", { params })
        .then((res) => {
          if (cancelled) return;
          setResults(res.data);
          setActiveIndex(0);
        })
        .catch(() => {
          if (!cancelled) setResults(EMPTY_RESULTS);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open, activeBranchId]);

  if (!user || user.role === "student") return null;

  const goToItem = (item: FlatItem) => {
    setOpen(false);
    navigate(item.url);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + flatItems.length) % flatItems.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = flatItems[activeIndex];
      if (target) goToItem(target);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group hidden h-10 w-64 cursor-pointer items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 text-[13px] text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-blue-300/80 hover:bg-white hover:shadow-[0_2px_10px_-2px_rgba(59,130,246,0.14)] sm:flex md:w-72 lg:w-[400px] xl:w-[440px]"
      >
        <span className="flex min-w-0 items-center gap-2.5 truncate">
          <Search className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
          <span className="truncate font-medium text-slate-400 transition-colors group-hover:text-slate-600">
            {c.triggerPlaceholder}
          </span>
        </span>
        <kbd className="ml-3 shrink-0 rounded-lg border border-slate-200/90 border-b-2 bg-white px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-slate-500 shadow-[0_1px_0_rgba(15,23,42,0.04)] transition-colors group-hover:border-blue-200/80 group-hover:text-blue-600">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-500 shadow-xs transition-colors hover:border-blue-300 hover:text-blue-600 sm:hidden"
        aria-label={c.searchAria}
      >
        <Search className="h-4 w-4" />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/45 px-4 pt-[12vh] backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-15px_rgba(15,23,42,0.28)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-4 py-3.5">
                {loading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-600" />
                ) : (
                  <Search className="h-4 w-4 shrink-0 text-blue-600" />
                )}
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={c.inputPlaceholder}
                  className="w-full bg-transparent text-[14.5px] font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={c.closeAria}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto p-2">
                {query.trim().length < 2 ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Search className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-medium text-slate-500">
                      {c.minCharsHint}
                    </p>
                  </div>
                ) : !loading && flatItems.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    {c.noResults(query)}
                  </p>
                ) : (
                  <div className="space-y-1">
                    {flatItems.map((item, idx) => {
                      const Icon = item.icon;
                      const showHeader =
                        idx === 0 ||
                        flatItems[idx - 1].category !== item.category;
                      const isActive = idx === activeIndex;
                      return (
                        <div key={`${item.category}-${item.id}`}>
                          {showHeader && (
                            <p className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                              {item.category}
                            </p>
                          )}
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => goToItem(item)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-100 ${
                              isActive
                                ? "bg-blue-50/90 ring-1 ring-inset ring-blue-200/70"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.colorClass}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`truncate text-sm font-semibold ${
                                  isActive ? "text-blue-950" : "text-slate-900"
                                }`}
                              >
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {item.subtitle}
                              </p>
                            </div>
                            {isActive && (
                              <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px] font-medium text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                      ↑↓
                    </kbd>
                    {c.hintSelect}
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                      Enter
                    </kbd>
                    {c.hintOpen}
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                    Esc
                  </kbd>
                  {c.hintClose}
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
