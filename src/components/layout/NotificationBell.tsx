import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  Clock,
  GraduationCap,
  Info,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { notificationsApi } from "@/api/notifications.api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { NotificationItem, NotificationType } from "@/types/notification";

type StatusFilter = "all" | "unread";
type CategoryFilter = "all" | NotificationType;

const TYPE_ORDER: NotificationType[] = [
  "lead",
  "payment",
  "debt",
  "enrollment",
  "system",
];

const TYPE_META: Record<
  NotificationType,
  { icon: LucideIcon; className: string }
> = {
  lead: {
    icon: UserPlus,
    className:
      "bg-amber-500/12 text-amber-700 ring-1 ring-inset ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/25",
  },
  payment: {
    icon: Wallet,
    className:
      "bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25",
  },
  enrollment: {
    icon: GraduationCap,
    className:
      "bg-violet-500/12 text-violet-700 ring-1 ring-inset ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-300 dark:ring-violet-400/25",
  },
  debt: {
    icon: AlertTriangle,
    className:
      "bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25",
  },
  system: {
    icon: Info,
    className:
      "bg-sky-500/12 text-sky-700 ring-1 ring-inset ring-sky-500/20 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/25",
  },
};

const DATE_LOCALES: Record<Lang, string> = {
  uz: "uz-UZ",
  ru: "ru-RU",
  en: "en-US",
};

const COPY: Record<
  Lang,
  {
    title: string;
    ariaLabel: string;
    markAll: string;
    all: string;
    unread: string;
    empty: string;
    emptyUnread: string;
    emptyCategory: string;
    loading: string;
    justNow: string;
    minsAgo: (n: number) => string;
    hoursAgo: (n: number) => string;
    daysAgo: (n: number) => string;
    openLink: string;
    close: string;
    noMessage: string;
    types: Record<NotificationType, string>;
  }
> = {
  uz: {
    title: "Bildirishnomalar",
    ariaLabel: "Bildirishnomalar",
    markAll: "Hammasini o'qilgan",
    all: "Hammasi",
    unread: "O'qilmagan",
    empty: "Hozircha bildirishnomalar yo'q",
    emptyUnread: "O'qilmagan xabarlar yo'q",
    emptyCategory: "Bu bo'limda xabarlar yo'q",
    loading: "Yuklanmoqda...",
    justNow: "Hozirgina",
    minsAgo: (n) => `${n} daq oldin`,
    hoursAgo: (n) => `${n} soat oldin`,
    daysAgo: (n) => `${n} kun oldin`,
    openLink: "Sahifaga o'tish",
    close: "Yopish",
    noMessage: "Qo'shimcha matn mavjud emas.",
    types: {
      lead: "Lid",
      payment: "To'lov",
      enrollment: "Guruh",
      debt: "Qarzdorlik",
      system: "Xabar",
    },
  },
  ru: {
    title: "Уведомления",
    ariaLabel: "Уведомления",
    markAll: "Прочитать все",
    all: "Все",
    unread: "Непрочитанные",
    empty: "Уведомлений пока нет",
    emptyUnread: "Непрочитанных сообщений нет",
    emptyCategory: "В этой категории сообщений нет",
    loading: "Загрузка...",
    justNow: "Только что",
    minsAgo: (n) => `${n} мин назад`,
    hoursAgo: (n) => `${n} ч назад`,
    daysAgo: (n) => `${n} дн назад`,
    openLink: "Перейти",
    close: "Закрыть",
    noMessage: "Дополнительный текст отсутствует.",
    types: {
      lead: "Лид",
      payment: "Оплата",
      enrollment: "Группа",
      debt: "Задолженность",
      system: "Сообщение",
    },
  },
  en: {
    title: "Notifications",
    ariaLabel: "Notifications",
    markAll: "Mark all read",
    all: "All",
    unread: "Unread",
    empty: "No notifications yet",
    emptyUnread: "No unread notifications",
    emptyCategory: "No notifications in this category",
    loading: "Loading...",
    justNow: "Just now",
    minsAgo: (n) => `${n}m ago`,
    hoursAgo: (n) => `${n}h ago`,
    daysAgo: (n) => `${n}d ago`,
    openLink: "Open page",
    close: "Close",
    noMessage: "No additional message provided.",
    types: {
      lead: "Lead",
      payment: "Payment",
      enrollment: "Group",
      debt: "Debt",
      system: "Message",
    },
  },
};

