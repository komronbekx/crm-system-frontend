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
  lead: { icon: UserPlus, className: "bg-amber-50 text-amber-600" },
  payment: { icon: Wallet, className: "bg-emerald-50 text-emerald-600" },
  enrollment: {
    icon: GraduationCap,
    className: "bg-violet-50 text-violet-600",
  },
  debt: { icon: AlertTriangle, className: "bg-rose-50 text-rose-600" },
  system: { icon: Info, className: "bg-blue-50 text-blue-600" },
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
          className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 ${
            open ? "bg-slate-100 text-slate-900" : ""
          }`}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="fixed left-3 right-3 top-20 z-50 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/10 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:z-40 sm:mt-2 sm:w-96">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
                {unreadCount > 0 && (
                  <span className="badge-theme rounded-full px-2 py-0.5 text-[11px] font-semibold">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleMarkAllRead()}
                  className="text-theme flex cursor-pointer items-center gap-1 text-xs font-semibold hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {c.markAll}
                </button>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-2 border-b border-slate-100 px-3 py-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      statusFilter === "all"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {c.all}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("unread")}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      statusFilter === "unread"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <span>{c.unread}</span>
                    {unreadInList > 0 && (
                      <span className="badge-theme rounded-full px-1.5 py-0.2 text-[10px] font-bold">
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
                      className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        categoryFilter === "all"
                          ? "badge-theme"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                      }`}
                    >
                      {c.all}
                    </button>
                    {availableCategories.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setCategoryFilter(type)}
                        className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          categoryFilter === type
                            ? "badge-theme"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                        }`}
                      >
                        {c.types[type]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="max-h-96 overflow-y-auto">
              {loading && items.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  {c.loading}
                </p>
              ) : filteredItems.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Bell className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    {emptyMessage}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const meta =
                      TYPE_META[item.notification_type] ?? TYPE_META.system;
                    const Icon = meta.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void handleItemClick(item)}
                        className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                          !item.is_read ? "bg-theme-soft/50" : ""
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.className}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`truncate text-[13px] ${
                                !item.is_read
                                  ? "font-bold text-slate-900"
                                  : "font-medium text-slate-700"
                              }`}
                            >
                              {item.title}
                            </p>
                            {!item.is_read && (
                              <span className="dot-theme mt-1.5 h-2 w-2 shrink-0 rounded-full" />
                            )}
                          </div>
                          {item.message && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              {item.message}
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-slate-400">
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
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {c.types[selectedItem.notification_type] ?? c.types.system}
                </span>
              </div>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {formatExactTime(selectedItem.created_at)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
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
