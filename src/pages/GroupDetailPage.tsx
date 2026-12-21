import {
  ArrowLeft,
  Building2,
  Calendar,
  CalendarCheck,
  GraduationCap,
  Phone,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  ENROLLMENT_STATUS_LABELS,
  type EnrollmentStatus,
} from "@/types/academics";
import type { GroupDetail } from "@/types/groupDetail";
import { formatUZS } from "@/utils/format";

type GroupTab = "students" | "lessons";

const STATUS_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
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
  const [detail, setDetail] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<GroupTab>("students");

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
        if (!cancelled) toast.error("Guruh ma'lumotlarini yuklashda xatolik.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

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
          Guruh topilmadi.
        </p>
        <Link
          to="/groups"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Guruhlarga qaytish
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
        Guruhlarga qaytish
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
                O'qituvchi:{" "}
                <span className="font-semibold text-slate-700">
                  {group.teacher_name}
                </span>
              </p>
            </div>
          </div>

          <Link
            to="/attendance"
            className="bg-theme-gradient shadow-theme inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-105"
          >
            <CalendarCheck className="h-4 w-4" />
            Davomatga o'tish
          </Link>
        </div>
      </Card>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              O'quvchilar
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/60">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
            {summary.active_count}{" "}
            <span className="text-sm font-medium text-slate-400">
              / {summary.student_count} jami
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
              Guruh qarzi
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
            {formatUZS(summary.total_debt)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              O'tilgan darslar
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/60">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900">
            {summary.lesson_count} ta
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              O'rtacha davomat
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
              O'quvchilar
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
              Darslar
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
                Bu guruhda hali o'quvchilar yo'q.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">F.I.O</th>
                    <th className="px-6 py-3.5">Telefon</th>
                    <th className="px-6 py-3.5">Holat</th>
                    <th className="px-6 py-3.5">To'langan</th>
                    <th className="px-6 py-3.5 text-right">Qarz</th>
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
                            {ENROLLMENT_STATUS_LABELS[st.status]}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 font-semibold tabular-nums text-emerald-600">
                          {formatUZS(st.total_paid)}
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right font-bold tabular-nums ${
                            debtVal > 0 ? "text-rose-600" : "text-emerald-600"
                          }`}
                        >
                          {formatUZS(st.debt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )
          ) : lessons.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              Hozircha darslar o'tilmagan.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Sana</th>
                  <th className="px-6 py-3.5">Vaqt</th>
                  <th className="px-6 py-3.5">Kelganlar</th>
                  <th className="px-6 py-3.5">Kelmaganlar</th>
                  <th className="w-40 px-6 py-3.5">Nisbat</th>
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
    </div>
  );
}
