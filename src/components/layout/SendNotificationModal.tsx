import { Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { notificationsApi } from "@/api/notifications.api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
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
          <label className="block text-sm font-medium text-slate-700">
            {c.targetLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {targets.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTarget(item.key)}
                className={`h-9 cursor-pointer rounded-xl border text-xs font-semibold transition-all ${
                  target === item.key
                    ? "bg-theme-gradient shadow-theme border-transparent text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {target === "student" && (
          <div className="space-y-1.5">
            <label
              htmlFor="notif-student"
              className="block text-sm font-medium text-slate-700"
            >
              {c.studentLabel}
            </label>
            <select
              id="notif-student"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              required
            >
              <option value="">{c.studentPlaceholder}</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                  {s.phone_number ? ` (${s.phone_number})` : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        {target === "group" && (
          <div className="space-y-1.5">
            <label
              htmlFor="notif-group"
              className="block text-sm font-medium text-slate-700"
            >
              {c.groupLabel}
            </label>
            <select
              id="notif-group"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              required
            >
              <option value="">{c.groupPlaceholder}</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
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
              className="cursor-pointer rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              {c.tplAttendance}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("debt", c.tplDebtTitle, c.tplDebtMsg)
              }
              className="cursor-pointer rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              {c.tplDebt}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("enrollment", c.tplPraiseTitle, c.tplPraiseMsg)
              }
              className="cursor-pointer rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              {c.tplPraise}
            </button>
            <button
              type="button"
              onClick={() =>
                applyTemplate("system", c.tplNoticeTitle, c.tplNoticeMsg)
              }
              className="cursor-pointer rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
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
            className="block text-sm font-medium text-slate-700"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-600"
            required
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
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
