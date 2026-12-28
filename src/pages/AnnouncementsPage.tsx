import {
  CheckCircle2,
  Megaphone,
  Search,
  Send,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { notificationsApi } from "@/api/notifications.api";
import { SendNotificationModal } from "@/components/layout/SendNotificationModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type {
  NotificationCampaignItem,
  NotificationTarget,
} from "@/types/notification";

type TargetFilter = "all" | NotificationTarget;

const COPY: Record<
  Lang,
  {
    pageTitle: string;
    subtitle: string;
    newBtn: string;
    totalCampaigns: string;
    totalDelivered: string;
    deliveryRate: string;
    historyTitle: string;
    searchPlaceholder: string;
    filterAll: string;
    empty: string;
    emptyFiltered: string;
    loadError: string;
    sentLabel: (n: number) => string;
    skippedLabel: (n: number) => string;
    byLabel: string;
    targets: Record<NotificationTarget, string>;
  }
> = {
  uz: {
    pageTitle: "Xabarnomalar",
    subtitle: "O'quvchilarga yakka, guruh yoki ommaviy xabar yuborish va tarix",
    newBtn: "Yangi xabar",
    totalCampaigns: "Jami yuborilgan",
    totalDelivered: "Jami yetkazilgan",
    deliveryRate: "Yetkazilish ulushi",
    historyTitle: "Yuborilgan xabarlar tarixi",
    searchPlaceholder: "Sarlavha yoki matn bo'yicha qidirish...",
    filterAll: "Hammasi",
    empty: "Hali hech qanday xabar yuborilmagan.",
    emptyFiltered: "Filtr bo'yicha xabarlar topilmadi.",
    loadError: "Xabarlar tarixini yuklashda xatolik yuz berdi.",
    sentLabel: (n) => `${n} ta yetkazildi`,
    skippedLabel: (n) => `${n} ta akkauntsiz`,
    byLabel: "Yuboruvchi",
    targets: {
      student: "O'quvchi",
      group: "Guruh",
      all_students: "Hammaga",
    },
  },
  ru: {
    pageTitle: "Рассылки",
    subtitle:
      "Отправка сообщений ученикам, группам или всем и история отправок",
    newBtn: "Новое сообщение",
    totalCampaigns: "Всего рассылок",
    totalDelivered: "Всего доставлено",
    deliveryRate: "Доставляемость",
    historyTitle: "История отправленных сообщений",
    searchPlaceholder: "Поиск по заголовку или тексту...",
    filterAll: "Все",
    empty: "Сообщения ещё не отправлялись.",
    emptyFiltered: "По фильтру ничего не найдено.",
    loadError: "Ошибка загрузки истории сообщений.",
    sentLabel: (n) => `Доставлено: ${n}`,
    skippedLabel: (n) => `Без аккаунта: ${n}`,
    byLabel: "Отправитель",
    targets: {
      student: "Ученик",
      group: "Группа",
      all_students: "Всем",
    },
  },
  en: {
    pageTitle: "Announcements",
    subtitle:
      "Send messages to a student, group, or everyone and track history",
    newBtn: "New message",
    totalCampaigns: "Total broadcasts",
    totalDelivered: "Total delivered",
    deliveryRate: "Delivery rate",
    historyTitle: "Sent message history",
    searchPlaceholder: "Search by title or message...",
    filterAll: "All",
    empty: "No messages sent yet.",
    emptyFiltered: "No messages match this filter.",
    loadError: "Failed to load message history.",
    sentLabel: (n) => `${n} delivered`,
    skippedLabel: (n) => `${n} no account`,
    byLabel: "Sent by",
    targets: {
      student: "Student",
      group: "Group",
      all_students: "All students",
    },
  },
};

const DATE_LOCALES: Record<Lang, string> = {
  uz: "uz-UZ",
  ru: "ru-RU",
  en: "en-US",
};

const TARGET_ICON_MAP: Record<
  NotificationTarget,
  { icon: typeof User; className: string }
> = {
  student: {
    icon: User,
    className:
      "bg-sky-500/12 text-sky-700 ring-1 ring-inset ring-sky-500/20 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/25",
  },
  group: {
    icon: Users,
    className:
      "bg-violet-500/12 text-violet-700 ring-1 ring-inset ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-300 dark:ring-violet-400/25",
  },
  all_students: {
    icon: Megaphone,
    className: "bg-slate-900 text-white dark:bg-white dark:text-slate-950",
  },
};

