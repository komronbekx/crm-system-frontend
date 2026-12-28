import { AxiosError } from "axios";
import {
  ArrowLeft,
  Banknote,
  Building2,
  CalendarCheck,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  GraduationCap,
  KeyRound,
  MessageCircle,
  Phone,
  Receipt,
  Send,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { ParentMonthlyReportModal } from "@/components/ai/ParentMonthlyReportModal";

import { academicsApi } from "@/api/academics.api";
import { apiClient } from "@/api/client";
import { SendNotificationModal } from "@/components/layout/SendNotificationModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone } from "@/lib/phone";
import type { EnrollmentStatus } from "@/types/academics";
import type { AttendanceStatus } from "@/types/attendance";
import type { StudentProfile } from "@/types/studentProfile";

type ProfileTab = "groups" | "payments" | "charges" | "attendance";

interface TelegramLinkInfo {
  connected: boolean;
  connect_url: string | null;
  bot_username: string;
}

const ENROLLMENT_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
};

const ATTENDANCE_VARIANT: Record<
  AttendanceStatus,
  "success" | "warning" | "danger"
> = {
  present: "success",
  absent_excused: "warning",
  absent_unexcused: "danger",
};

interface StudentProfileCopy {
  currency: string;
  locale: string;
  loadError: string;
  passwordLengthError: string;
  accountCreated: string;
  accountCreateError: string;
  notFound: string;
  backToStudents: string;
  accountActiveBadge: string;
  telegramConnectedBadge: string;
  telegramConnectBtn: string;
  telegramModalTitle: string;
  telegramModalDesc: string;
  telegramConnectedDesc: string;
  telegramNotConfigured: string;
  telegramCopyBtn: string;
  telegramCopied: string;
  telegramOpenBtn: string;
  telegramLinkError: string;
  createAccountBtn: string;
  sendMessageBtn: string;
  noAccountHint: string;
  kpiTotalCharged: string;
  kpiPaid: string;
  kpiDebt: string;
  kpiAttendance: string;
  attendanceBreakdown: (
    present: number,
    excused: number,
    unexcused: number,
  ) => string;
  tabs: Record<ProfileTab, string>;
  emptyGroups: string;
  emptyPayments: string;
  emptyCharges: string;
  emptyAttendance: string;
  colGroup: string;
  colCourse: string;
  colTeacher: string;
  colDiscount: string;
  colStatus: string;
  colStartDate: string;
  colDate: string;
  colType: string;
  colAmount: string;
  colMonth: string;
  colDescription: string;
  colTime: string;
  paymentCash: string;
  paymentCard: string;
  paymentActive: string;
  paymentCancelled: string;
  accountModalTitle: string;
  accountModalDesc: (phone: string) => string;
  passwordLabel: string;
  passwordPlaceholder: string;
  createBtn: string;
  enrollmentStatuses: Record<EnrollmentStatus, string>;
  attendanceStatuses: Record<AttendanceStatus, string>;
}

