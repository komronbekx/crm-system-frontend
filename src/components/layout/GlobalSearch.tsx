import {
  ArrowRight,
  CalendarCheck,
  CornerDownLeft,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Plus,
  Search,
  UserCog,
  UserPlus,
  Users,
  Wallet,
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

type FilterKey = "all" | "students" | "groups" | "leads" | "staff";

interface FlatItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  sectionKey: string;
  sectionLabel: string;
  badge?: string;
  badgeClass?: string;
  icon: LucideIcon;
  iconClass: string;
  isAction?: boolean;
}

interface GlobalSearchCopy {
  filterAll: string;
  catStudents: string;
  catGroups: string;
  catLeads: string;
  catStaff: string;
  catActions: string;
  badgeStudent: string;
  badgeGroup: string;
  badgeLead: string;
  badgeStaff: string;
  triggerPlaceholder: string;
  searchAria: string;
  inputPlaceholder: string;
  minCharsHint: string;
  noResults: (query: string) => string;
  resultsCount: (count: number, ms: number) => string;
  hintSelect: string;
  hintOpen: string;
  hintClose: string;
  hintFilter: string;
  actionDashboard: string;
  actionDashboardSub: string;
  actionStudents: string;
  actionStudentsSub: string;
  actionLeads: string;
  actionLeadsSub: string;
  actionAttendance: string;
  actionAttendanceSub: string;
  actionFinance: string;
  actionFinanceSub: string;
}

const COPY: Record<Lang, GlobalSearchCopy> = {
  uz: {
    filterAll: "Barchasi",
    catStudents: "O'quvchilar",
    catGroups: "Guruhlar",
    catLeads: "Lidlar",
    catStaff: "Xodimlar",
    catActions: "Tezkor amallar",
    badgeStudent: "O'quvchi",
    badgeGroup: "Guruh",
    badgeLead: "Lid",
    badgeStaff: "Xodim",
    triggerPlaceholder: "O'quvchi, guruh, lid qidirish...",
    searchAria: "Qidirish",
    inputPlaceholder: "Qidirish...",
    minCharsHint: "Ism, telefon yoki guruh nomini yozing (kamida 2 ta belgi)",
    noResults: (q) => `"${q}" bo'yicha hech narsa topilmadi.`,
    resultsCount: (count, ms) => `${count} ta natija · ${ms} ms`,
    hintSelect: "Tanlash",
    hintOpen: "Ochish",
    hintClose: "Yopish",
    hintFilter: "Filtr",
    actionDashboard: "Dashboard'ga o'tish",
    actionDashboardSub: "Umumiy statistika va daromad holati",
    actionStudents: "O'quvchilar bo'limi",
    actionStudentsSub: "Ro'yxatni ko'rish va yangi o'quvchi qo'shish",
    actionLeads: "Lidlar bo'limi",
    actionLeadsSub: "Yangi murojaatlar va voronka",
    actionAttendance: "Davomat belgilash",
    actionAttendanceSub: "Bugungi darslar va haftalik jadval",
    actionFinance: "Moliya va to'lovlar",
    actionFinanceSub: "Kassa, xarajatlar va qarzdorlik",
  },
  ru: {
    filterAll: "Все",
    catStudents: "Ученики",
    catGroups: "Группы",
    catLeads: "Лиды",
    catStaff: "Сотрудники",
    catActions: "Быстрые действия",
    badgeStudent: "Ученик",
    badgeGroup: "Группа",
    badgeLead: "Лид",
    badgeStaff: "Сотрудник",
    triggerPlaceholder: "Поиск ученика, группы, лида...",
    searchAria: "Поиск",
    inputPlaceholder: "Поиск...",
    minCharsHint:
      "Введите имя, телефон или название группы (минимум 2 символа)",
    noResults: (q) => `По запросу «${q}» ничего не найдено.`,
    resultsCount: (count, ms) => `${count} результатов · ${ms} мс`,
    hintSelect: "Выбрать",
    hintOpen: "Открыть",
    hintClose: "Закрыть",
    hintFilter: "Фильтр",
    actionDashboard: "Перейти в Dashboard",
    actionDashboardSub: "Общая статистика и динамика выручки",
    actionStudents: "Раздел учеников",
    actionStudentsSub: "Список и добавление нового ученика",
    actionLeads: "Раздел лидов",
    actionLeadsSub: "Новые заявки и воронка",
    actionAttendance: "Отметить посещаемость",
    actionAttendanceSub: "Занятия сегодня и расписание",
    actionFinance: "Финансы и оплаты",
    actionFinanceSub: "Касса, расходы и долги",
  },
  en: {
    filterAll: "All",
    catStudents: "Students",
    catGroups: "Groups",
    catLeads: "Leads",
    catStaff: "Staff",
    catActions: "Actions",
    badgeStudent: "Student",
    badgeGroup: "Group",
    badgeLead: "Lead",
    badgeStaff: "Staff",
    triggerPlaceholder: "Search students, groups, leads...",
    searchAria: "Search",
    inputPlaceholder: "Search...",
    minCharsHint: "Type a name, phone, or group title (at least 2 chars)",
    noResults: (q) => `No results found for "${q}".`,
    resultsCount: (count, ms) => `${count} results · ${ms} ms`,
    hintSelect: "Navigate",
    hintOpen: "Open",
    hintClose: "Close",
    hintFilter: "Filter",
    actionDashboard: "Go to Dashboard",
    actionDashboardSub: "Overview stats and revenue trends",
    actionStudents: "Open Students",
    actionStudentsSub: "Browse list or add a new student",
    actionLeads: "Open Leads",
    actionLeadsSub: "Incoming requests and funnel",
    actionAttendance: "Take Attendance",
    actionAttendanceSub: "Today's lessons and schedule",
    actionFinance: "Open Finance",
    actionFinanceSub: "Payments, expenses, and debt",
  },
};

