import {
  ArrowLeft,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  Phone,
  Receipt,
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
import type { AttendanceStatus } from "@/types/attendance";
import type { StudentProfile } from "@/types/studentProfile";
import { formatUZS } from "@/utils/format";

type ProfileTab = "groups" | "payments" | "charges" | "attendance";

const ENROLLMENT_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
};

const ATTENDANCE_META: Record<
  AttendanceStatus,
  { label: string; variant: "success" | "warning" | "danger" }
> = {
  present: { label: "Keldi", variant: "success" },
  absent_excused: { label: "Sababli", variant: "warning" },
  absent_unexcused: { label: "Sababsiz", variant: "danger" },
};

export function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>("groups");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    academicsApi
      .getStudentProfile(id)
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {
        if (!cancelled) toast.error("O'quvchi profilini yuklashda xatolik.");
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
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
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

  if (!profile) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-slate-500">O'quvchi topilmadi.</p>
        <Link
          to="/students"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          O'quvchilarga qaytish
        </Link>
      </Card>
    );
  }

  const { student, enrollments, finance, attendance } = profile;
  const debtValue = Number.parseFloat(finance.debt);

  const tabs: { key: ProfileTab; label: string; count: number }[] = [
    { key: "groups", label: "Guruhlar", count: enrollments.length },
    { key: "payments", label: "To'lovlar", count: finance.payments.length },
    { key: "charges", label: "Hisoblar", count: finance.charges.length },
    { key: "attendance", label: "Davomat", count: attendance.total_lessons },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        O'quvchilarga qaytish
      </Link>

      {/* Header */}
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-xl font-bold text-blue-600">
            {student.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {student.full_name}
              </h2>
              {student.branch_name && (
                <Badge variant="default">{student.branch_name}</Badge>
              )}
            </div>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Phone className="h-3.5 w-3.5" />
              {student.phone_number}
            </p>
          </div>
        </div>
      </Card>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Jami hisob</span>
            <Receipt className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {formatUZS(finance.total_charged)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">To'langan</span>
            <CreditCard className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-emerald-600">
            {formatUZS(finance.total_paid)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Qarzdorlik</span>
            <Wallet
              className={`h-4 w-4 ${debtValue > 0 ? "text-rose-600" : "text-emerald-600"}`}
            />
          </div>
          <p
            className={`mt-2 text-xl font-bold ${
              debtValue > 0 ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {formatUZS(finance.debt)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Davomat</span>
            <CalendarCheck className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-blue-600">
            {attendance.attendance_rate}%
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {attendance.present} keldi · {attendance.absent_excused} sababli ·{" "}
            {attendance.absent_unexcused} sababsiz
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <Card className="overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-100 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap border-b-2 px-4 py-3.5 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          {activeTab === "groups" &&
            (enrollments.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center">
                <GraduationCap className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">
                  Hozircha guruhlarga yozilmagan.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3">Guruh</th>
                    <th className="px-6 py-3">Kurs</th>
                    <th className="px-6 py-3">O'qituvchi</th>
                    <th className="px-6 py-3">Chegirma</th>
                    <th className="px-6 py-3">Holat</th>
                    <th className="px-6 py-3">Boshlanish</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {enr.group_title}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {enr.course_title}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {enr.teacher_name}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {Number.parseFloat(enr.discount) > 0
                          ? formatUZS(enr.discount)
                          : "—"}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={ENROLLMENT_BADGE[enr.status]}>
                          {ENROLLMENT_STATUS_LABELS[enr.status]}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">
                        {enr.start_date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "payments" &&
            (finance.payments.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                To'lovlar tarixi bo'sh.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3">Sana</th>
                    <th className="px-6 py-3">Guruh</th>
                    <th className="px-6 py-3">Turi</th>
                    <th className="px-6 py-3">Summa</th>
                    <th className="px-6 py-3">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {finance.payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 text-slate-600">
                        {pay.payment_date}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-900">
                        {pay.group_title}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {pay.payment_type === "cash" ? "Naqd" : "Karta"}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {formatUZS(pay.amount)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            pay.status === "active" ? "success" : "danger"
                          }
                        >
                          {pay.status === "active" ? "Faol" : "Bekor qilingan"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "charges" &&
            (finance.charges.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                Hisoblar mavjud emas.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3">Oy</th>
                    <th className="px-6 py-3">Guruh</th>
                    <th className="px-6 py-3">Summa</th>
                    <th className="px-6 py-3">Izoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {finance.charges.map((ch) => (
                    <tr key={ch.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 text-slate-600">
                        {ch.for_month}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-900">
                        {ch.group_title}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {formatUZS(ch.amount)}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">
                        {ch.description || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "attendance" &&
            (attendance.records.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                Davomat yozuvlari mavjud emas.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3">Sana</th>
                    <th className="px-6 py-3">Vaqt</th>
                    <th className="px-6 py-3">Guruh</th>
                    <th className="px-6 py-3">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.records.map((rec) => {
                    const meta = ATTENDANCE_META[rec.status];
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5 text-slate-600">
                          {rec.lesson_date}
                        </td>
                        <td className="px-6 py-3.5 text-slate-500">
                          {rec.start_time.slice(0, 5)} –{" "}
                          {rec.end_time.slice(0, 5)}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-900">
                          {rec.group_title}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ))}
        </div>
      </Card>
    </div>
  );
}