const COPY: Record<Lang, StudentProfileCopy> = {
  uz: {
    currency: "so'm",
    locale: "uz-UZ",
    loadError: "O'quvchi profilini yuklashda xatolik.",
    passwordLengthError: "Parol kamida 6 ta belgidan iborat bo'lishi kerak.",
    accountCreated: "O'quvchi shaxsiy kabineti yaratildi!",
    accountCreateError: "Kabinet yaratishda xatolik.",
    notFound: "O'quvchi topilmadi.",
    backToStudents: "O'quvchilarga qaytish",
    accountActiveBadge: "Kabinet faol",
    telegramConnectedBadge: "Telegram ulangan",
    telegramConnectBtn: "Telegram ulash",
    telegramModalTitle: "Ota-ona Telegramini ulash",
    telegramModalDesc:
      "Ushbu havolani ota-onaga yuboring. Botga kirib Start tugmasini bosishi bilan davomat, chek va to'lov eslatmalari avtomatik boradi.",
    telegramConnectedDesc:
      "Telegram allaqachon ulangan. Boshqa akkauntga ulash uchun havolani qayta yuborishingiz mumkin.",
    telegramNotConfigured:
      "Serverda TELEGRAM_PARENT_BOT_USERNAME hali sozlanmagan.",
    telegramCopyBtn: "Nusxalash",
    telegramCopied: "Havola nusxalandi!",
    telegramOpenBtn: "Telegramda ochish",
    telegramLinkError: "Telegram havolasini olishda xatolik.",
    createAccountBtn: "Kabinet yaratish",
    sendMessageBtn: "Xabar yuborish",
    noAccountHint: "Xabar yuborish uchun avval o'quvchi kabinetini yarating.",
    kpiTotalCharged: "Jami hisob",
    kpiPaid: "To'langan",
    kpiDebt: "Qarzdorlik",
    kpiAttendance: "Davomat",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} keldi · ${excused} sababli · ${unexcused} sababsiz`,
    tabs: {
      groups: "Guruhlar",
      payments: "To'lovlar",
      charges: "Hisoblar",
      attendance: "Davomat",
    },
    emptyGroups: "Hozircha guruhlarga yozilmagan.",
    emptyPayments: "To'lovlar tarixi bo'sh.",
    emptyCharges: "Hisoblar mavjud emas.",
    emptyAttendance: "Davomat yozuvlari mavjud emas.",
    colGroup: "Guruh",
    colCourse: "Kurs",
    colTeacher: "O'qituvchi",
    colDiscount: "Chegirma",
    colStatus: "Holat",
    colStartDate: "Boshlangan sana",
    colDate: "Sana",
    colType: "Turi",
    colAmount: "Summa",
    colMonth: "Oy",
    colDescription: "Izoh",
    colTime: "Vaqt",
    paymentCash: "Naqd",
    paymentCard: "Karta",
    paymentActive: "Faol",
    paymentCancelled: "Bekor qilingan",
    accountModalTitle: "O'quvchi kabinetini yaratish",
    accountModalDesc: (phone) => `Login: ${phone}`,
    passwordLabel: "Parol",
    passwordPlaceholder: "Kamida 6 ta belgi",
    createBtn: "Yaratish",
    enrollmentStatuses: {
      active: "Faol",
      frozen: "Muzlatilgan",
      left: "Ketgan",
    },
    attendanceStatuses: {
      present: "Keldi",
      absent_excused: "Sababli",
      absent_unexcused: "Sababsiz",
    },
  },
  ru: {
    currency: "сум",
    locale: "ru-RU",
    loadError: "Ошибка при загрузке профиля ученика.",
    passwordLengthError: "Пароль должен содержать минимум 6 символов.",
    accountCreated: "Личный кабинет ученика создан!",
    accountCreateError: "Ошибка при создании кабинета.",
    notFound: "Ученик не найден.",
    backToStudents: "Назад к ученикам",
    accountActiveBadge: "Кабинет активен",
    telegramConnectedBadge: "Telegram подключён",
    telegramConnectBtn: "Подключить Telegram",
    telegramModalTitle: "Подключить Telegram родителя",
    telegramModalDesc:
      "Отправьте эту ссылку родителю. После нажатия Start уведомления о пропусках, чеки и напоминания об оплате будут приходить автоматически.",
    telegramConnectedDesc:
      "Telegram уже подключён. Чтобы привязать другой аккаунт, отправьте ссылку заново.",
    telegramNotConfigured:
      "На сервере ещё не настроен TELEGRAM_PARENT_BOT_USERNAME.",
    telegramCopyBtn: "Копировать",
    telegramCopied: "Ссылка скопирована!",
    telegramOpenBtn: "Открыть в Telegram",
    telegramLinkError: "Не удалось получить ссылку Telegram.",
    createAccountBtn: "Создать кабинет",
    sendMessageBtn: "Отправить сообщение",
    noAccountHint:
      "Сначала создайте кабинет ученика, чтобы отправить сообщение.",
    kpiTotalCharged: "Всего начислено",
    kpiPaid: "Оплачено",
    kpiDebt: "Задолженность",
    kpiAttendance: "Посещаемость",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} был · ${excused} уваж. · ${unexcused} неуваж.`,
    tabs: {
      groups: "Группы",
      payments: "Платежи",
      charges: "Счета",
      attendance: "Посещаемость",
    },
    emptyGroups: "Ученик пока не записан в группы.",
    emptyPayments: "История платежей пуста.",
    emptyCharges: "Счета отсутствуют.",
    emptyAttendance: "Записи посещаемости отсутствуют.",
    colGroup: "Группа",
    colCourse: "Курс",
    colTeacher: "Преподаватель",
    colDiscount: "Скидка",
    colStatus: "Статус",
    colStartDate: "Дата начала",
    colDate: "Дата",
    colType: "Тип",
    colAmount: "Сумма",
    colMonth: "Месяц",
    colDescription: "Примечание",
    colTime: "Время",
    paymentCash: "Наличные",
    paymentCard: "Карта",
    paymentActive: "Активен",
    paymentCancelled: "Отменён",
    accountModalTitle: "Создать кабинет ученика",
    accountModalDesc: (phone) => `Логин: ${phone}`,
    passwordLabel: "Пароль",
    passwordPlaceholder: "Минимум 6 символов",
    createBtn: "Создать",
    enrollmentStatuses: {
      active: "Активный",
      frozen: "Заморожен",
      left: "Выбыл",
    },
    attendanceStatuses: {
      present: "Был",
      absent_excused: "Уваж.",
      absent_unexcused: "Неуваж.",
    },
  },
  en: {
    currency: "UZS",
    locale: "en-US",
    loadError: "Failed to load student profile.",
    passwordLengthError: "Password must be at least 6 characters long.",
    accountCreated: "Student portal account created!",
    accountCreateError: "Failed to create account.",
    notFound: "Student not found.",
    backToStudents: "Back to students",
    accountActiveBadge: "Portal active",
    telegramConnectedBadge: "Telegram linked",
    telegramConnectBtn: "Link Telegram",
    telegramModalTitle: "Link parent Telegram",
    telegramModalDesc:
      "Send this link to the parent. Once they tap Start, absence alerts, payment receipts, and debt reminders will be sent automatically.",
    telegramConnectedDesc:
      "Telegram is already linked. Share this link again to switch to a different account.",
    telegramNotConfigured:
      "TELEGRAM_PARENT_BOT_USERNAME is not configured on the server yet.",
    telegramCopyBtn: "Copy link",
    telegramCopied: "Link copied!",
    telegramOpenBtn: "Open in Telegram",
    telegramLinkError: "Failed to load Telegram link.",
    createAccountBtn: "Create account",
    sendMessageBtn: "Send message",
    noAccountHint: "Create a student portal account first to send a message.",
    kpiTotalCharged: "Total charged",
    kpiPaid: "Paid",
    kpiDebt: "Debt",
    kpiAttendance: "Attendance",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} present · ${excused} excused · ${unexcused} absent`,
    tabs: {
      groups: "Groups",
      payments: "Payments",
      charges: "Charges",
      attendance: "Attendance",
    },
    emptyGroups: "Not enrolled in any groups yet.",
    emptyPayments: "Payment history is empty.",
    emptyCharges: "No charges found.",
    emptyAttendance: "No attendance records found.",
    colGroup: "Group",
    colCourse: "Course",
    colTeacher: "Teacher",
    colDiscount: "Discount",
    colStatus: "Status",
    colStartDate: "Start date",
    colDate: "Date",
    colType: "Type",
    colAmount: "Amount",
    colMonth: "Month",
    colDescription: "Note",
    colTime: "Time",
    paymentCash: "Cash",
    paymentCard: "Card",
    paymentActive: "Active",
    paymentCancelled: "Cancelled",
    accountModalTitle: "Create student portal account",
    accountModalDesc: (phone) => `Login: ${phone}`,
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    createBtn: "Create",
    enrollmentStatuses: {
      active: "Active",
      frozen: "Frozen",
      left: "Left",
    },
    attendanceStatuses: {
      present: "Present",
      absent_excused: "Excused",
      absent_unexcused: "Absent",
    },
  },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canCreateAccount = user?.role === "director" || user?.role === "admin";
  const canSendMessage =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "accountant" ||
    user?.role === "teacher";

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>("groups");

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [aiReportOpen, setAiReportOpen] = useState(false);

  const [telegramInfo, setTelegramInfo] = useState<TelegramLinkInfo | null>(
    null,
  );
  const [telegramModalOpen, setTelegramModalOpen] = useState(false);
  const [loadingTelegram, setLoadingTelegram] = useState(false);
  const [copiedTelegram, setCopiedTelegram] = useState(false);

  const formatMoney = useCallback(
    (value: string | number): string => {
      const num = Number(value || 0);
      return `${num.toLocaleString(c.locale)} ${c.currency}`;
    },
    [c.currency, c.locale],
  );

  const loadTelegramInfo = useCallback(async () => {
    if (!id || !canCreateAccount) return;
    try {
      const res = await apiClient.get<TelegramLinkInfo>(
        `/students/${id}/telegram-link/`,
      );
      setTelegramInfo(res.data);
    } catch {
      // silent if backend endpoint isn't deployed yet
    }
  }, [id, canCreateAccount]);

  const loadProfile = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await academicsApi.getStudentProfile(id);
      setProfile(data);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [id, c.loadError]);

  useEffect(() => {
    void loadProfile();
    void loadTelegramInfo();
  }, [loadProfile, loadTelegramInfo]);

  const handleOpenTelegramModal = async () => {
    setTelegramModalOpen(true);
    setCopiedTelegram(false);
    if (!id) return;
    setLoadingTelegram(true);
    try {
      const res = await apiClient.get<TelegramLinkInfo>(
        `/students/${id}/telegram-link/`,
      );
      setTelegramInfo(res.data);
    } catch {
      toast.error(c.telegramLinkError);
    } finally {
      setLoadingTelegram(false);
    }
  };

  const handleCopyTelegramLink = async () => {
    if (!telegramInfo?.connect_url) return;
    try {
      await navigator.clipboard.writeText(telegramInfo.connect_url);
      setCopiedTelegram(true);
      toast.success(c.telegramCopied);
      setTimeout(() => setCopiedTelegram(false), 2000);
    } catch {
      toast.error(c.telegramLinkError);
    }
  };

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || password.length < 6) {
      toast.error(c.passwordLengthError);
      return;
    }
    setCreatingAccount(true);
    try {
      await academicsApi.createStudentAccount(id, password);
      toast.success(c.accountCreated);
      setAccountModalOpen(false);
      setPassword("");
      await loadProfile();
    } catch (err) {
      const axiosErr = err as AxiosError<Record<string, string | string[]>>;
      const data = axiosErr.response?.data;
      const firstVal = data ? Object.values(data)[0] : undefined;
      toast.error(
        Array.isArray(firstVal)
          ? String(firstVal[0])
          : firstVal
            ? String(firstVal)
            : c.accountCreateError,
      );
    } finally {
      setCreatingAccount(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/[0.08]" />
        <div className="glass-card h-28 animate-pulse rounded-[28px]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="glass-card h-28 animate-pulse rounded-[24px]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <Card className="glass-card rounded-[28px] p-12 text-center">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {c.notFound}
        </p>
        <Link
          to="/students"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {c.backToStudents}
        </Link>
      </Card>
    );
  }

  const { student, enrollments, finance, attendance } = profile;
  const debtValue = Number.parseFloat(finance.debt);
  const attendanceNum = Number(attendance.attendance_rate) || 0;

  const tabs: { key: ProfileTab; label: string; count: number }[] = [
    { key: "groups", label: c.tabs.groups, count: enrollments.length },
    { key: "payments", label: c.tabs.payments, count: finance.payments.length },
    { key: "charges", label: c.tabs.charges, count: finance.charges.length },
    {
      key: "attendance",
      label: c.tabs.attendance,
      count: attendance.total_lessons,
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {c.backToStudents}
      </Link>

      {/* Hero Header */}
      <Card className="glass-card rounded-[28px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-extrabold text-white shadow-lg shadow-slate-900/15 dark:bg-white dark:text-slate-950">
              {getInitials(student.full_name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {student.full_name}
                </h2>
                {student.branch_name && (
                  <Badge variant="default">
                    <Building2 className="h-3 w-3" />
                    {student.branch_name}
                  </Badge>
                )}
                {profile.has_account && (
                  <Badge variant="success" dot>
                    {c.accountActiveBadge}
                  </Badge>
                )}
                {telegramInfo?.connected && (
                  <Badge variant="info" dot>
                    {c.telegramConnectedBadge}
                  </Badge>
                )}
              </div>
              <a
                href={`tel:${student.phone_number}`}
                className="mt-1.5 inline-flex items-center gap-1.5 tabular-nums text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                {formatUzPhone(student.phone_number)}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canCreateAccount && (
              <Button
                variant="secondary"
                className="rounded-full"
                onClick={() => void handleOpenTelegramModal()}
              >
                <MessageCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                {c.telegramConnectBtn}
              </Button>
            )}
            {canSendMessage && (
              <Button
                variant="secondary"
                className="rounded-full"
                onClick={() => setAiReportOpen(true)}
              >
                <Sparkles className="text-theme h-4 w-4" />
                AI Xulosa
              </Button>
            )}
            {canSendMessage && (
              <Button
                variant={
                  canCreateAccount && !profile.has_account
                    ? "secondary"
                    : "primary"
                }
                className="rounded-full"
                disabled={!profile.has_account}
                title={!profile.has_account ? c.noAccountHint : undefined}
                onClick={() => setNotifyModalOpen(true)}
              >
                <Send className="h-4 w-4" />
                {c.sendMessageBtn}
              </Button>
            )}
            {canCreateAccount && !profile.has_account && (
              <Button
                className="rounded-full"
                onClick={() => setAccountModalOpen(true)}
              >
                <KeyRound className="h-4 w-4" />
                {c.createAccountBtn}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="glass-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {c.kpiTotalCharged}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <p className="font-num mt-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {formatMoney(finance.total_charged)}
          </p>
        </Card>

        <Card className="glass-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {c.kpiPaid}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <p className="font-num mt-3 text-xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatMoney(finance.total_paid)}
          </p>
        </Card>

        <Card className="glass-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {c.kpiDebt}
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full ${
                debtValue > 0
                  ? "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400"
                  : "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`font-num mt-3 text-xl font-extrabold tracking-tight ${
              debtValue > 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {formatMoney(finance.debt)}
          </p>
        </Card>

        <Card className="glass-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {c.kpiAttendance}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="font-num mt-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {attendance.attendance_rate}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.1]">
            <div
              className="h-full rounded-full bg-slate-900 transition-all duration-500 dark:bg-white"
              style={{ width: `${Math.min(attendanceNum, 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {c.attendanceBreakdown(
              attendance.present,
              attendance.absent_excused,
              attendance.absent_unexcused,
            )}
          </p>
        </Card>
      </div>

      {/* Tabs & Tables */}
      <Card className="glass-card overflow-hidden rounded-[26px]">
        <div className="flex overflow-x-auto border-b border-slate-900/[0.06] px-5 py-3.5 dark:border-white/[0.07]">
          <div className="inline-flex gap-1 rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.04]">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-num rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-950"
                        : "bg-slate-900/[0.06] text-slate-600 dark:bg-white/[0.1] dark:text-slate-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "groups" &&
            (enrollments.length === 0 ? (
              <div className="flex flex-col items-center py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.07] dark:text-slate-500">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {c.emptyGroups}
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-6 py-3.5">{c.colGroup}</th>
                    <th className="px-6 py-3.5">{c.colCourse}</th>
                    <th className="px-6 py-3.5">{c.colTeacher}</th>
                    <th className="px-6 py-3.5">{c.colDiscount}</th>
                    <th className="px-6 py-3.5">{c.colStatus}</th>
                    <th className="px-6 py-3.5">{c.colStartDate}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {enrollments.map((enr) => (
                    <tr
                      key={enr.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-white">
                        {enr.group_title}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant="info">{enr.course_title}</Badge>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {enr.teacher_name}
                      </td>
                      <td className="font-num px-6 py-3.5 font-medium text-slate-600 dark:text-slate-300">
                        {Number.parseFloat(enr.discount) > 0
                          ? formatMoney(enr.discount)
                          : "—"}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={ENROLLMENT_BADGE[enr.status]} dot>
                          {c.enrollmentStatuses[enr.status]}
                        </Badge>
                      </td>
                      <td className="font-num px-6 py-3.5 text-slate-500 dark:text-slate-400">
                        {enr.start_date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "payments" &&
            (finance.payments.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                {c.emptyPayments}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-6 py-3.5">{c.colDate}</th>
                    <th className="px-6 py-3.5">{c.colGroup}</th>
                    <th className="px-6 py-3.5">{c.colType}</th>
                    <th className="px-6 py-3.5">{c.colAmount}</th>
                    <th className="px-6 py-3.5">{c.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {finance.payments.map((pay) => (
                    <tr
                      key={pay.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="font-num px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {pay.payment_date}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {pay.group_title}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          {pay.payment_type === "cash" ? (
                            <Banknote className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <CreditCard className="h-4 w-4 text-blue-500" />
                          )}
                          {pay.payment_type === "cash"
                            ? c.paymentCash
                            : c.paymentCard}
                        </span>
                      </td>
                      <td className="font-num px-6 py-3.5 font-bold text-slate-900 dark:text-white">
                        {formatMoney(pay.amount)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            pay.status === "active" ? "success" : "danger"
                          }
                          dot
                        >
                          {pay.status === "active"
                            ? c.paymentActive
                            : c.paymentCancelled}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "charges" &&
            (finance.charges.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                {c.emptyCharges}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-6 py-3.5">{c.colMonth}</th>
                    <th className="px-6 py-3.5">{c.colGroup}</th>
                    <th className="px-6 py-3.5">{c.colAmount}</th>
                    <th className="px-6 py-3.5">{c.colDescription}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {finance.charges.map((ch) => (
                    <tr
                      key={ch.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-6 py-3.5">
                        <Badge variant="info">{ch.for_month}</Badge>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {ch.group_title}
                      </td>
                      <td className="font-num px-6 py-3.5 font-bold text-slate-900 dark:text-white">
                        {formatMoney(ch.amount)}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">
                        {ch.description || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "attendance" &&
            (attendance.records.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                {c.emptyAttendance}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-6 py-3.5">{c.colDate}</th>
                    <th className="px-6 py-3.5">{c.colTime}</th>
                    <th className="px-6 py-3.5">{c.colGroup}</th>
                    <th className="px-6 py-3.5">{c.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {attendance.records.map((rec) => (
                    <tr
                      key={rec.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="font-num px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                        {rec.lesson_date}
                      </td>
                      <td className="font-num px-6 py-3.5 text-slate-500 dark:text-slate-400">
                        {rec.start_time.slice(0, 5)} –{" "}
                        {rec.end_time.slice(0, 5)}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {rec.group_title}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={ATTENDANCE_VARIANT[rec.status]} dot>
                          {c.attendanceStatuses[rec.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
        </div>
      </Card>

      {/* Telegram Link Modal */}
      <Modal
        open={telegramModalOpen}
        onClose={() => setTelegramModalOpen(false)}
        title={c.telegramModalTitle}
        description={
          telegramInfo?.connected
            ? c.telegramConnectedDesc
            : c.telegramModalDesc
        }
      >
        {loadingTelegram ? (
          <div className="h-12 animate-pulse rounded-full bg-slate-200/70 dark:bg-white/[0.08]" />
        ) : telegramInfo?.connect_url ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 p-1.5 pl-4 dark:border-white/[0.1] dark:bg-white/[0.05]">
              <input
                type="text"
                readOnly
                value={telegramInfo.connect_url}
                className="min-w-0 flex-1 bg-transparent text-xs font-medium text-slate-700 outline-none dark:text-slate-200"
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="rounded-full"
                onClick={() => void handleCopyTelegramLink()}
              >
                {copiedTelegram ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {c.telegramCopyBtn}
              </Button>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                className="rounded-full"
                onClick={() => setTelegramModalOpen(false)}
              >
                {t.common.cancel}
              </Button>
              <a
                href={telegramInfo.connect_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                <ExternalLink className="h-4 w-4" />
                {c.telegramOpenBtn}
              </a>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs font-medium text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/15 dark:text-amber-300">
            {c.telegramNotConfigured}
          </p>
        )}
      </Modal>

      {/* Create Student Account Modal */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title={c.accountModalTitle}
        description={c.accountModalDesc(formatUzPhone(student.phone_number))}
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <Input
            id="student-account-password"
            label={c.passwordLabel}
            type="password"
            placeholder={c.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setAccountModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={creatingAccount}
              className="rounded-full"
            >
              {c.createBtn}
            </Button>
          </div>
        </form>
      </Modal>

      <SendNotificationModal
        open={notifyModalOpen}
        onClose={() => setNotifyModalOpen(false)}
        defaultTarget="student"
        defaultStudentId={student.id}
      />

      <ParentMonthlyReportModal
        open={aiReportOpen}
        onClose={() => setAiReportOpen(false)}
        studentId={student.id}
        studentName={student.full_name}
        isTelegramConnected={Boolean(telegramInfo?.connected)}
      />
    </div>
  );
}
