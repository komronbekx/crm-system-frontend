import {
  AlertCircle,
  Banknote,
  Calendar,
  CreditCard,
  GraduationCap,
  RotateCcw,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { reportsApi } from "@/api/reports.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import type { DashboardReport, GroupReportItem } from "@/types/reports";
import { formatUZS } from "@/utils/format";

export function DashboardPage() {
  const { activeBranchId, activeBranch } = useBranch();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [groups, setGroups] = useState<GroupReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      reportsApi.getDashboard(startDate, endDate, activeBranchId),
      reportsApi.getGroupsReport(activeBranchId),
    ])
      .then(([dashData, groupsData]) => {
        if (cancelled) return;
        setDashboard(dashData);
        setGroups(groupsData);
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Hisobotlarni yuklashda xatolik yuz berdi.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, activeBranchId]);

  const totalRev = dashboard ? Number.parseFloat(dashboard.total_revenue) : 0;
  const cashRev = dashboard ? Number.parseFloat(dashboard.cash_revenue) : 0;
  const cashPct = totalRev > 0 ? Math.round((cashRev / totalRev) * 100) : 0;
  const cardPct = totalRev > 0 ? 100 - cashPct : 0;

  const avgAttendance =
    groups.length > 0
      ? (
          groups.reduce(
            (sum, g) => sum + Number.parseFloat(g.attendance_rate),
            0,
          ) / groups.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      {/* Header & Date Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Markaz holati
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            moliyaviy ko'rsatkichlar va guruhlar bo'yicha real-vaqt statistika
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
          <Calendar className="ml-1 h-4 w-4 text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 outline-none focus:border-blue-600"
          />
          <span className="text-xs text-slate-400">—</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 outline-none focus:border-blue-600"
          />
          {(startDate || endDate) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tozalash
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading || !dashboard ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-6">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-7 w-36 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </Card>
          ))
        ) : (
          <>
            <Card className="p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Jami daromad
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {formatUZS(dashboard.total_revenue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Naqd: {formatUZS(dashboard.cash_revenue)}
              </p>
            </Card>

            <Card className="p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Jami qarzdorlik
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {formatUZS(dashboard.total_debt)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {dashboard.debtors_count} ta qarzdor yozilish
              </p>
            </Card>

            <Card className="p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Faol o'quvchilar
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {dashboard.active_enrollments} ta
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Jami ro'yxatda: {dashboard.total_students} ta
              </p>
            </Card>

            <Card className="p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Guruhlar soni
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {dashboard.total_groups} ta
              </p>
              <p className="mt-1 text-xs text-slate-500">
                O'rtacha davomat: {avgAttendance}%
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Revenue Breakdown + Groups Table */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900">
            Daromad tarkibi
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Naqd va karta to'lovlari nisbati
          </p>

          <div className="mt-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <Banknote className="h-4 w-4 text-blue-600" />
                  Naqd to'lovlar
                </span>
                <span className="font-bold text-slate-900">{cashPct}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${cashPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                {dashboard ? formatUZS(dashboard.cash_revenue) : "0 so'm"}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <CreditCard className="h-4 w-4 text-sky-500" />
                  Karta to'lovlar
                </span>
                <span className="font-bold text-slate-900">{cardPct}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-500"
                  style={{ width: `${cardPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                {dashboard ? formatUZS(dashboard.card_revenue) : "0 so'm"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-3">
          <h3 className="text-base font-bold text-slate-900">
            Guruhlar bo'yicha statistika
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Faol o'quvchilar, darslar soni va davomat ko'rsatkichi
          </p>

          <div className="mt-4 overflow-x-auto">
            {groups.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Hozircha guruhlar mavjud emas.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <th className="pb-3">Guruh</th>
                    <th className="pb-3">O'qituvchi</th>
                    <th className="pb-3 text-center">O'quvchi</th>
                    <th className="pb-3 text-center">Dars</th>
                    <th className="pb-3 w-32">Davomat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groups.map((g) => {
                    const rate = Number.parseFloat(g.attendance_rate);
                    return (
                      <tr key={g.group_id} className="hover:bg-slate-50/70">
                        <td className="py-3">
                          <p className="font-semibold text-slate-900">
                            {g.group_title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {g.course_title}
                          </p>
                        </td>
                        <td className="py-3 text-slate-600">
                          {g.teacher_name}
                        </td>
                        <td className="py-3 text-center">
                          <Badge variant="info">
                            {g.active_students_count}
                          </Badge>
                        </td>
                        <td className="py-3 text-center text-slate-600">
                          {g.lessons_count}
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                style={{ width: `${Math.min(rate, 100)}%` }}
                              />
                            </div>
                            <span className="w-10 text-right text-xs font-semibold text-slate-700">
                              {rate.toFixed(0)}%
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
    </div>
  );
}
