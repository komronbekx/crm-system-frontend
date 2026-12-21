import {
  AlertCircle,
  ArrowRight,
  Banknote,
  BarChart3,
  Calendar,
  Clock,
  CreditCard,
  GraduationCap,
  RotateCcw,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

const REVENUE_COLORS = ["#2563eb", "#06b6d4"];

const FUNNEL_META = [
  { key: "new" as const, label: "Yangi", color: "bg-slate-400" },
  { key: "contacted" as const, label: "Bog'lanildi", color: "bg-blue-500" },
  { key: "trial" as const, label: "Sinov darsida", color: "bg-amber-500" },
  {
    key: "enrolled" as const,
    label: "O'quvchiga aylandi",
    color: "bg-emerald-500",
  },
  { key: "lost" as const, label: "Rad etildi", color: "bg-rose-400" },
];

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
}

function RevenueTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="min-w-[175px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur-md">
      {label && (
        <p className="mb-2 border-b border-slate-100 pb-1.5 text-xs font-bold text-slate-900">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? "item"}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-slate-500">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? "#2563eb" }}
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums text-slate-900">
              {formatUZS(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatAxisValue(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}K`;
  return String(v);
}

export function DashboardPage() {
  const { activeBranchId, activeBranch } = useBranch();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [chartType, setChartType] = useState<"bar" | "area">("bar");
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Markaz holati
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            moliyaviy ko'rsatkichlar, lidlar va kunlik darslar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
            <Calendar className="h-4 w-4" />
          </div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-8 rounded-xl border border-slate-200/80 bg-slate-50/50 px-2.5 text-xs font-medium text-slate-700 outline-none transition-colors focus:border-blue-500"
          />
          <span className="text-xs text-slate-400">—</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-8 rounded-xl border border-slate-200/80 bg-slate-50/50 px-2.5 text-xs font-medium text-slate-700 outline-none transition-colors focus:border-blue-500"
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
            <Card key={i} className="overflow-hidden p-5">
              <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-200" />
              <div className="mt-4 h-7 w-36 animate-pulse rounded-md bg-slate-200" />
              <div className="mt-3 h-3 w-28 animate-pulse rounded-md bg-slate-100" />
            </Card>
          ))
        ) : (
          <>
            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-400" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  Jami daromad
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-[24px] font-extrabold tracking-tight tabular-nums text-slate-900">
                {formatUZS(dashboard.total_revenue)}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Naqd: {formatUZS(dashboard.cash_revenue)}
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-rose-500 to-orange-400" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  Jami qarzdorlik
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-[24px] font-extrabold tracking-tight tabular-nums text-slate-900">
                {formatUZS(dashboard.total_debt)}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {dashboard.debtors_count} ta qarzdor yozilish
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  Faol o'quvchilar
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/70">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-[24px] font-extrabold tracking-tight tabular-nums text-slate-900">
                {dashboard.active_enrollments} ta
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Jami ro'yxatda: {dashboard.total_students} ta
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  Guruhlar soni
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/70">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-[24px] font-extrabold tracking-tight tabular-nums text-slate-900">
                {dashboard.total_groups} ta
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                O'rtacha davomat: {avgAttendance}%
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Revenue Dynamics + Breakdown Donut */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold tracking-tight text-slate-900">
                Oylik daromad dinamikasi
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Oxirgi 6 oy bo'yicha tushum o'zgarishi
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-200/80 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setChartType("bar")}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    chartType === "bar"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Ustun
                </button>
                <button
                  type="button"
                  onClick={() => setChartType("area")}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    chartType === "area"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  Grafik
                </button>
              </div>
              <Link
                to="/finance"
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                Moliya
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Custom Minimal Legend */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Jami
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Naqd
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
              Karta
            </span>
          </div>

          {hasTrendData ? (
            <div className="mt-3 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "bar" ? (
                  <BarChart
                    data={trendData}
                    margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                    barGap={4}
                  >
                    <defs>
                      <linearGradient id="barCash" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                      <linearGradient id="barCard" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#0891b2" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatAxisValue(Number(v))}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                      width={46}
                    />
                    <Tooltip
                      content={<RevenueTooltip />}
                      cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                    />
                    <Bar
                      dataKey="naqd"
                      name="Naqd"
                      fill="url(#barCash)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="karta"
                      name="Karta"
                      fill="url(#barCard)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                ) : (
                  <AreaChart
                    data={trendData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="revTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient id="revCash" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#2563eb"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#2563eb"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatAxisValue(Number(v))}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                      width={46}
                    />
                    <Tooltip content={<RevenueTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="jami"
                      name="Jami"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                      fillOpacity={1}
                      fill="url(#revTotal)"
                    />
                    <Area
                      type="monotone"
                      dataKey="naqd"
                      name="Naqd"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: "#2563eb", strokeWidth: 0 }}
                      activeDot={{ r: 4.5 }}
                      fillOpacity={1}
                      fill="url(#revCash)"
                    />
                    <Area
                      type="monotone"
                      dataKey="karta"
                      name="Karta"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: "#06b6d4", strokeWidth: 0 }}
                      activeDot={{ r: 4.5 }}
                      fillOpacity={0}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-64 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              Oxirgi 6 oyda to'lovlar mavjud emas.
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-6 lg:col-span-2">
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">
              Daromad tarkibi
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Tanlangan davrda naqd va karta nisbati
            </p>
          </div>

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
                    innerRadius={62}
                    outerRadius={86}
                    paddingAngle={5}
                    cornerRadius={8}
                    stroke="none"
                  >
                    {revenuePieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={REVENUE_COLORS[idx % REVENUE_COLORS.length]}
                        stroke="none"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<RevenueTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Jami
                </span>
                <span className="mt-0.5 text-lg font-extrabold tabular-nums text-slate-900">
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

          <div className="mt-auto space-y-3.5 border-t border-slate-100 pt-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <Banknote className="h-4 w-4 text-blue-600" />
                  Naqd to'lov
                </span>
                <span className="font-bold tabular-nums text-slate-900">
                  {dashboard ? formatUZS(dashboard.cash_revenue) : "0 so'm"}{" "}
                  <span className="font-medium text-slate-500">
                    ({cashPct}%)
                  </span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${cashPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <CreditCard className="h-4 w-4 text-cyan-500" />
                  Karta to'lov
                </span>
                <span className="font-bold tabular-nums text-slate-900">
                  {dashboard ? formatUZS(dashboard.card_revenue) : "0 so'm"}{" "}
                  <span className="font-medium text-slate-500">
                    ({cardPct}%)
                  </span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                  style={{ width: `${cardPct}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Leads Funnel + Today's Lessons + Top 5 Debtors */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Leads Funnel */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <UserPlus className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                Lidlar voronkasi
              </h3>
            </div>
            <Link
              to="/leads"
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              Hammasi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-500">
              Jami:{" "}
              <span className="font-bold text-slate-900">
                {funnel?.total ?? 0} ta
              </span>
            </span>
            <Badge variant="success" dot>
              Konversiya: {funnel?.conversion_rate ?? 0}%
            </Badge>
          </div>

          <div className="mt-4 space-y-3">
            {FUNNEL_META.map((stage) => {
              const count = funnel ? funnel[stage.key] : 0;
              const pct =
                funnel && funnel.total > 0
                  ? Math.round((count / funnel.total) * 100)
                  : 0;
              return (
                <div key={stage.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {stage.label}
                    </span>
                    <span className="font-bold tabular-nums text-slate-900">
                      {count}{" "}
                      <span className="font-medium text-slate-500">
                        ({pct}%)
                      </span>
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
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Clock className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                Bugungi darslar
              </h3>
            </div>
            <Link
              to="/attendance"
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              Davomat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Bugungi rejalashtirilgan mashg'ulotlar
          </p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.today_lessons.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl bg-slate-50 text-sm text-slate-500">
                <Clock className="h-6 w-6 text-slate-400" />
                Bugun darslar rejalashtirilmagan.
              </div>
            ) : (
              analytics.today_lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:border-slate-200"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-8 w-1 shrink-0 rounded-full bg-violet-500" />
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
                  </div>
                  <Badge variant="info" dot>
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
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <AlertCircle className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                Top 5 qarzdor
              </h3>
            </div>
            <Link
              to="/finance"
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              Moliya
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Eng katta qarzdorligi bor o'quvchilar
          </p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.top_debtors.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-xl bg-emerald-50/90 text-sm font-semibold text-emerald-700">
                Qarzdor o'quvchilar yo'q!
              </div>
            ) : (
              analytics.top_debtors.map((d, idx) => (
                <div
                  key={d.enrollment_id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition-colors hover:border-slate-200"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[11px] font-bold text-rose-600">
                      {getInitials(d.student_name)}
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[9px] font-bold text-white">
                        {idx + 1}
                      </span>
                    </div>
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
                  </div>
                  <Badge variant="danger" className="shrink-0 tabular-nums">
                    {formatUZS(d.debt_amount)}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Groups Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">
              Guruhlar bo'yicha statistika
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Faol o'quvchilar, darslar soni va davomat ko'rsatkichi
            </p>
          </div>
          <Link
            to="/groups"
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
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
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="pb-3">Guruh</th>
                  <th className="pb-3">O'qituvchi</th>
                  <th className="pb-3 text-center">O'quvchi</th>
                  <th className="pb-3 text-center">Dars</th>
                  <th className="w-44 pb-3">Davomat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((g) => {
                  const rate = Number.parseFloat(g.attendance_rate);
                  const barColor =
                    rate >= 80
                      ? "bg-emerald-500"
                      : rate >= 60
                        ? "bg-amber-500"
                        : "bg-rose-500";
                  return (
                    <tr
                      key={g.group_id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                            {g.group_title.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/groups/${g.group_id}`}
                              className="font-semibold text-slate-900 transition-colors hover:text-blue-600"
                            >
                              {g.group_title}
                            </Link>
                            <p className="text-xs text-slate-500">
                              {g.course_title}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-600">
                        {g.teacher_name}
                      </td>
                      <td className="py-3.5 text-center">
                        <Badge variant="info">{g.active_students_count}</Badge>
                      </td>
                      <td className="py-3.5 text-center font-medium tabular-nums text-slate-600">
                        {g.lessons_count}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${barColor} transition-all duration-500`}
                              style={{ width: `${Math.min(rate, 100)}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-xs font-bold tabular-nums text-slate-700">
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