const EMPTY_RESULTS: GlobalSearchResponse = {
  students: [],
  groups: [],
  leads: [],
  staff: [],
};

const FILTER_ORDER: FilterKey[] = [
  "all",
  "students",
  "groups",
  "leads",
  "staff",
];

export function GlobalSearch() {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const { lang } = useLanguage();
  const c = COPY[lang];
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [results, setResults] = useState<GlobalSearchResponse>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filterLabels: Record<FilterKey, string> = useMemo(
    () => ({
      all: c.filterAll,
      students: c.catStudents,
      groups: c.catGroups,
      leads: c.catLeads,
      staff: c.catStaff,
    }),
    [c.catGroups, c.catLeads, c.catStaff, c.catStudents, c.filterAll],
  );

  const quickActions = useMemo<FlatItem[]>(() => {
    if (!user) return [];
    const role = user.role;
    const list: FlatItem[] = [];

    if (role === "director" || role === "admin" || role === "accountant") {
      list.push({
        id: "act-dashboard",
        title: c.actionDashboard,
        subtitle: c.actionDashboardSub,
        url: "/dashboard",
        sectionKey: "actions",
        sectionLabel: c.catActions,
        icon: LayoutDashboard,
        iconClass:
          "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300",
        isAction: true,
      });
    }

    list.push({
      id: "act-students",
      title: c.actionStudents,
      subtitle: c.actionStudentsSub,
      url: "/students",
      sectionKey: "actions",
      sectionLabel: c.catActions,
      icon: Plus,
      iconClass:
        "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300",
      isAction: true,
    });

    if (role === "director" || role === "admin") {
      list.push({
        id: "act-leads",
        title: c.actionLeads,
        subtitle: c.actionLeadsSub,
        url: "/leads",
        sectionKey: "actions",
        sectionLabel: c.catActions,
        icon: UserPlus,
        iconClass:
          "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300",
        isAction: true,
      });
    }

    list.push({
      id: "act-attendance",
      title: c.actionAttendance,
      subtitle: c.actionAttendanceSub,
      url: "/attendance",
      sectionKey: "actions",
      sectionLabel: c.catActions,
      icon: CalendarCheck,
      iconClass:
        "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300",
      isAction: true,
    });

    if (role === "director" || role === "admin" || role === "accountant") {
      list.push({
        id: "act-finance",
        title: c.actionFinance,
        subtitle: c.actionFinanceSub,
        url: "/finance",
        sectionKey: "actions",
        sectionLabel: c.catActions,
        icon: Wallet,
        iconClass:
          "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300",
        isAction: true,
      });
    }

    return list;
  }, [c, user]);

  const resultItems = useMemo<FlatItem[]>(() => {
    const items: FlatItem[] = [];

    if (filter === "all" || filter === "students") {
      items.push(
        ...results.students.map((item) => ({
          ...item,
          sectionKey: "students",
          sectionLabel: c.catStudents,
          badge: c.badgeStudent,
          badgeClass:
            "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
          icon: Users,
          iconClass:
            "bg-sky-500/12 text-sky-700 ring-1 ring-inset ring-sky-500/15 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/20",
        })),
      );
    }

    if (filter === "all" || filter === "groups") {
      items.push(
        ...results.groups.map((item) => ({
          ...item,
          sectionKey: "groups",
          sectionLabel: c.catGroups,
          badge: c.badgeGroup,
          badgeClass:
            "bg-violet-500/12 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
          icon: GraduationCap,
          iconClass:
            "bg-violet-500/12 text-violet-700 ring-1 ring-inset ring-violet-500/15 dark:bg-violet-400/15 dark:text-violet-300 dark:ring-violet-400/20",
        })),
      );
    }

    if (filter === "all" || filter === "leads") {
      items.push(
        ...results.leads.map((item) => ({
          ...item,
          sectionKey: "leads",
          sectionLabel: c.catLeads,
          badge: c.badgeLead,
          badgeClass:
            "bg-amber-500/14 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
          icon: UserPlus,
          iconClass:
            "bg-amber-500/12 text-amber-700 ring-1 ring-inset ring-amber-500/15 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/20",
        })),
      );
    }

    if (filter === "all" || filter === "staff") {
      items.push(
        ...results.staff.map((item) => ({
          ...item,
          sectionKey: "staff",
          sectionLabel: c.catStaff,
          badge: c.badgeStaff,
          badgeClass:
            "bg-slate-900 text-white dark:bg-white dark:text-slate-950",
          icon: UserCog,
          iconClass:
            "bg-slate-900 text-white dark:bg-white dark:text-slate-950",
        })),
      );
    }

    return items;
  }, [results, filter, c]);

  const flatItems = useMemo<FlatItem[]>(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return quickActions;
    }
    if (filter === "all") {
      return [...resultItems, ...quickActions.slice(0, 2)];
    }
    return resultItems;
  }, [filter, query, quickActions, resultItems]);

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
      setFilter("all");
      setResults(EMPTY_RESULTS);
      setElapsedMs(null);
      setActiveIndex(0);
    }
  }, [open]);

  // Keep activeIndex in bounds when filter changes
  useEffect(() => {
    setActiveIndex(0);
  }, [filter]);

  // Debounced API search with latency tracking
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(EMPTY_RESULTS);
      setElapsedMs(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      const startedAt = performance.now();
      const params: Record<string, string> = { q: trimmed };
      if (activeBranchId) params.branch_id = activeBranchId;

      apiClient
        .get<GlobalSearchResponse>("/search/", { params })
        .then((res) => {
          if (cancelled) return;
          setResults(res.data);
          setElapsedMs(Math.max(1, Math.round(performance.now() - startedAt)));
          setActiveIndex(0);
        })
        .catch(() => {
          if (!cancelled) {
            setResults(EMPTY_RESULTS);
            setElapsedMs(null);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);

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
    if (e.key === "Tab") {
      e.preventDefault();
      const currentIdx = FILTER_ORDER.indexOf(filter);
      const nextIdx = e.shiftKey
        ? (currentIdx - 1 + FILTER_ORDER.length) % FILTER_ORDER.length
        : (currentIdx + 1) % FILTER_ORDER.length;
      setFilter(FILTER_ORDER[nextIdx]);
      return;
    }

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

  const showNoResults =
    query.trim().length >= 2 && !loading && resultItems.length === 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group hidden h-10 w-64 cursor-pointer items-center justify-between rounded-full border border-white/80 bg-white/65 px-4 text-[13px] text-slate-500 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-150 hover:border-white hover:bg-white/85 hover:shadow-[0_6px_20px_-6px_rgba(15,23,42,0.12)] sm:flex md:w-72 lg:w-[380px] xl:w-[420px] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.1]"
      >
        <span className="flex min-w-0 items-center gap-2.5 truncate">
          <Search className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-slate-900 dark:group-hover:text-white" />
          <span className="truncate font-medium text-slate-500 transition-colors group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200">
            {c.triggerPlaceholder}
          </span>
        </span>
        <kbd className="ml-3 shrink-0 rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-slate-500 transition-colors group-hover:border-slate-300 group-hover:text-slate-800 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-600 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all hover:bg-white hover:text-slate-900 sm:hidden dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
        aria-label={c.searchAria}
      >
        <Search className="h-4 w-4" />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-start justify-center bg-slate-950/25 px-4 pt-[10vh] backdrop-blur-md dark:bg-black/55"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="shadow-xl w-full max-w-2xl overflow-hidden rounded-[26px] border border-white/90 bg-white/94 shadow-[0_32px_90px_-18px_rgba(15,23,42,0.26),inset_0_1px_0_rgba(255,255,255,0.96)] backdrop-blur-2xl dark:border-white/14 dark:bg-[#0e121c]/94 dark:shadow-[0_32px_90px_-18px_rgba(0,0,0,0.72)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search input + inline filter pills */}
              <div className="flex flex-wrap items-center gap-3 border-b border-slate-900/[0.06] px-5 py-3.5 sm:flex-nowrap dark:border-white/[0.08]">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {loading ? (
                    <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-slate-900 dark:text-white" />
                  ) : (
                    <Search className="h-4.5 w-4.5 shrink-0 text-slate-700 dark:text-slate-200" />
                  )}
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder={c.inputPlaceholder}
                    style={{
                      backgroundColor: "transparent",
                      border: "none",
                      backdropFilter: "none",
                      WebkitBackdropFilter: "none",
                    }}
                    className="w-full text-[15px] font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="flex w-full items-center gap-1 overflow-x-auto pb-0.5 sm:w-auto sm:shrink-0 sm:overflow-visible sm:pb-0">
                  {FILTER_ORDER.map((key) => {
                    const active = filter === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setFilter(key);
                          inputRef.current?.focus();
                        }}
                        className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all duration-150 ${
                          active
                            ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                            : "bg-slate-900/[0.045] text-slate-600 hover:bg-slate-900/[0.08] hover:text-slate-900 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
                        }`}
                      >
                        {filterLabels[key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Body */}
              <div className="max-h-[420px] overflow-y-auto px-3 py-2.5">
                {showNoResults && (
                  <p className="py-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
                    {c.noResults(query)}
                  </p>
                )}

                {query.trim().length < 2 && (
                  <p className="px-3 pb-2 pt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
                    {c.minCharsHint}
                  </p>
                )}

                {flatItems.length > 0 && (
                  <div className="space-y-0.5">
                    {flatItems.map((item, idx) => {
                      const Icon = item.icon;
                      const showHeader =
                        idx === 0 ||
                        flatItems[idx - 1].sectionKey !== item.sectionKey;
                      const isActive = idx === activeIndex;

                      return (
                        <div key={`${item.sectionKey}-${item.id}`}>
                          {showHeader && (
                            <p
                              className={`px-3 pb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 ${
                                idx === 0 ? "pt-1.5" : "pt-3.5"
                              }`}
                            >
                              {item.sectionLabel}
                            </p>
                          )}
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => goToItem(item)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all duration-150 ${
                              isActive
                                ? "bg-slate-900/[0.045] ring-1 ring-inset ring-slate-900/[0.06] dark:bg-white/[0.08] dark:ring-white/10"
                                : "hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]"
                            }`}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.iconClass}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                                {item.title}
                              </p>
                              <p className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                                {item.subtitle}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {item.badge && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.badgeClass ?? ""}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
                                  {item.badge}
                                </span>
                              )}

                              {isActive ? (
                                <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-900/[0.08] bg-white text-slate-600 shadow-2xs dark:border-white/12 dark:bg-white/[0.1] dark:text-slate-200">
                                  <CornerDownLeft className="h-3 w-3" />
                                </span>
                              ) : (
                                item.isAction && (
                                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
                                )
                              )}
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer hints + result count / latency */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/[0.06] bg-slate-900/[0.018] px-5 py-2.5 text-[11px] font-medium text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-3.5">
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded-md border border-slate-200/90 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
                      ↑↓
                    </kbd>
                    {c.hintSelect}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded-md border border-slate-200/90 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
                      Enter
                    </kbd>
                    {c.hintOpen}
                  </span>
                  <span className="hidden items-center gap-1.5 sm:flex">
                    <kbd className="rounded-md border border-slate-200/90 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
                      Esc
                    </kbd>
                    {c.hintClose}
                  </span>
                  <span className="hidden items-center gap-1.5 sm:flex">
                    <kbd className="rounded-md border border-slate-200/90 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
                      Tab
                    </kbd>
                    {c.hintFilter}
                  </span>
                </div>

                {elapsedMs !== null && query.trim().length >= 2 && (
                  <span className="font-num text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {c.resultsCount(resultItems.length, elapsedMs)}
                  </span>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
