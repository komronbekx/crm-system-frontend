import {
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

const EMPTY_RESULTS: GlobalSearchResponse = {
  students: [],
  groups: [],
  leads: [],
  staff: [],
};

export function GlobalSearch() {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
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
        category: "O'quvchilar",
        icon: Users,
        colorClass: "bg-blue-50 text-blue-600",
      })),
      ...results.groups.map((item) => ({
        ...item,
        category: "Guruhlar",
        icon: GraduationCap,
        colorClass: "bg-violet-50 text-violet-600",
      })),
      ...results.leads.map((item) => ({
        ...item,
        category: "Lidlar",
        icon: UserPlus,
        colorClass: "bg-amber-50 text-amber-600",
      })),
      ...results.staff.map((item) => ({
        ...item,
        category: "Xodimlar",
        icon: UserCog,
        colorClass: "bg-emerald-50 text-emerald-600",
      })),
    ];
  }, [results]);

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
        className="hidden h-9 w-56 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white sm:flex lg:w-64"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          Qidirish...
        </span>
        <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 sm:hidden"
        aria-label="Qidirish"
      >
        <Search className="h-4 w-4" />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-900/45 px-4 pt-[12vh] backdrop-blur-xs"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                {loading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-600" />
                ) : (
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="O'quvchi, guruh, lid yoki xodim qidirish..."
                  className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto p-2">
                {query.trim().length < 2 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    Kamida 2 ta belgi kiriting (ism, telefon yoki guruh nomi)
                  </p>
                ) : !loading && flatItems.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    "{query}" bo'yicha hech narsa topilmadi.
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
                            <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {item.category}
                            </p>
                          )}
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => goToItem(item)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                              isActive ? "bg-blue-50" : "hover:bg-slate-50"
                            }`}
                          >
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.colorClass}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {item.subtitle}
                              </p>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-400">
                <span>↑ ↓ — tanlash • Enter — ochish</span>
                <span>Esc — yopish</span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
