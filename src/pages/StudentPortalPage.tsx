import {
  Banknote,
  Building2,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  Phone,
  Receipt,
  Sparkles,
  Trophy,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import {
  gamificationApi,
  type MyGamificationStatsResponse,
} from "@/api/gamification.api";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { EnrollmentStatus } from "@/types/academics";
import type { AttendanceStatus } from "@/types/attendance";
import type { StudentProfile } from "@/types/studentProfile";

type PortalTab = "groups" | "payments" | "charges" | "attendance" | "points";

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

interface StudentPortalCopy {
  currency: string;
  locale: string;
  loadError: string;
  notFound: string;
  contactAdmin: string;
  kpiTotalCharged: string;
  kpiPaid: string;
  kpiDebt: string;
  kpiAttendance: string;
  attendanceBreakdown: (
    present: number,
    excused: number,
    unexcused: number,
  ) => string;
  pointsMonthLabel: string;
  pointsAllLabel: string;
  rankMonthLabel: string;
  rankAllLabel: string;
  pointsUnit: string;
  tabs: Record<PortalTab, string>;
  emptyGroups: string;
  emptyPayments: string;
  emptyCharges: string;
  emptyAttendance: string;
  emptyPoints: string;
  colGroup: string;
  colCourse: string;
  colTeacher: string;
  colStatus: string;
  colStartDate: string;
  colDate: string;
  colType: string;
  colAmount: string;
  colMonth: string;
  colDescription: string;
  colTime: string;
  colReason: string;
  colPoints: string;
  paymentCash: string;
  paymentCard: string;
  paymentActive: string;
  paymentCancelled: string;
  enrollmentStatuses: Record<EnrollmentStatus, string>;
  attendanceStatuses: Record<AttendanceStatus, string>;
}

const COPY: Record<Lang, StudentPortalCopy> = {
  uz: {
    currency: "so'm",
    locale: "uz-UZ",
    loadError: "Shaxsiy profilni yuklashda xatolik.",
    notFound: "Profil ma'lumotlari topilmadi.",
    contactAdmin: "Administratorga murojaat qiling.",
    kpiTotalCharged: "Jami hisob",
    kpiPaid: "To'langan",
    kpiDebt: "Qarzdorlik",
    kpiAttendance: "Davomat",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} keldi · ${excused} sababli · ${unexcused} sababsiz`,
    pointsMonthLabel: "Shu oydagi ball",
    pointsAllLabel: "Umumiy ball",
    rankMonthLabel: "Oylik o'rin",
    rankAllLabel: "Umumiy o'rin",
    pointsUnit: "ball",
    tabs: {
      groups: "Guruhlarim",
      payments: "To'lovlarim",
      charges: "Hisoblar",
      attendance: "Davomatim",
      points: "Ballarim",
    },
    emptyGroups: "Hozircha guruhlarga yozilmagansiz.",
    emptyPayments: "To'lovlar tarixi bo'sh.",
    emptyCharges: "Hisoblar mavjud emas.",
    emptyAttendance: "Davomat yozuvlari mavjud emas.",
    emptyPoints: "Hozircha ballar tarixi bo'sh.",
    colGroup: "Guruh",
    colCourse: "Kurs",
    colTeacher: "O'qituvchi",
    colStatus: "Holat",
    colStartDate: "Boshlangan sana",
    colDate: "Sana",
    colType: "Turi",
    colAmount: "Summa",
    colMonth: "Oy",
    colDescription: "Izoh",
    colTime: "Vaqt",
    colReason: "Sabab",
    colPoints: "Ball",
    paymentCash: "Naqd",
    paymentCard: "Karta",
    paymentActive: "Faol",
    paymentCancelled: "Bekor qilingan",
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
    loadError: "Ошибка при загрузке личного профиля.",
    notFound: "Данные профиля не найдены.",
    contactAdmin: "Обратитесь к администратору.",
    kpiTotalCharged: "Всего начислено",
    kpiPaid: "Оплачено",
    kpiDebt: "Задолженность",
    kpiAttendance: "Посещаемость",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} был · ${excused} уваж. · ${unexcused} неуваж.`,
    pointsMonthLabel: "Баллы за месяц",
    pointsAllLabel: "Всего баллов",
    rankMonthLabel: "Место за месяц",
    rankAllLabel: "Общее место",
    pointsUnit: "баллов",
    tabs: {
      groups: "Мои группы",
      payments: "Мои платежи",
      charges: "Счета",
      attendance: "Моя посещаемость",
      points: "Мои баллы",
    },
    emptyGroups: "Вы пока не записаны в группы.",
    emptyPayments: "История платежей пуста.",
    emptyCharges: "Счета отсутствуют.",
    emptyAttendance: "Записи посещаемости отсутствуют.",
    emptyPoints: "История баллов пока пуста.",
    colGroup: "Группа",
    colCourse: "Курс",
    colTeacher: "Преподаватель",
    colStatus: "Статус",
    colStartDate: "Дата начала",
    colDate: "Дата",
    colType: "Тип",
    colAmount: "Сумма",
    colMonth: "Месяц",
    colDescription: "Примечание",
    colTime: "Время",
    colReason: "Причина",
    colPoints: "Баллы",
    paymentCash: "Наличные",
    paymentCard: "Карта",
    paymentActive: "Активен",
    paymentCancelled: "Отменён",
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
    loadError: "Failed to load your profile.",
    notFound: "Profile data not found.",
    contactAdmin: "Please contact an administrator.",
    kpiTotalCharged: "Total charged",
    kpiPaid: "Paid",
    kpiDebt: "Debt",
    kpiAttendance: "Attendance",
    attendanceBreakdown: (present, excused, unexcused) =>
      `${present} present · ${excused} excused · ${unexcused} absent`,
    pointsMonthLabel: "This month",
    pointsAllLabel: "Total points",
    rankMonthLabel: "Monthly rank",
    rankAllLabel: "Overall rank",
    pointsUnit: "pts",
    tabs: {
      groups: "My groups",
      payments: "My payments",
      charges: "Charges",
      attendance: "My attendance",
      points: "My points",
    },
    emptyGroups: "You are not enrolled in any groups yet.",
    emptyPayments: "Payment history is empty.",
    emptyCharges: "No charges found.",
    emptyAttendance: "No attendance records found.",
    emptyPoints: "No point history yet.",
    colGroup: "Group",
    colCourse: "Course",
    colTeacher: "Teacher",
    colStatus: "Status",
    colStartDate: "Start date",
    colDate: "Date",
    colType: "Type",
    colAmount: "Amount",
    colMonth: "Month",
    colDescription: "Note",
    colTime: "Time",
    colReason: "Reason",
    colPoints: "Points",
    paymentCash: "Cash",
    paymentCard: "Card",
    paymentActive: "Active",
    paymentCancelled: "Cancelled",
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

export function StudentPortalPage() {
  const { lang } = useLanguage();
  const c = COPY[lang];

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [pointStats, setPointStats] =
    useState<MyGamificationStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<PortalTab>("groups");

  const formatMoney = useCallback(
    (value: string | number): string => {
      const num = Number(value || 0);
      return `${num.toLocaleString(c.locale)} ${c.currency}`;
    },
    [c.currency, c.locale],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      academicsApi.getMyStudentProfile(),
      gamificationApi.getMyStats().catch(() => null),
    ])
      .then(([profileData, statsData]) => {
        if (!cancelled) {
          setProfile(profileData);
          setPointStats(statsData);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error(c.loadError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [c.loadError]);

  if (loading) {
    return (
      <div className="space-y-4">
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
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {c.contactAdmin}
        </p>
      </Card>
    );
  }

  const { student, enrollments, finance, attendance } = profile;
  const debtValue = Number.parseFloat(finance.debt);
  const attendanceNum = Number(attendance.attendance_rate) || 0;
  const recentPoints = pointStats?.recent_transactions ?? [];

  const tabs: { key: PortalTab; label: string; count: number }[] = [
    { key: "groups", label: c.tabs.groups, count: enrollments.length },
    { key: "payments", label: c.tabs.payments, count: finance.payments.length },
    { key: "charges", label: c.tabs.charges, count: finance.charges.length },
    {
      key: "attendance",
      label: c.tabs.attendance,
      count: attendance.total_lessons,
    },
    { key: "points", label: c.tabs.points, count: recentPoints.length },
  ];

  return (
    <div className="space-y-6">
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
              </div>
              <a
                href={`tel:${student.phone_number}`}
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium tabular-nums text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                {student.phone_number}
              </a>
            </div>
          </div>

          {pointStats && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 dark:border-amber-400/20 dark:bg-amber-500/15">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
                  <Trophy className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    {c.pointsMonthLabel}
                  </p>
                  <p className="font-num text-sm font-extrabold text-slate-900 dark:text-white">
                    {pointStats.month_total} {c.pointsUnit}
                    {pointStats.month_rank
                      ? ` · #${pointStats.month_rank}`
                      : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/60 px-4 py-2.5 dark:border-white/[0.1] dark:bg-white/[0.05]">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-700 dark:bg-white/[0.1] dark:text-slate-200">
                  <Sparkles className="text-theme h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {c.pointsAllLabel}
                  </p>
                  <p className="font-num text-sm font-extrabold text-slate-900 dark:text-white">
                    {pointStats.all_time_total} {c.pointsUnit}
                    {pointStats.all_time_rank
                      ? ` · #${pointStats.all_time_rank}`
                      : ""}
                  </p>
                </div>
              </div>
            </div>
          )}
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

          {activeTab === "points" &&
            (recentPoints.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
                {c.emptyPoints}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-6 py-3.5">{c.colDate}</th>
                    <th className="px-6 py-3.5">{c.colReason}</th>
                    <th className="px-6 py-3.5">{c.colGroup}</th>
                    <th className="px-6 py-3.5">{c.colDescription}</th>
                    <th className="px-6 py-3.5 text-right">{c.colPoints}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {recentPoints.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="font-num px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {tx.created_at.slice(0, 10)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={tx.points >= 0 ? "success" : "danger"}>
                          {tx.reason_label}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                        {tx.group_title || "—"}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">
                        {tx.note || "—"}
                      </td>
                      <td
                        className={`font-num px-6 py-3.5 text-right font-bold ${
                          tx.points >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {tx.points > 0 ? `+${tx.points}` : tx.points}{" "}
                        {c.pointsUnit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
        </div>
      </Card>
    </div>
  );
}