export function AnnouncementsPage() {
  const { lang } = useLanguage();
  const c = COPY[lang];

  const [items, setItems] = useState<NotificationCampaignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [targetFilter, setTargetFilter] = useState<TargetFilter>("all");
  const [search, setSearch] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationsApi.listSent();
      setItems(data);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [c.loadError]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const totalDelivered = useMemo(
    () => items.reduce((sum, i) => sum + i.sent_count, 0),
    [items],
  );
  const totalSkipped = useMemo(
    () => items.reduce((sum, i) => sum + i.skipped_count, 0),
    [items],
  );
  const deliveryRate = useMemo(() => {
    const totalAttempts = totalDelivered + totalSkipped;
    if (totalAttempts === 0) return 0;
    return Math.round((totalDelivered / totalAttempts) * 100);
  }, [totalDelivered, totalSkipped]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (targetFilter !== "all" && item.target !== targetFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.message.toLowerCase().includes(q) &&
        !(item.target_label ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, targetFilter, search]);

  const formatDate = (iso: string): string => {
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

  const filterTabs: { key: TargetFilter; label: string }[] = [
    { key: "all", label: c.filterAll },
    { key: "student", label: c.targets.student },
    { key: "group", label: c.targets.group },
    { key: "all_students", label: c.targets.all_students },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
            {c.pageTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {c.subtitle}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Send className="h-4 w-4" />
          {c.newBtn}
        </Button>
      </div>

      {/* Bento KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {c.totalCampaigns}
              </p>
              <p className="font-num mt-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {items.length}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
              <Megaphone className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {c.totalDelivered}
              </p>
              <p className="font-num mt-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {totalDelivered}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {c.deliveryRate}
              </p>
              <p className="font-num mt-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {deliveryRate}%
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-700 ring-1 ring-inset ring-slate-900/[0.06] dark:bg-white/[0.08] dark:text-slate-200 dark:ring-white/10">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-slate-900 transition-all duration-500 dark:bg-white"
              style={{ width: `${deliveryRate}%` }}
            />
          </div>
        </Card>
      </div>

      {/* History Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-900/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {c.historyTitle}
            </h3>
            <span className="font-num rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
              {filteredItems.length}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="h-9 w-full rounded-full border border-slate-900/[0.08] bg-white/75 pl-9 pr-4 text-xs font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-slate-900/30 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.06] sm:w-60 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
              />
            </div>

            <div className="inline-flex overflow-x-auto rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
              {filterTabs.map((tab) => {
                const active = targetFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTargetFilter(tab.key)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all duration-150 ${
                      active
                        ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-[22px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
                />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-[22px] border border-dashed border-slate-900/12 bg-white/35 py-16 text-center dark:border-white/12 dark:bg-white/[0.02]">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                <Users className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {items.length === 0 ? c.empty : c.emptyFiltered}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const targetMeta =
                  TARGET_ICON_MAP[item.target] ?? TARGET_ICON_MAP.all_students;
                const TargetIcon = targetMeta.icon;
                return (
                  <div
                    key={item.id}
                    className="rounded-[22px] border border-slate-900/[0.06] bg-white/60 p-4 backdrop-blur-md transition-all duration-150 hover:border-slate-900/[0.1] hover:bg-white/85 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:border-white/15 dark:hover:bg-white/[0.07]"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <div
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${targetMeta.className}`}
                        >
                          <TargetIcon className="h-4.5 w-4.5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.title}
                            </h4>
                            <Badge variant="default">
                              {c.targets[item.target]}: {item.target_label}
                            </Badge>
                          </div>
                          <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.message}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                        <span className="font-num inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                          <CheckCircle2 className="h-3 w-3" />
                          {c.sentLabel(item.sent_count)}
                        </span>
                        {item.skipped_count > 0 && (
                          <span className="font-num inline-flex items-center rounded-full bg-amber-500/12 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-inset ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/25">
                            {c.skippedLabel(item.skipped_count)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/[0.05] pt-2.5 text-[11.5px] font-medium text-slate-400 dark:border-white/[0.06] dark:text-slate-500">
                      <span>
                        {c.byLabel}:{" "}
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {item.created_by_name ?? "—"}
                        </span>
                      </span>
                      <span className="font-num">
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      <SendNotificationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSent={() => void loadHistory()}
      />
    </div>
  );
}
