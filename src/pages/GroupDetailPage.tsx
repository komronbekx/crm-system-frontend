import {
  ArrowLeft,
  Building2,
  Calendar,
  CalendarCheck,
  GraduationCap,
  Phone,
  Send,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { AwardPointsModal } from "@/components/gamification/AwardPointsModal";
import { LeaderboardCard } from "@/components/gamification/LeaderboardCard";
import { SendNotificationModal } from "@/components/layout/SendNotificationModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { EnrollmentStatus } from "@/types/academics";
import type { GroupDetail } from "@/types/groupDetail";

type GroupTab = "students" | "lessons";

const STATUS_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
};

interface GroupDetailCopy {
  currency: string;
  locale: string;
  loadError: string;
  notFound: string;
  backToGroups: string;
  teacherLabel: string;
  sendMessageBtn: string;
  goToAttendance: string;
  kpiStudents: string;
  kpiTotalSuffix: (total: number) => string;
  kpiDebt: string;
  kpiLessons: string;
  kpiLessonCount: (count: number) => string;
  kpiAttendance: string;
  tabStudents: string;
  tabLessons: string;
  emptyStudents: string;
  emptyLessons: string;
  colFullName: string;
  colPhone: string;
  colStatus: string;
  colPaid: string;
  colDebt: string;
  colPoints: string;
  awardBtn: string;
  colDate: string;
  colTime: string;
  colPresent: string;
  colAbsent: string;
  colRate: string;
  statuses: Record<EnrollmentStatus, string>;
}

