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
import { AiInsightsCard } from "@/components/ai/AiInsightsCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import type { DashboardAnalytics } from "@/types/dashboardAnalytics";
import type { DashboardReport, GroupReportItem } from "@/types/reports";
import { DatePicker } from "@/components/ui/DatePicker";
import { formatUZS } from "@/utils/format";

const REVENUE_COLORS = ["#2563eb", "#06b6d4"];

type FunnelKey = "new" | "contacted" | "trial" | "enrolled" | "lost";

const FUNNEL_COLORS: Record<FunnelKey, string> = {
  new: "bg-slate-400",
  contacted: "bg-blue-500",
  trial: "bg-amber-500",
  enrolled: "bg-emerald-500",
  lost: "bg-rose-400",
};

const FUNNEL_KEYS: FunnelKey[] = [
  "new",
  "contacted",
  "trial",
  "enrolled",
  "lost",
];

const COPY: Record<
  Lang,
  {
    pageTitle: string;
    subtitleSuffix: string;
    clear: string;
    loadError: string;
    totalRevenue: string;
    cashShort: string;
    cardShort: string;
    totalShort: string;
    totalDebt: string;
    debtorEnrollments: (n: number) => string;
    activeStudents: string;
    totalRegistered: (n: number) => string;
    groupsCount: string;
    avgAttendance: (v: string) => string;
    revenueDynamics: string;
    last6Months: string;
    bar: string;
    area: string;
    financeLink: string;
    noPayments6m: string;
    revenueBreakdown: string;
    cashCardRatio: string;
    noPayments: string;
    cashPayment: string;
    cardPayment: string;
    leadsFunnel: string;
    allLink: string;
    totalLabel: string;
    conversion: (v: number) => string;
    funnelLabels: Record<FunnelKey, string>;
    todayLessons: string;
    attendanceLink: string;
    todayLessonsDesc: string;
    noLessonsToday: string;
    topDebtors: string;
    topDebtorsDesc: string;
    noDebtors: string;
  }
