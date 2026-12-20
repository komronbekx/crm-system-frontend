import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  GraduationCap,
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
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-slate-500">Guruh topilmadi.</p>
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

  return (
    <div className="space-y-6">
      <Link
        to="/groups"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Guruhlarga qaytish
      </Link>

      {/* Header */}
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {group.title}
              </h2>
              <Badge variant="info">{group.course_title}</Badge>
              {group.branch_name && (
                <Badge variant="default">{group.branch_name}</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              O'qituvchi:{" "}
              <span className="font-medium text-slate-700">
                {group.teacher_name}
              </span>
            </p>
          </div>
        </div>

        <Link
          to="/attendance"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <CalendarCheck className="h-4 w-4" />
          Davomatga o'tish
        </Link>
      </Card>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">O'quvchilar</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.active_count}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {summary.student_count} jami
            </span>
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Guruh qarzi</span>
            <Wallet
              className={`h-4 w-4 ${totalDebtVal > 0 ? "text-rose-600" : "text-emerald-600"}`}
            />
          </div>
          <p
            className={`mt-2 text-xl font-bold ${
              totalDebtVal > 0 ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {formatUZS(summary.total_debt)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">O'tilgan darslar</span>
            <Calendar className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.lesson_count}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">O'rtacha davomat</span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {summary.attendance_rate}%
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <Card className="overflow-hidden">
        <div className="flex border-b border-slate-100 px-4">
          <button
            type="button"
            onClick={() => setActiveTab("students")}
            className={`border-b-2 px-4 py-3.5 text-sm font-medium transition-colors ${
              activeTab === "students"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            O'quvchilar ({students.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("lessons")}
            className={`border-b-2 px-4 py-3.5 text-sm font-medium transition-colors ${
              activeTab === "lessons"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Darslar ({lessons.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "students" ? (
            students.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                Bu guruhda hali o'quvchilar yo'q.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3">F.I.O</th>
                    <th className="px-6 py-3">Telefon</th>
                    <th className="px-6 py-3">Holat</th>
                    <th className="px-6 py-3">To'langan</th>
                    <th className="px-6 py-3">Qarz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((st) => {
                    const debtVal = Number.parseFloat(st.debt);
                    return (
                      <tr
                        key={st.enrollment_id}
                        className="hover:bg-slate-50/60"
                      >
                        <td className="px-6 py-3.5">
                          <Link
                            to={`/students/${st.student_id}`}
                            className="font-semibold text-slate-900 hover:text-blue-600 hover:underline"
                          >
                            {st.student_name}
                          </Link>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {st.phone_number}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={STATUS_BADGE[st.status]}>
                            {ENROLLMENT_STATUS_LABELS[st.status]}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 text-emerald-600">
                          {formatUZS(st.total_paid)}
                        </td>
                        <td
                          className={`px-6 py-3.5 font-semibold ${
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
            <p className="py-12 text-center text-sm text-slate-500">
              Hozircha darslar o'tilmagan.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3">Sana</th>
                  <th className="px-6 py-3">Vaqt</th>
                  <th className="px-6 py-3">Kelganlar</th>
                  <th className="px-6 py-3">Kelmaganlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lessons.map((lesson) => (
                  <tr key={lesson.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-medium text-slate-900">
                      {lesson.lesson_date}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {lesson.start_time.slice(0, 5)} –{" "}
                      {lesson.end_time.slice(0, 5)}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant="success">{lesson.present_count}</Badge>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge
                        variant={
                          lesson.absent_count > 0 ? "warning" : "default"
                        }
                      >
                        {lesson.absent_count}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