export function NotificationBell() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<NotificationItem | null>(
    null,
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  const availableCategories = useMemo(() => {
    const present = new Set(items.map((n) => n.notification_type));
    return TYPE_ORDER.filter((type) => present.has(type));
  }, [items]);

  const unreadInList = useMemo(
    () => items.filter((n) => !n.is_read).length,
    [items],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter === "unread" && item.is_read) return false;
      if (categoryFilter !== "all" && item.notification_type !== categoryFilter)
        return false;
      return true;
    });
  }, [items, statusFilter, categoryFilter]);

  const formatRelativeTime = (iso: string): string => {
    const diffMs = nowMs - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60_000);
    if (mins < 1) return c.justNow;
    if (mins < 60) return c.minsAgo(mins);
    const hours = Math.floor(mins / 60);
    if (hours < 24) return c.hoursAgo(hours);
    return c.daysAgo(Math.floor(hours / 24));
  };

  const formatExactTime = (iso: string): string => {
    try {
      return new Date(iso).toLocaleString(DATE_LOCALES[lang], {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await notificationsApi.unreadCount();
      setUnreadCount(count);
    } catch {
      // silent
    }
  }, []);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationsApi.list();
      setItems(data.results);
      setUnreadCount(data.unread_count);
      setNowMs(Date.now());
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();
    const timer = setInterval(() => {
      setNowMs(Date.now());
      void fetchUnreadCount();
    }, 30_000);
    return () => clearInterval(timer);
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void fetchList();
  };

  const handleItemClick = async (item: NotificationItem) => {
    setOpen(false);
    setSelectedItem({ ...item, is_read: true });

    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await notificationsApi.markRead(item.id);
      } catch {
        void fetchList();
      }
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    try {
      await notificationsApi.markAllRead();
    } catch {
      void fetchList();
    }
  };

  const handleOpenLink = () => {
    if (!selectedItem?.link) return;
    const target = selectedItem.link;
    setSelectedItem(null);
    navigate(target);
  };

  const emptyMessage =
    items.length === 0
      ? c.empty
      : statusFilter === "unread"
        ? c.emptyUnread
        : c.emptyCategory;

  const selectedMeta = selectedItem
    ? (TYPE_META[selectedItem.notification_type] ?? TYPE_META.system)
    : null;
  const SelectedIcon = selectedMeta?.icon ?? Info;

  return (
    <>
      <div className="relative" ref={containerRef}>
        <button
          type="button"
          onClick={handleToggle}
          aria-label={c.ariaLabel}
          className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/80 text-slate-600 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-150 hover:border-white hover:bg-white/85 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.12] dark:hover:text-white ${
            open
              ? "bg-slate-900 text-white hover:bg-slate-900 hover:text-white dark:bg-white dark:text-slate-950"
              : "bg-white/65 dark:bg-white/[0.06]"
          }`}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#111318]">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="fixed left-3 right-3 top-20 z-50 overflow-hidden rounded-[26px] border border-white/80 bg-white/90 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.24),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:z-40 sm:mt-2 sm:w-96 dark:border-white/12 dark:bg-[#111318]/92 dark:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between border-b border-slate-900/[0.06] px-4 py-3.5 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {c.title}
                </h3>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleMarkAllRead()}
                  className="flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {c.markAll}
                </button>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-2.5 border-b border-slate-900/[0.06] px-3.5 py-3 dark:border-white/[0.08]">
                <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                      statusFilter === "all"
                        ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {c.all}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("unread")}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                      statusFilter === "unread"
                        ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    <span>{c.unread}</span>
                    {unreadInList > 0 && (
                      <span className="rounded-full bg-slate-900 px-1.5 py-0.2 text-[10px] font-bold text-white dark:bg-slate-900 dark:text-white">
                        {unreadInList}
                      </span>
                    )}
                  </button>
                </div>

                {availableCategories.length > 1 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter("all")}
                      className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        categoryFilter === "all"
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                          : "bg-slate-900/[0.05] text-slate-600 hover:bg-slate-900/[0.09] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                      }`}
                    >
                      {c.all}
                    </button>
                    {availableCategories.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setCategoryFilter(type)}
                        className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          categoryFilter === type
                            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                            : "bg-slate-900/[0.05] text-slate-600 hover:bg-slate-900/[0.09] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                        }`}
                      >
                        {c.types[type]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="max-h-96 overflow-y-auto p-1.5">
              {loading && items.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  {c.loading}
                </p>
              ) : filteredItems.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                    <Bell className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {emptyMessage}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredItems.map((item) => {
                    const meta =
                      TYPE_META[item.notification_type] ?? TYPE_META.system;
                    const Icon = meta.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void handleItemClick(item)}
                        className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition-all duration-150 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] ${
                          !item.is_read
                            ? "bg-slate-900/[0.035] dark:bg-white/[0.05]"
                            : ""
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.className}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`truncate text-[13px] ${
                                !item.is_read
                                  ? "font-bold text-slate-900 dark:text-white"
                                  : "font-medium text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {item.title}
                            </p>
                            {!item.is_read && (
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-slate-900 dark:bg-white" />
                            )}
                          </div>
                          {item.message && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                              {item.message}
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                            {formatRelativeTime(item.created_at)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title ?? c.title}
        description={
          selectedItem ? c.types[selectedItem.notification_type] : undefined
        }
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selectedMeta?.className ?? TYPE_META.system.className}`}
                >
                  <SelectedIcon className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-slate-900/[0.06] px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                  {c.types[selectedItem.notification_type] ?? c.types.system}
                </span>
              </div>
              <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {formatExactTime(selectedItem.created_at)}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-900/[0.06] bg-slate-900/[0.025] p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {selectedItem.message || c.noMessage}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSelectedItem(null)}
              >
                {c.close}
              </Button>
              {selectedItem.link && (
                <Button type="button" onClick={handleOpenLink}>
                  {c.openLink}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