> = {
  uz: {
    pageTitle: "Markaz holati",
    subtitleSuffix: "moliyaviy ko'rsatkichlar, lidlar va kunlik darslar",
    clear: "Tozalash",
    loadError: "Hisobotlarni yuklashda xatolik yuz berdi.",
    totalRevenue: "Jami daromad",
    cashShort: "Naqd",
    cardShort: "Karta",
    totalShort: "Jami",
    totalDebt: "Jami qarzdorlik",
    debtorEnrollments: (n) => `${n} ta qarzdor yozilish`,
    activeStudents: "Faol o'quvchilar",
    totalRegistered: (n) => `Jami ro'yxatda: ${n} ta`,
    groupsCount: "Guruhlar soni",
    avgAttendance: (v) => `O'rtacha davomat: ${v}%`,
    revenueDynamics: "Oylik daromad dinamikasi",
    last6Months: "Oxirgi 6 oy bo'yicha tushum o'zgarishi",
    bar: "Ustun",
    area: "Grafik",
    financeLink: "Moliya",
    noPayments6m: "Oxirgi 6 oyda to'lovlar mavjud emas.",
    revenueBreakdown: "Daromad tarkibi",
    cashCardRatio: "Tanlangan davrda naqd va karta nisbati",
    noPayments: "To'lovlar mavjud emas.",
    cashPayment: "Naqd to'lov",
    cardPayment: "Karta to'lov",
    leadsFunnel: "Lidlar voronkasi",
    allLink: "Hammasi",
    totalLabel: "Jami",
    conversion: (v) => `Konversiya: ${v}%`,
    funnelLabels: {
      new: "Yangi",
      contacted: "Bog'lanildi",
      trial: "Sinov darsida",
      enrolled: "O'quvchiga aylandi",
      lost: "Rad etildi",
    },
    todayLessons: "Bugungi darslar",
    attendanceLink: "Davomat",
    todayLessonsDesc: "Bugungi rejalashtirilgan mashg'ulotlar",
    noLessonsToday: "Bugun darslar rejalashtirilmagan.",
    topDebtors: "Top 5 qarzdor",
    topDebtorsDesc: "Eng katta qarzdorligi bor o'quvchilar",
    noDebtors: "Qarzdor o'quvchilar yo'q!",
  },
  ru: {
    pageTitle: "Состояние центра",
    subtitleSuffix: "финансовые показатели, лиды и уроки на сегодня",
    clear: "Сбросить",
    loadError: "Ошибка загрузки отчётов.",
    totalRevenue: "Общий доход",
    cashShort: "Наличные",
    cardShort: "Карта",
    totalShort: "Итого",
    totalDebt: "Общий долг",
    debtorEnrollments: (n) => `${n} записей с долгом`,
    activeStudents: "Активные ученики",
    totalRegistered: (n) => `Всего в базе: ${n}`,
    groupsCount: "Количество групп",
    avgAttendance: (v) => `Средняя посещаемость: ${v}%`,
    revenueDynamics: "Динамика выручки по месяцам",
    last6Months: "Изменение поступлений за последние 6 месяцев",
    bar: "Столбцы",
    area: "График",
    financeLink: "Финансы",
    noPayments6m: "За последние 6 месяцев оплат не было.",
    revenueBreakdown: "Структура дохода",
    cashCardRatio: "Соотношение наличных и карты за период",
    noPayments: "Оплат пока нет.",
    cashPayment: "Оплата наличными",
    cardPayment: "Оплата картой",
    leadsFunnel: "Воронка лидов",
    allLink: "Все",
    totalLabel: "Всего",
    conversion: (v) => `Конверсия: ${v}%`,
    funnelLabels: {
      new: "Новый",
      contacted: "Связались",
      trial: "Пробный урок",
      enrolled: "Стал учеником",
      lost: "Отказ",
    },
    todayLessons: "Уроки на сегодня",
    attendanceLink: "Посещаемость",
    todayLessonsDesc: "Запланированные занятия на сегодня",
    noLessonsToday: "На сегодня уроки не запланированы.",
    topDebtors: "Топ 5 должников",
    topDebtorsDesc: "Ученики с наибольшей задолженностью",
    noDebtors: "Должников нет!",
  },
  en: {
    pageTitle: "Center Overview",
    subtitleSuffix: "financial metrics, leads, and today's lessons",
    clear: "Reset",
    loadError: "Failed to load reports.",
    totalRevenue: "Total revenue",
    cashShort: "Cash",
    cardShort: "Card",
    totalShort: "Total",
    totalDebt: "Total debt",
    debtorEnrollments: (n) => `${n} overdue enrollments`,
    activeStudents: "Active students",
    totalRegistered: (n) => `Total registered: ${n}`,
    groupsCount: "Total groups",
    avgAttendance: (v) => `Avg. attendance: ${v}%`,
    revenueDynamics: "Monthly revenue trend",
    last6Months: "Revenue change over the last 6 months",
    bar: "Bar",
    area: "Area",
    financeLink: "Finance",
    noPayments6m: "No payments in the last 6 months.",
    revenueBreakdown: "Revenue breakdown",
    cashCardRatio: "Cash vs. card ratio for selected period",
    noPayments: "No payments yet.",
    cashPayment: "Cash payments",
    cardPayment: "Card payments",
    leadsFunnel: "Leads funnel",
    allLink: "View all",
    totalLabel: "Total",
    conversion: (v) => `Conversion: ${v}%`,
    funnelLabels: {
      new: "New",
      contacted: "Contacted",
      trial: "Trial lesson",
      enrolled: "Enrolled",
      lost: "Lost",
    },
    todayLessons: "Today's lessons",
    attendanceLink: "Attendance",
    todayLessonsDesc: "Scheduled classes for today",
    noLessonsToday: "No lessons scheduled today.",
    topDebtors: "Top 5 debtors",
    topDebtorsDesc: "Students with the highest outstanding balance",
    noDebtors: "No debtors!",
  },
};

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
            <span className="font-num font-semibold text-slate-900">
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
  const { lang, t } = useLanguage();
  const copy = COPY[lang];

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
          toast.error(copy.loadError);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, activeBranchId, copy.loadError]);

  const totalRev = dashboard ? Number.parseFloat(dashboard.total_revenue) : 0;
  const cashRev = dashboard ? Number.parseFloat(dashboard.cash_revenue) : 0;
  const cardRev = dashboard ? Number.parseFloat(dashboard.card_revenue) : 0;
  const cashPct = totalRev > 0 ? Math.round((cashRev / totalRev) * 100) : 0;
  const cardPct = totalRev > 0 ? 100 - cashPct : 0;

  const revenuePieData = [
    { name: copy.cashShort, value: cashRev },
    { name: copy.cardShort, value: cardRev },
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
            {copy.pageTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch
              ? `${activeBranch.name} — `
              : `${t.common.allBranches} — `}
            {copy.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs sm:w-auto sm:flex-row sm:items-center sm:p-1.5">
          <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400 sm:flex">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
            <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
              <DatePicker
                value={startDate}
                onChange={setStartDate}
                align="left"
              />
              <span className="hidden text-xs text-slate-400 sm:inline">—</span>
              <DatePicker value={endDate} onChange={setEndDate} align="right" />
            </div>

            <span className="hidden text-xs text-slate-400 sm:inline">—</span>
            <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
              <DatePicker
                value={startDate}
                onChange={setStartDate}
                align="left"
              />
              <span className="hidden text-xs text-slate-400 sm:inline">—</span>
              <DatePicker value={endDate} onChange={setEndDate} align="right" />
            </div>
          </div>
          {(startDate || endDate) && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center sm:w-auto"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {copy.clear}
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
                  {copy.totalRevenue}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p className="font-num mt-3 text-[24px] font-extrabold tracking-tight text-slate-900">
                {formatUZS(dashboard.total_revenue)}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {copy.cashShort}: {formatUZS(dashboard.cash_revenue)}
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-rose-500 to-orange-400" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  {copy.totalDebt}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="font-num mt-3 text-[24px] font-extrabold tracking-tight text-slate-900">
                {formatUZS(dashboard.total_debt)}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {copy.debtorEnrollments(dashboard.debtors_count)}
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  {copy.activeStudents}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/70">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <p className="font-num mt-3 text-[24px] font-extrabold tracking-tight text-slate-900">
                {dashboard.active_enrollments} {t.common.pcs}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                {copy.totalRegistered(dashboard.total_students)}
              </p>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-500">
                  {copy.groupsCount}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/70">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <p className="font-num mt-3 text-[24px] font-extrabold tracking-tight text-slate-900">
                {dashboard.total_groups} {t.common.pcs}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                {copy.avgAttendance(avgAttendance)}
              </p>
            </Card>
          </>
        )}
      </div>

      {/* AI Business Analyst */}
      <AiInsightsCard branchId={activeBranchId} />

      {/* Revenue Dynamics + Breakdown Donut */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold tracking-tight text-slate-900">
                {copy.revenueDynamics}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {copy.last6Months}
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
                  {copy.bar}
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
                  {copy.area}
                </button>
              </div>
              <Link
                to="/finance"
                className="text-theme flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                {copy.financeLink}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              {copy.totalShort}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              {copy.cashShort}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
              {copy.cardShort}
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
                      name={copy.cashShort}
                      fill="url(#barCash)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="karta"
                      name={copy.cardShort}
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
                      name={copy.totalShort}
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
                      name={copy.cashShort}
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
                      name={copy.cardShort}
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
              {copy.noPayments6m}
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-6 lg:col-span-2">
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">
              {copy.revenueBreakdown}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {copy.cashCardRatio}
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
                  {copy.totalShort}
                </span>
                <span className="font-num mt-0.5 text-lg font-extrabold text-slate-900">
                  {totalRev >= 1_000_000
                    ? `${(totalRev / 1_000_000).toFixed(1)}M`
                    : formatUZS(totalRev)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex h-52 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              {copy.noPayments}
            </div>
          )}

          <div className="mt-auto space-y-3.5 border-t border-slate-100 pt-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <Banknote className="h-4 w-4 text-blue-600" />
                  {copy.cashPayment}
                </span>
                <span className="font-num font-bold text-slate-900">
                  {dashboard
                    ? formatUZS(dashboard.cash_revenue)
                    : `0 ${t.common.currency}`}{" "}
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
                  {copy.cardPayment}
                </span>
                <span className="font-num font-bold text-slate-900">
                  {dashboard
                    ? formatUZS(dashboard.card_revenue)
                    : `0 ${t.common.currency}`}{" "}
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
                {copy.leadsFunnel}
              </h3>
            </div>
            <Link
              to="/leads"
              className="text-theme flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              {copy.allLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-500">
              {copy.totalLabel}:{" "}
              <span className="font-num font-bold text-slate-900">
                {funnel?.total ?? 0} {t.common.pcs}
              </span>
            </span>
            <Badge variant="success" dot>
              {copy.conversion(funnel?.conversion_rate ?? 0)}
            </Badge>
          </div>

          <div className="mt-4 space-y-3">
            {FUNNEL_KEYS.map((key) => {
              const count = funnel ? funnel[key] : 0;
              const pct =
                funnel && funnel.total > 0
                  ? Math.round((count / funnel.total) * 100)
                  : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {copy.funnelLabels[key]}
                    </span>
                    <span className="font-num font-bold text-slate-900">
                      {count}{" "}
                      <span className="font-medium text-slate-500">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${FUNNEL_COLORS[key]} transition-all duration-500`}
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
                {copy.todayLessons}
              </h3>
            </div>
            <Link
              to="/attendance"
              className="text-theme flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              {copy.attendanceLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-2 text-xs text-slate-500">{copy.todayLessonsDesc}</p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.today_lessons.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl bg-slate-50 text-sm text-slate-500">
                <Clock className="h-6 w-6 text-slate-400" />
                {copy.noLessonsToday}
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
                        className="hover:text-theme block truncate text-sm font-semibold text-slate-900"
                      >
                        {lesson.group_title}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {lesson.course_title} • {lesson.teacher_name}
                      </p>
                    </div>
                  </div>
                  <Badge variant="info" dot>
                    <span className="font-num">
                      {lesson.start_time}–{lesson.end_time}
                    </span>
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
                {copy.topDebtors}
              </h3>
            </div>
            <Link
              to="/finance"
              className="text-theme flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              {copy.financeLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-2 text-xs text-slate-500">{copy.topDebtorsDesc}</p>

          <div className="mt-4 space-y-2.5">
            {!analytics || analytics.top_debtors.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-xl bg-emerald-50/90 text-sm font-semibold text-emerald-700">
                {copy.noDebtors}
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
                      <span className="absolute -left-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {d.student_name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {d.group_title}
                      </p>
                    </div>
                  </div>
                  <span className="font-num shrink-0 text-xs font-bold text-rose-600">
                    {formatUZS(d.debt_amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