const COPY: Record<Lang, GroupDetailCopy> = {
  uz: {
    currency: "so'm",
    locale: "uz-UZ",
    loadError: "Guruh ma'lumotlarini yuklashda xatolik.",
    notFound: "Guruh topilmadi.",
    backToGroups: "Guruhlarga qaytish",
    teacherLabel: "O'qituvchi:",
    sendMessageBtn: "Xabar yuborish",
    goToAttendance: "Davomatga o'tish",
    kpiStudents: "O'quvchilar",
    kpiTotalSuffix: (total) => `/ ${total} jami`,
    kpiDebt: "Guruh qarzi",
    kpiLessons: "O'tilgan darslar",
    kpiLessonCount: (count) => `${count} ta`,
    kpiAttendance: "O'rtacha davomat",
    tabStudents: "O'quvchilar",
    tabLessons: "Darslar",
    emptyStudents: "Bu guruhda hali o'quvchilar yo'q.",
    emptyLessons: "Hozircha darslar o'tilmagan.",
    colFullName: "F.I.O",
    colPhone: "Telefon",
    colStatus: "Holat",
    colPaid: "To'langan",
    colDebt: "Qarz",
    colPoints: "Ball",
    awardBtn: "Ball",
    colDate: "Sana",
    colTime: "Vaqt",
    colPresent: "Kelganlar",
    colAbsent: "Kelmaganlar",
    colRate: "Nisbat",
    statuses: {
      active: "Faol",
      frozen: "Muzlatilgan",
      left: "Chiqib ketgan",
    },
  },
  ru: {
    currency: "сум",
    locale: "ru-RU",
    loadError: "Ошибка при загрузке данных группы.",
    notFound: "Группа не найдена.",
    backToGroups: "Назад к группам",
    teacherLabel: "Преподаватель:",
    sendMessageBtn: "Отправить сообщение",
    goToAttendance: "Перейти к посещаемости",
    kpiStudents: "Ученики",
    kpiTotalSuffix: (total) => `/ ${total} всего`,
    kpiDebt: "Долг группы",
    kpiLessons: "Проведённые уроки",
    kpiLessonCount: (count) => `${count}`,
    kpiAttendance: "Средняя посещаемость",
    tabStudents: "Ученики",
    tabLessons: "Уроки",
    emptyStudents: "В этой группе пока нет учеников.",
    emptyLessons: "Уроки ещё не проводились.",
    colFullName: "Ф.И.О",
    colPhone: "Телефон",
    colStatus: "Статус",
    colPaid: "Оплачено",
    colDebt: "Долг",
    colPoints: "Баллы",
    awardBtn: "Балл",
    colDate: "Дата",
    colTime: "Время",
    colPresent: "Присутствовали",
    colAbsent: "Отсутствовали",
    colRate: "Доля",
    statuses: {
      active: "Активный",
      frozen: "Заморожен",
      left: "Выбыл",
    },
  },
  en: {
    currency: "UZS",
    locale: "en-US",
    loadError: "Failed to load group details.",
    notFound: "Group not found.",
    backToGroups: "Back to groups",
    teacherLabel: "Teacher:",
    sendMessageBtn: "Send message",
    goToAttendance: "Go to attendance",
    kpiStudents: "Students",
    kpiTotalSuffix: (total) => `/ ${total} total`,
    kpiDebt: "Group debt",
    kpiLessons: "Lessons held",
    kpiLessonCount: (count) => `${count}`,
    kpiAttendance: "Avg. attendance",
    tabStudents: "Students",
    tabLessons: "Lessons",
    emptyStudents: "No students in this group yet.",
    emptyLessons: "No lessons held yet.",
    colFullName: "Full name",
    colPhone: "Phone",
    colStatus: "Status",
    colPaid: "Paid",
    colDebt: "Debt",
    colPoints: "Points",
    awardBtn: "Points",
    colDate: "Date",
    colTime: "Time",
    colPresent: "Present",
    colAbsent: "Absent",
    colRate: "Rate",
    statuses: {
      active: "Active",
      frozen: "Frozen",
      left: "Left",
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

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const c = COPY[lang];

  const canSendMessage =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "accountant" ||
    user?.role === "teacher";

  const canAwardPoints =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "teacher";

  const [detail, setDetail] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<GroupTab>("students");
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  const [pointsRefreshKey, setPointsRefreshKey] = useState(0);
  const [awardTarget, setAwardTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const formatMoney = useCallback(
    (value: string | number): string => {
      const num = Number(value || 0);
      return `${num.toLocaleString(c.locale)} ${c.currency}`;
    },
    [c.currency, c.locale],
  );

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    academicsApi
      .getGroupDetail(id)
      .then((data) => {
        if (!cancelled) setDetail(data);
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
  }, [id, c.loadError]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-full bg-slate-900/[0.06] dark:bg-white/[0.06]" />
        <div className="h-28 animate-pulse rounded-[26px] bg-slate-900/[0.05] dark:bg-white/[0.05]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-[26px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <Card className="p-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
          <GraduationCap className="h-6 w-6" />
        </div>
        <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
          {c.notFound}
        </p>
        <Link
          to="/groups"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/75 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-white hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {c.backToGroups}
        </Link>
      </Card>
    );
  }

  const { group, summary, students, lessons } = detail;
  const totalDebtVal = Number.parseFloat(summary.total_debt);
  const attendanceNum = Number(summary.attendance_rate) || 0;

  return (
    <div className="space-y-6">
      <Link
        to="/groups"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {c.backToGroups}
      </Link>

      {/* Hero Header */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {group.title}
                </h2>
                <Badge variant="info" dot>
                  {group.course_title}
                </Badge>
                {group.branch_name && (
                  <Badge variant="default">
                    <Building2 className="h-3 w-3" />
                    {group.branch_name}
                  </Badge>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {c.teacherLabel}{" "}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {group.teacher_name}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canSendMessage && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setNotifyModalOpen(true)}
              >
                <Send className="h-4 w-4" />
                {c.sendMessageBtn}
              </Button>
            )}
            <Link
              to="/attendance"
              className="btn-obsidian inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.45)] transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <CalendarCheck className="h-4 w-4" />
              {c.goToAttendance}
            </Link>
          </div>
        </div>
      </Card>

      {/* Bento KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiStudents}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {summary.active_count}{" "}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              {c.kpiTotalSuffix(summary.student_count)}
            </span>
          </p>
        </Card>

        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiDebt}
            </span>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${
                totalDebtVal > 0
                  ? "bg-rose-500/12 text-rose-700 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300"
                  : "bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300"
              }`}
            >
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </div>
          <p
            className={`font-num mt-3 text-xl font-bold tracking-tight ${
              totalDebtVal > 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {formatMoney(summary.total_debt)}
          </p>
        </Card>

        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiLessons}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/12 text-violet-700 ring-1 ring-inset ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-300">
              <Calendar className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {c.kpiLessonCount(summary.lesson_count)}
          </p>
        </Card>

        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiAttendance}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300">
              <CalendarCheck className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {summary.attendance_rate}%
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-emerald-500/15">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(attendanceNum, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Top-3 Leaderboard */}
      <LeaderboardCard groupId={group.id} refreshKey={pointsRefreshKey} />

      {/* Tabs & Tables */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-900/[0.06] px-5 py-3.5 dark:border-white/[0.08]">
          <div className="inline-flex rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
            <button
              type="button"
              onClick={() => setActiveTab("students")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-150 ${
                activeTab === "students"
                  ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {c.tabStudents}
              <span
                className={`font-num rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === "students"
                    ? "bg-white/20 text-white dark:bg-slate-900/12 dark:text-slate-950"
                    : "bg-slate-900/[0.07] text-slate-600 dark:bg-white/[0.09] dark:text-slate-300"
                }`}
              >
                {students.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("lessons")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-150 ${
                activeTab === "lessons"
                  ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {c.tabLessons}
              <span
                className={`font-num rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === "lessons"
                    ? "bg-white/20 text-white dark:bg-slate-900/12 dark:text-slate-950"
                    : "bg-slate-900/[0.07] text-slate-600 dark:bg-white/[0.09] dark:text-slate-300"
                }`}
              >
                {lessons.length}
              </span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "students" ? (
            students.length === 0 ? (
              <p className="py-14 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
                {c.emptyStudents}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                    <th className="px-6 py-4">{c.colFullName}</th>
                    <th className="px-6 py-4">{c.colPhone}</th>
                    <th className="px-6 py-4">{c.colStatus}</th>
                    <th className="px-6 py-4">{c.colPaid}</th>
                    <th className="px-6 py-4 text-right">{c.colDebt}</th>
                    {canAwardPoints && (
                      <th className="px-6 py-4 text-right">{c.colPoints}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                  {students.map((st) => {
                    const debtVal = Number.parseFloat(st.debt);
                    return (
                      <tr
                        key={st.enrollment_id}
                        className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                      >
                        <td className="px-6 py-3.5">
                          <Link
                            to={`/students/${st.student_id}`}
                            className="flex items-center gap-3"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.07] text-[11px] font-bold text-slate-800 dark:bg-white/[0.1] dark:text-white">
                              {getInitials(st.student_name)}
                            </div>
                            <span className="font-semibold text-slate-900 transition-opacity hover:opacity-70 dark:text-white">
                              {st.student_name}
                            </span>
                          </Link>
                        </td>
                        <td className="px-6 py-3.5">
                          <a
                            href={`tel:${st.phone_number}`}
                            className="font-num inline-flex items-center gap-1.5 text-slate-600 transition-opacity hover:opacity-70 dark:text-slate-300"
                          >
                            <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                            {st.phone_number}
                          </a>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={STATUS_BADGE[st.status]} dot>
                            {c.statuses[st.status]}
                          </Badge>
                        </td>
                        <td className="font-num px-6 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatMoney(st.total_paid)}
                        </td>
                        <td
                          className={`font-num px-6 py-3.5 text-right font-bold ${
                            debtVal > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {formatMoney(st.debt)}
                        </td>
                        {canAwardPoints && (
                          <td className="px-6 py-3.5 text-right">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                setAwardTarget({
                                  id: st.student_id,
                                  name: st.student_name,
                                })
                              }
                            >
                              <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-900 dark:text-white" />
                              {c.awardBtn}
                            </Button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )
          ) : lessons.length === 0 ? (
            <p className="py-14 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
              {c.emptyLessons}
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                  <th className="px-6 py-4">{c.colDate}</th>
                  <th className="px-6 py-4">{c.colTime}</th>
                  <th className="px-6 py-4">{c.colPresent}</th>
                  <th className="px-6 py-4">{c.colAbsent}</th>
                  <th className="w-44 px-6 py-4">{c.colRate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {lessons.map((lesson) => {
                  const totalMarked =
                    lesson.present_count + lesson.absent_count;
                  const pct =
                    totalMarked > 0
                      ? Math.round((lesson.present_count / totalMarked) * 100)
                      : 0;
                  return (
                    <tr
                      key={lesson.id}
                      className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                    >
                      <td className="font-num px-6 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {lesson.lesson_date}
                      </td>
                      <td className="font-num px-6 py-3.5 font-medium text-slate-500 dark:text-slate-400">
                        {lesson.start_time.slice(0, 5)} –{" "}
                        {lesson.end_time.slice(0, 5)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant="success" dot>
                          <span className="font-num">
                            {lesson.present_count}
                          </span>
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            lesson.absent_count > 0 ? "warning" : "default"
                          }
                          dot={lesson.absent_count > 0}
                        >
                          <span className="font-num">
                            {lesson.absent_count}
                          </span>
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-num w-9 text-right text-xs font-bold text-slate-700 dark:text-slate-200">
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <SendNotificationModal
        open={notifyModalOpen}
        onClose={() => setNotifyModalOpen(false)}
        defaultTarget="group"
        defaultGroupId={group.id}
      />

      {awardTarget && (
        <AwardPointsModal
          open={true}
          onClose={() => setAwardTarget(null)}
          studentId={awardTarget.id}
          studentName={awardTarget.name}
          groupId={group.id}
          onSuccess={() => setPointsRefreshKey((k) => k + 1)}
        />
      )}
    </div>
  );
}
