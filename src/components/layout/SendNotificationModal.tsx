import { Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { notificationsApi } from "@/api/notifications.api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type {
  NotificationTarget,
  NotificationType,
} from "@/types/notification";

interface SendNotificationModalProps {
  open: boolean;
  onClose: () => void;
  onSent?: () => void;
  defaultTarget?: NotificationTarget;
  defaultStudentId?: string;
  defaultGroupId?: string;
}

interface SimpleStudent {
  id: string;
  full_name: string;
  phone_number?: string;
}

interface SimpleGroup {
  id: string;
  title: string;
}

interface ListWrapper<T> {
  results?: T[];
}

function unwrapList<T>(data: T[] | ListWrapper<T>): T[] {
  return Array.isArray(data) ? data : (data.results ?? []);
}

const COPY: Record<
  Lang,
  {
    modalTitle: string;
    modalDesc: string;
    targetLabel: string;
    targetStudent: string;
    targetGroup: string;
    targetAll: string;
    studentLabel: string;
    studentPlaceholder: string;
    groupLabel: string;
    groupPlaceholder: string;
    templatesLabel: string;
    tplAttendance: string;
    tplAttendanceTitle: string;
    tplAttendanceMsg: string;
    tplDebt: string;
    tplDebtTitle: string;
    tplDebtMsg: string;
    tplPraise: string;
    tplPraiseTitle: string;
    tplPraiseMsg: string;
    tplNotice: string;
    tplNoticeTitle: string;
    tplNoticeMsg: string;
    titleLabel: string;
    titlePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendBtn: string;
    validationError: string;
    sendError: string;
    sentSuccess: (sent: number, skipped: number) => string;
  }
