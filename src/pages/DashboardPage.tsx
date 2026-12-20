import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Calendar,
  Clock,
  CreditCard,
  GraduationCap,
  RotateCcw,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { reportsApi } from "@/api/reports.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import type { DashboardAnalytics } from "@/types/dashboardAnalytics";
import type { DashboardReport, GroupReportItem } from "@/types/reports";
import { formatUZS } from "@/utils/format";

const REVENUE_COLORS = ["#2563eb", "#0ea5e9"];

const FUNNEL_META = [
  { key: "new" as const, label: "Yangi", color: "bg-slate-500" },
  { key: "contacted" as const, label: "Bog'lanildi", color: "bg-blue-500" },
  { key: "trial" as const, label: "Sinov darsida", color: "bg-amber-500" },
  {
    key: "enrolled" as const,
    label: "O'quvchiga aylandi",
    color: "bg-emerald-500",
  },
  { key: "lost" as const, label: "Rad etildi", color: "bg-rose-400" },
];

export function DashboardPage() {
  const { activeBranchId, activeBranch } = useBranch();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [groups, setGroups] = useState<GroupReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      reportsApi.getDashboard(startDate, endDate, activeBranchId),
      reportsApi.getGroupsReport(activeBranchId),
      reportsApi.getAnalytics(activeBranchId),
    ])
      .then(([dashData, groupsData, analyticsData]) => {
        if (cancelled) return;
        setDashboard(dashData);
        setGroups(groupsData);
        setAnalytics(analyticsData);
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
  const cardRev = dashboard ? Number.parseFloat(dashboard.card_revenue) : 0;
  const cashPct = totalRev > 0 ? Math.round((cashRev / totalRev) * 100) : 0;
  const cardPct = totalRev > 0 ? 100 - cashPct : 0;

  const revenuePieData = [
    { name: "Naqd", value: cashRev },
    { name: "Karta", value: cardRev },
  ];

  const trendData = (analytics?.revenue_trend ?? []).map((p) => ({
    label: p.label,
    naqd: Number.parseFloat(p.cash),
    karta: Number.parseFloat(p.card),
    jami: Number.parseFloat(p.total),
  }));

  const hasTrendData = trendData.some((p) => p.jami > 0);
  const funnel = analytics?.leads_funnel;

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
            moliyaviy ko'rsatkichlar, lidlar va kunlik darslar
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

      {/* Revenue Dynamics (6 months) + Revenue Breakdown (Donut) */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Oylik daromad dinamikasi
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Oxirgi 6 oy bo'yicha tushum o'zgarishi
              </p>
            </div>
            <Link
              to="/finance"
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Moliya
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {hasTrendData ? (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#10b981"
                        stopOpacity={0.25}
                      />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="revCash" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#2563eb"
                        stopOpacity={0.18}
                      />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) =>
                      Number(v) >= 1_000_000
                        ? `${(Number(v) / 1_000_000).toFixed(1)}M`
                        : Number(v) >= 1_000
                          ? `${Math.round(Number(v) / 1_000)}K`
                          : String(v)
                    }
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    formatter={(value) => formatUZS(Number(value ?? 0))}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="jami"
                    name="Jami"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revTotal)"
                  />
                  <Area
                    type="monotone"
                    dataKey="naqd"
                    name="Naqd"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#revCash)"
                  />
                  <Area
                    type="monotone"
                    dataKey="karta"
                    name="Karta"
                    stroke="#0ea5e9"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-72 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              Oxirgi 6 oyda to'lovlar mavjud emas.
            </div>
          )}
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900">
            Daromad tarkibi
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Tanlangan davrda naqd va karta nisbati
          </p>

          {totalRev > 0 ? (
            <div className="relative mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenuePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {revenuePieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={REVENUE_COLORS[idx % REVENUE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatUZS(Number(value ?? 0))}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-medium text-slate-400">
                  Jami
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {totalRev >= 1_000_000
                    ? `${(totalRev / 1_000_000).toFixed(1)}M`
                    : formatUZS(totalRev)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex h-52 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              To'lovlar mavjud emas.
            </div>
          )}

          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <Banknote className="h-4 w-4 text-blue-600" />
                Naqd
              </span>
              <span className="font-semibold text-slate-900">
                {dashboard ? formatUZS(dashboard.cash_revenue) : "0 so'm"}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({cashPct}%)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <CreditCard className="h-4 w-4 text-sky-500" />
                Karta
              </span>
              <span className="font-semibold text-slate-900">
                {dashboard ? formatUZS(dashboard.card_revenue) : "0 so'm"}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({cardPct}%)
                </span>
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Leads Funnel + Today's Lessons + Top 5 Debtors */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Leads Funnel */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Lidlar voronkasi
              </h3>
            </div>
            <Link
              to="/leads"
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Hammasi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Jami: {funnel?.total ?? 0} ta • Konversiya:{" "}
            <span className="font-semibold text-emerald-600">
              {funnel?.conversion_rate ?? 0}%
            </span>
          </p>

          <div className="mt-5 space-y-3">
            {FUNNEL_META.map((stage) => {
              const count = funnel ? funnel[stage.key] : 0;
              const pct =
                funnel && funnel.total > 0
                  ? Math.round((count / funnel.total) * 100)
                  : 0;
              return (
                <div key={stage.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {stage.label}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${stage.color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Today's Lessons */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-bold text-slate-900">
                Bugungi darslar
              </h3>
            </div>
            <Link
              to="/attendance"
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Davomat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Rejalashtirilgan mashg'ulotlar
          </p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.today_lessons.length === 0 ? (
              <div className="flex h-40 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
                Bugun darslar rejalashtirilmagan.
              </div>
            ) : (
              analytics.today_lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/groups/${lesson.group_id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {lesson.group_title}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {lesson.course_title} • {lesson.teacher_name}
                    </p>
                  </div>
                  <Badge variant="info">
                    {lesson.start_time}–{lesson.end_time}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Top 5 Debtors */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600" />
              <h3 className="text-base font-bold text-slate-900">
                Top 5 qarzdor
              </h3>
            </div>
            <Link
              to="/finance"
              className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Moliya
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Eng katta qarzdorligi bor o'quvchilar
          </p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.top_debtors.length === 0 ? (
              <div className="flex h-40 items-center justify-center rounded-xl bg-emerald-50/60 text-sm font-medium text-emerald-700">
                Qarzdor o'quvchilar yo'q!
              </div>
            ) : (
              analytics.top_debtors.map((d) => (
                <div
                  key={d.enrollment_id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/students/${d.student_id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {d.student_name}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {d.group_title}
                    </p>
                  </div>
                  <span className="ml-2 shrink-0 text-xs font-bold text-rose-600">
                    {formatUZS(d.debt_amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Groups Table (Compact, No Duplicate Chart) */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Guruhlar bo'yicha statistika
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Faol o'quvchilar, darslar soni va davomat ko'rsatkichi
            </p>
          </div>
          <Link
            to="/groups"
            className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Barcha guruhlar
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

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
                  <th className="w-36 pb-3">Davomat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((g) => {
                  const rate = Number.parseFloat(g.attendance_rate);
                  return (
                    <tr key={g.group_id} className="hover:bg-slate-50/70">
                      <td className="py-3">
                        <Link
                          to={`/groups/${g.group_id}`}
                          className="font-semibold text-slate-900 transition-colors hover:text-blue-600"
                        >
                          {g.group_title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {g.course_title}
                        </p>
                      </td>
                      <td className="py-3 text-slate-600">{g.teacher_name}</td>
                      <td className="py-3 text-center">
                        <Badge variant="info">{g.active_students_count}</Badge>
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
  );
}
