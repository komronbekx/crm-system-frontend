import { CheckCircle2, Megaphone, Send, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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

const COPY: Record<
  Lang,
  {
    pageTitle: string;
    subtitle: string;
    newBtn: string;
    totalCampaigns: string;
    totalDelivered: string;
    historyTitle: string;
    empty: string;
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
    totalCampaigns: "Jami yuborilgan xabarlar",
    totalDelivered: "Jami yetkazilgan",
    historyTitle: "Yuborilgan xabarlar tarixi",
    empty: "Hali hech qanday xabar yuborilmagan.",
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
    historyTitle: "История отправленных сообщений",
    empty: "Сообщения ещё не отправлялись.",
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
    historyTitle: "Sent message history",
    empty: "No messages sent yet.",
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

export function AnnouncementsPage() {
  const { lang } = useLanguage();
  const c = COPY[lang];

  const [items, setItems] = useState<NotificationCampaignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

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

  const totalDelivered = items.reduce((sum, i) => sum + i.sent_count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {c.pageTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{c.subtitle}</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Send className="h-4 w-4" />
          {c.newBtn}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {c.totalCampaigns}
            </p>
            <p className="font-num mt-2 text-2xl font-extrabold text-slate-900">
              {items.length}
            </p>
          </div>
          <div className="bg-theme-soft text-theme flex h-11 w-11 items-center justify-center rounded-xl">
            <Megaphone className="h-5 w-5" />
          </div>
        </Card>

        <Card className="flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {c.totalDelivered}
            </p>
            <p className="font-num mt-2 text-2xl font-extrabold text-slate-900">
              {totalDelivered}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">
            {c.historyTitle}
          </h3>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Users className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-500">{c.empty}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="space-y-2 px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {item.title}
                      </h4>
                      <Badge variant="info">
                        {c.targets[item.target]}: {item.target_label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.message}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
                    <span className="font-semibold text-emerald-600">
                      {c.sentLabel(item.sent_count)}
                    </span>
                    {item.skipped_count > 0 && (
                      <span className="text-amber-600">
                        {c.skippedLabel(item.skipped_count)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {c.byLabel}: {item.created_by_name ?? "—"}
                  </span>
                  <span className="font-num">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <SendNotificationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSent={() => void loadHistory()}
      />
    </div>
  );
}