> = {
  uz: {
    modalTitle: "O'quvchilarga xabar yuborish",
    modalDesc:
      "Bitta o'quvchi, guruh yoki barcha o'quvchilarga tizim ichida bildirishnoma yuboring.",
    targetLabel: "Kimga",
    targetStudent: "O'quvchi",
    targetGroup: "Guruh",
    targetAll: "Hammaga",
    studentLabel: "O'quvchini tanlang",
    studentPlaceholder: "Tanlang...",
    groupLabel: "Guruhni tanlang",
    groupPlaceholder: "Tanlang...",
    templatesLabel: "Tezkor shablonlar",
    tplAttendance: "Davomat",
    tplAttendanceTitle: "Davomat eslatmasi",
    tplAttendanceMsg:
      "Hurmatli o'quvchi, so'nggi darslarda qatnashmadingiz. Iltimos, darslarga o'z vaqtida keling.",
    tplDebt: "Qarzdorlik",
    tplDebtTitle: "To'lov eslatmasi",
    tplDebtMsg:
      "Hurmatli o'quvchi, sizda kurs bo'yicha to'lov qarzdorligi mavjud. Iltimos, yaqin kunlarda to'lovni amalga oshiring.",
    tplPraise: "Maqtov",
    tplPraiseTitle: "A'lo natija!",
    tplPraiseMsg:
      "Darslardagi faolligingiz va yaxshi natijalaringiz uchun rahmat! Shunday davom eting.",
    tplNotice: "E'lon",
    tplNoticeTitle: "Muhim e'lon",
    tplNoticeMsg:
      "Hurmatli o'quvchilar, dars jadvalida o'zgarish bo'lishi mumkin. Tafsilotlar uchun ma'muriyatga murojaat qiling.",
    titleLabel: "Sarlavha",
    titlePlaceholder: "Masalan: To'lov eslatmasi",
    messageLabel: "Xabar matni",
    messagePlaceholder: "Xabar matnini kiriting...",
    sendBtn: "Yuborish",
    validationError: "Qabul qiluvchi, sarlavha va xabar matnini to'ldiring.",
    sendError: "Xabar yuborishda xatolik yuz berdi.",
    sentSuccess: (sent, skipped) =>
      skipped > 0
        ? `${sent} ta o'quvchiga yuborildi (${skipped} tasida portal akkaunti yo'q).`
        : `${sent} ta o'quvchiga xabar yuborildi!`,
  },
  ru: {
    modalTitle: "Отправить сообщение ученикам",
    modalDesc:
      "Отправьте уведомление одному ученику, группе или всем ученикам внутри системы.",
    targetLabel: "Кому",
    targetStudent: "Ученик",
    targetGroup: "Группа",
    targetAll: "Всем",
    studentLabel: "Выберите ученика",
    studentPlaceholder: "Выберите...",
    groupLabel: "Выберите группу",
    groupPlaceholder: "Выберите...",
    templatesLabel: "Быстрые шаблоны",
    tplAttendance: "Посещаемость",
    tplAttendanceTitle: "Напоминание о посещаемости",
    tplAttendanceMsg:
      "Уважаемый ученик, вы пропустили последние занятия. Пожалуйста, посещайте уроки вовремя.",
    tplDebt: "Долг",
    tplDebtTitle: "Напоминание об оплате",
    tplDebtMsg:
      "Уважаемый ученик, у вас имеется задолженность по оплате курса. Пожалуйста, оплатите в ближайшее время.",
    tplPraise: "Похвала",
    tplPraiseTitle: "Отличный результат!",
    tplPraiseMsg:
      "Спасибо за активность и отличные результаты на занятиях! Так держать.",
    tplNotice: "Объявление",
    tplNoticeTitle: "Важное объявление",
    tplNoticeMsg:
      "Уважаемые ученики, в расписании возможны изменения. Подробности уточняйте у администрации.",
    titleLabel: "Заголовок",
    titlePlaceholder: "Например: Напоминание об оплате",
    messageLabel: "Текст сообщения",
    messagePlaceholder: "Введите текст сообщения...",
    sendBtn: "Отправить",
    validationError: "Укажите получателя, заголовок и текст сообщения.",
    sendError: "Не удалось отправить сообщение.",
    sentSuccess: (sent, skipped) =>
      skipped > 0
        ? `Отправлено: ${sent} (${skipped} без аккаунта портала).`
        : `Сообщение отправлено (${sent})!`,
  },
  en: {
    modalTitle: "Send message to students",
    modalDesc:
      "Send an in-app notification to a student, a group, or all students.",
    targetLabel: "Recipient",
    targetStudent: "Student",
    targetGroup: "Group",
    targetAll: "All",
    studentLabel: "Select student",
    studentPlaceholder: "Select...",
    groupLabel: "Select group",
    groupPlaceholder: "Select...",
    templatesLabel: "Quick templates",
    tplAttendance: "Attendance",
    tplAttendanceTitle: "Attendance reminder",
    tplAttendanceMsg:
      "Dear student, you missed recent classes. Please make sure to attend on time.",
    tplDebt: "Debt",
    tplDebtTitle: "Payment reminder",
    tplDebtMsg:
      "Dear student, you have an outstanding balance for your course. Please settle it soon.",
    tplPraise: "Praise",
    tplPraiseTitle: "Great job!",
    tplPraiseMsg:
      "Thank you for your active participation and great progress in class! Keep it up.",
    tplNotice: "Announcement",
    tplNoticeTitle: "Important announcement",
    tplNoticeMsg:
      "Dear students, there may be schedule updates. Please contact the administration for details.",
    titleLabel: "Title",
    titlePlaceholder: "e.g. Payment reminder",
    messageLabel: "Message",
    messagePlaceholder: "Write your message...",
    sendBtn: "Send",
    validationError: "Please choose a recipient and fill in title and message.",
    sendError: "Failed to send notification.",
    sentSuccess: (sent, skipped) =>
      skipped > 0
        ? `Sent to ${sent} student(s) (${skipped} without portal account).`
        : `Sent to ${sent} student(s)!`,
  },
};

