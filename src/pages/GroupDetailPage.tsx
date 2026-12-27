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
        <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <Card className="p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <GraduationCap className="h-7 w-7" />
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-700">
          {c.notFound}
        </p>
        <Link
          to="/groups"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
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
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:border-slate-300 hover:text-blue-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {c.backToGroups}
      </Link>

      {/* Hero Header */}
      <Card className="relative overflow-hidden p-6">
        <div className="bg-theme-gradient absolute inset-x-0 top-0 h-[3px]" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-theme-gradient-br shadow-theme flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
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
              <p className="mt-1.5 text-sm text-slate-500">
                {c.teacherLabel}{" "}
                <span className="font-semibold text-slate-700">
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
              className="bg-theme-gradient shadow-theme inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-105"
            >
              <CalendarCheck className="h-4 w-4" />
              {c.goToAttendance}
            </Link>
          </div>
        </div>
      </Card>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiStudents}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/60">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
            {summary.active_count}{" "}
            <span className="text-sm font-medium text-slate-400">
              {c.kpiTotalSuffix(summary.student_count)}
            </span>
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div
            className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${
              totalDebtVal > 0
                ? "from-rose-500 to-orange-400"
                : "from-emerald-500 to-teal-400"
            }`}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiDebt}
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset ${
                totalDebtVal > 0
                  ? "bg-rose-50 text-rose-600 ring-rose-200/70"
                  : "bg-emerald-50 text-emerald-600 ring-emerald-200/70"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-xl font-extrabold tabular-nums ${
              totalDebtVal > 0 ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {formatMoney(summary.total_debt)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiLessons}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/60">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
            {c.kpiLessonCount(summary.lesson_count)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiAttendance}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-emerald-600">
            {summary.attendance_rate}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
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
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("students")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "students"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {c.tabStudents}
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">
                {students.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("lessons")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "lessons"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {c.tabLessons}
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-600">
                {lessons.length}
              </span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "students" ? (
            students.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500">
                {c.emptyStudents}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">{c.colFullName}</th>
                    <th className="px-6 py-3.5">{c.colPhone}</th>
                    <th className="px-6 py-3.5">{c.colStatus}</th>
                    <th className="px-6 py-3.5">{c.colPaid}</th>
                    <th className="px-6 py-3.5 text-right">{c.colDebt}</th>
                    {canAwardPoints && (
                      <th className="px-6 py-3.5 text-right">{c.colPoints}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((st) => {
                    const debtVal = Number.parseFloat(st.debt);
                    return (
                      <tr
                        key={st.enrollment_id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-3.5">
                          <Link
                            to={`/students/${st.student_id}`}
                            className="flex items-center gap-3"
                          >
                            <div className="bg-theme-soft text-theme flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold">
                              {getInitials(st.student_name)}
                            </div>
                            <span className="font-semibold text-slate-900 transition-colors hover:text-blue-600">
                              {st.student_name}
                            </span>
                          </Link>
                        </td>
                        <td className="px-6 py-3.5">
                          <a
                            href={`tel:${st.phone_number}`}
                            className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-blue-600"
                          >
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {st.phone_number}
                          </a>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={STATUS_BADGE[st.status]} dot>
                            {c.statuses[st.status]}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 font-semibold tabular-nums text-emerald-600">
                          {formatMoney(st.total_paid)}
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right font-bold tabular-nums ${
                            debtVal > 0 ? "text-rose-600" : "text-emerald-600"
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
                              <Sparkles className="text-theme h-3.5 w-3.5 shrink-0" />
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
            <p className="py-14 text-center text-sm text-slate-500">
              {c.emptyLessons}
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">{c.colDate}</th>
                  <th className="px-6 py-3.5">{c.colTime}</th>
                  <th className="px-6 py-3.5">{c.colPresent}</th>
                  <th className="px-6 py-3.5">{c.colAbsent}</th>
                  <th className="w-40 px-6 py-3.5">{c.colRate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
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
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {lesson.lesson_date}
                      </td>
                      <td className="px-6 py-3.5 font-medium tabular-nums text-slate-500">
                        {lesson.start_time.slice(0, 5)} –{" "}
                        {lesson.end_time.slice(0, 5)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant="success" dot>
                          {lesson.present_count}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            lesson.absent_count > 0 ? "warning" : "default"
                          }
                          dot={lesson.absent_count > 0}
                        >
                          {lesson.absent_count}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-9 text-right text-xs font-bold tabular-nums text-slate-600">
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
