import { AxiosError } from "axios";
import {
  ArrowLeft,
  Banknote,
  Building2,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  KeyRound,
  Phone,
  Receipt,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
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
  const canCreateAccount = user?.role === "director" || user?.role === "admin";

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>("groups");

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await academicsApi.getStudentProfile(id);
      setProfile(data);
    } catch {
      toast.error("O'quvchi profilini yuklashda xatolik.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || password.length < 6) {
      toast.error("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    setCreatingAccount(true);
    try {
      await academicsApi.createStudentAccount(id, password);
      toast.success("O'quvchi shaxsiy kabineti yaratildi!");
      setAccountModalOpen(false);
      setPassword("");
      await loadProfile();
    } catch (err) {
      console.error("CREATE ACCOUNT ERROR:", err);
      const axiosErr = err as AxiosError<Record<string, string | string[]>>;
      const data = axiosErr.response?.data;
      const firstVal = data ? Object.values(data)[0] : undefined;
      toast.error(
        Array.isArray(firstVal)
          ? String(firstVal[0])
          : firstVal
            ? String(firstVal)
            : "Kabinet yaratishda xatolik.",
      );
    } finally {
      setCreatingAccount(false);
    }
  };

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

  if (!profile) {
    return (
      <Card className="p-12 text-center">
        <p className="text-sm font-semibold text-slate-700">
          O'quvchi topilmadi.
        </p>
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
  const attendanceNum = Number(attendance.attendance_rate) || 0;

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
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:border-slate-300 hover:text-blue-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        O'quvchilarga qaytish
      </Link>

      {/* Hero Header */}
      <Card className="relative overflow-hidden p-6">
        <div className="bg-theme-gradient absolute inset-x-0 top-0 h-[3px]" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-theme-gradient-br shadow-theme flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white">
              {getInitials(student.full_name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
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
                    Kabinet faol
                  </Badge>
                )}
              </div>
              <a
                href={`tel:${student.phone_number}`}
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
              >
                <Phone className="h-3.5 w-3.5" />
                {student.phone_number}
              </a>
            </div>
          </div>

          {canCreateAccount && !profile.has_account && (
            <Button onClick={() => setAccountModalOpen(true)}>
              <KeyRound className="h-4 w-4" />
              Kabinet yaratish
            </Button>
          )}
        </div>
      </Card>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Jami hisob
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/60">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-extrabold tabular-nums text-slate-900">
            {formatUZS(finance.total_charged)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              To'langan
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-extrabold tabular-nums text-emerald-600">
            {formatUZS(finance.total_paid)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div
            className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${
              debtValue > 0
                ? "from-rose-500 to-orange-400"
                : "from-emerald-500 to-teal-400"
            }`}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Qarzdorlik
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset ${
                debtValue > 0
                  ? "bg-rose-50 text-rose-600 ring-rose-200/70"
                  : "bg-emerald-50 text-emerald-600 ring-emerald-200/70"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 text-xl font-extrabold tabular-nums ${
              debtValue > 0 ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {formatUZS(finance.debt)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Davomat
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/60">
              <CalendarCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-xl font-extrabold tabular-nums text-blue-600">
            {attendance.attendance_rate}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${Math.min(attendanceNum, 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
            {attendance.present} keldi · {attendance.absent_excused} sababli ·{" "}
            {attendance.absent_unexcused} sababsiz
          </p>
        </Card>
      </div>

      {/* Tabs & Tables */}
      <Card className="overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-100 px-5 py-3">
          <div className="inline-flex gap-1 rounded-xl border border-slate-200/80 bg-slate-50 p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-theme-gradient text-white shadow-theme"
                      : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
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
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-slate-500">
                  Hozircha guruhlarga yozilmagan.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Guruh</th>
                    <th className="px-6 py-3.5">Kurs</th>
                    <th className="px-6 py-3.5">O'qituvchi</th>
                    <th className="px-6 py-3.5">Chegirma</th>
                    <th className="px-6 py-3.5">Holat</th>
                    <th className="px-6 py-3.5">Boshlangan sana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((enr) => (
                    <tr
                      key={enr.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5 font-bold text-slate-900">
                        {enr.group_title}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant="info">{enr.course_title}</Badge>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {enr.teacher_name}
                      </td>
                      <td className="px-6 py-3.5 font-medium tabular-nums text-slate-600">
                        {Number.parseFloat(enr.discount) > 0
                          ? formatUZS(enr.discount)
                          : "—"}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={ENROLLMENT_BADGE[enr.status]} dot>
                          {ENROLLMENT_STATUS_LABELS[enr.status]}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-slate-500">
                        {enr.start_date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {activeTab === "payments" &&
            (finance.payments.length === 0 ? (
              <p className="py-14 text-center text-sm text-slate-500">
                To'lovlar tarixi bo'sh.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Sana</th>
                    <th className="px-6 py-3.5">Guruh</th>
                    <th className="px-6 py-3.5">Turi</th>
                    <th className="px-6 py-3.5">Summa</th>
                    <th className="px-6 py-3.5">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {finance.payments.map((pay) => (
                    <tr
                      key={pay.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5 tabular-nums text-slate-600">
                        {pay.payment_date}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {pay.group_title}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-slate-600">
                          {pay.payment_type === "cash" ? (
                            <Banknote className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <CreditCard className="h-4 w-4 text-blue-500" />
                          )}
                          {pay.payment_type === "cash" ? "Naqd" : "Karta"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-bold tabular-nums text-slate-900">
                        {formatUZS(pay.amount)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge
                          variant={
                            pay.status === "active" ? "success" : "danger"
                          }
                          dot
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
              <p className="py-14 text-center text-sm text-slate-500">
                Hisoblar mavjud emas.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Oy</th>
                    <th className="px-6 py-3.5">Guruh</th>
                    <th className="px-6 py-3.5">Summa</th>
                    <th className="px-6 py-3.5">Izoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {finance.charges.map((ch) => (
                    <tr
                      key={ch.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5">
                        <Badge variant="info">{ch.for_month}</Badge>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {ch.group_title}
                      </td>
                      <td className="px-6 py-3.5 font-bold tabular-nums text-slate-900">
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
              <p className="py-14 text-center text-sm text-slate-500">
                Davomat yozuvlari mavjud emas.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Sana</th>
                    <th className="px-6 py-3.5">Vaqt</th>
                    <th className="px-6 py-3.5">Guruh</th>
                    <th className="px-6 py-3.5">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.records.map((rec) => {
                    const meta = ATTENDANCE_META[rec.status];
                    return (
                      <tr
                        key={rec.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-3.5 font-medium tabular-nums text-slate-900">
                          {rec.lesson_date}
                        </td>
                        <td className="px-6 py-3.5 tabular-nums text-slate-500">
                          {rec.start_time.slice(0, 5)} –{" "}
                          {rec.end_time.slice(0, 5)}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          {rec.group_title}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={meta.variant} dot>
                            {meta.label}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ))}
        </div>
      </Card>

      {/* Create Student Account Modal */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title="O'quvchi kabinetini yaratish"
        description={`Login: ${student.phone_number}`}
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <Input
            id="student-account-password"
            label="Parol"
            type="password"
            placeholder="Kamida 6 ta belgi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAccountModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={creatingAccount}>
              Yaratish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