export function SendNotificationModal({
  open,
  onClose,
  onSent,
  defaultTarget = "student",
  defaultStudentId = "",
  defaultGroupId = "",
}: SendNotificationModalProps) {
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const [target, setTarget] = useState<NotificationTarget>(defaultTarget);
  const [studentId, setStudentId] = useState(defaultStudentId);
  const [groupId, setGroupId] = useState(defaultGroupId);
  const [notificationType, setNotificationType] =
    useState<NotificationType>("system");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [students, setStudents] = useState<SimpleStudent[]>([]);
  const [groups, setGroups] = useState<SimpleGroup[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTarget(defaultTarget);
    setStudentId(defaultStudentId);
    setGroupId(defaultGroupId);
    setNotificationType("system");
    setTitle("");
    setMessage("");

    Promise.all([
      apiClient.get<SimpleStudent[] | ListWrapper<SimpleStudent>>("/students/"),
      apiClient.get<SimpleGroup[] | ListWrapper<SimpleGroup>>("/groups/"),
    ])
      .then(([sRes, gRes]) => {
        setStudents(unwrapList(sRes.data));
        setGroups(unwrapList(gRes.data));
      })
      .catch(() => {
        // ignore dropdown load failure
      });
  }, [open, defaultTarget, defaultStudentId, defaultGroupId]);

  const applyTemplate = (
    nextType: NotificationType,
    nextTitle: string,
    nextMsg: string,
  ) => {
    setNotificationType(nextType);
    setTitle(nextTitle);
    setMessage(nextMsg);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !title.trim() ||
      !message.trim() ||
      (target === "student" && !studentId) ||
      (target === "group" && !groupId)
    ) {
      toast.error(c.validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await notificationsApi.send({
        target,
        student_id: target === "student" ? studentId : null,
        group_id: target === "group" ? groupId : null,
        title: title.trim(),
        message: message.trim(),
        notification_type: notificationType,
      });
      toast.success(
        c.sentSuccess(res.sent_count, res.skipped_no_account_count),
      );
      onSent?.();
      onClose();
    } catch {
      toast.error(c.sendError);
    } finally {
      setSubmitting(false);
    }
  };

  const targets: { key: NotificationTarget; label: string }[] = [
    { key: "student", label: c.targetStudent },
    { key: "group", label: c.targetGroup },
    { key: "all_students", label: c.targetAll },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={c.modalTitle}
      description={c.modalDesc}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            {c.targetLabel}
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
            {targets.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTarget(item.key)}
                className={`h-8.5 cursor-pointer rounded-full text-xs font-semibold transition-all duration-150 ${
                  target === item.key
                    ? "bg-slate-900 text-white shadow-[0_4px_14px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {target === "student" && (
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.studentLabel}
            </label>
            <Select
              value={studentId}
              onChange={setStudentId}
              placeholder={c.studentPlaceholder}
              className="w-full"
              options={[
                { value: "", label: c.studentPlaceholder },
                ...students.map((s) => ({
                  value: s.id,
                  label: `${s.full_name}${s.phone_number ? ` (${s.phone_number})` : ""}`,
                })),
              ]}
            />
          </div>
        )}

        {target === "group" && (
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.groupLabel}
            </label>
            <Select
              value={groupId}
              onChange={setGroupId}
              placeholder={c.groupPlaceholder}
              className="w-full"
              options={[
                { value: "", label: c.groupPlaceholder },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.title,
                })),
              ]}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {c.templatesLabel}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                applyTemplate(
                  "system",
                  c.tplAttendanceTitle,
                  c.tplAttendanceMsg,
                )
              }
              className="cursor-pointer rounded-full bg-slate-900/[0.06] px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-900/[0.06] transition-colors hover:bg-slate-900/[0.11] dark:bg-white/[0.07] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/[0.12]"
            >
              {c.tplAttendance}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("debt", c.tplDebtTitle, c.tplDebtMsg)
              }
              className="cursor-pointer rounded-full bg-rose-500/12 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-500/20 transition-colors hover:bg-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25 dark:hover:bg-rose-400/25"
            >
              {c.tplDebt}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("enrollment", c.tplPraiseTitle, c.tplPraiseMsg)
              }
              className="cursor-pointer rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-500/20 transition-colors hover:bg-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25 dark:hover:bg-emerald-400/25"
            >
              {c.tplPraise}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("system", c.tplNoticeTitle, c.tplNoticeMsg)
              }
              className="cursor-pointer rounded-full bg-sky-500/12 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-500/20 transition-colors hover:bg-sky-500/20 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/25 dark:hover:bg-sky-400/25"
            >
              {c.tplNotice}
            </button>
          </div>
        </div>

        <Input
          id="notif-title"
          label={c.titleLabel}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={c.titlePlaceholder}
          maxLength={160}
          required
        />

        <div className="space-y-1.5">
          <label
            htmlFor="notif-message"
            className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200"
          >
            {c.messageLabel}
          </label>
          <textarea
            id="notif-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={c.messagePlaceholder}
            rows={4}
            maxLength={2000}
            className="w-full rounded-2xl border border-slate-900/[0.08] bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-150 placeholder:text-slate-400 hover:bg-white focus:border-slate-900/40 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:hover:bg-white/[0.08] dark:focus:border-white/30 dark:focus:bg-white/[0.08] dark:focus:ring-white/[0.08]"
            required
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit" isLoading={submitting}>
            <Send className="h-4 w-4" />
            {c.sendBtn}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
