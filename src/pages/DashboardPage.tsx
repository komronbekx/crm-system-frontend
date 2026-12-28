import {
  AlertCircle,
  ArrowRight,
  Banknote,
  BarChart3,
  Calendar,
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
import { LeaderboardCard } from "@/components/gamification/LeaderboardCard";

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
    debtorEnrollments: (n) => `${n} ta qarzdor`,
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
    <div className="min-w-[180px] rounded-2xl border border-white/10 bg-slate-900/95 p-3.5 text-white shadow-[0_18px_42px_-12px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:border-slate-900/10 dark:bg-white/95 dark:text-slate-950 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.6)]">
      {label && (
        <p className="mb-2 border-b border-white/10 pb-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-white/60 dark:border-slate-900/10 dark:text-slate-500">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? "item"}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-2 text-white/75 dark:text-slate-600">
              <span
                className="h-2 w-2 rounded-full ring-2 ring-white/20 dark:ring-slate-900/15"
                style={{ backgroundColor: entry.color ?? "#ffffff" }}
              />
              {entry.name}
            </span>
            <span className="font-num font-bold text-white dark:text-slate-950">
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
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
            {copy.pageTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch
              ? `${activeBranch.name} — `
              : `${t.common.allBranches} — `}
            {copy.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 rounded-3xl border border-white/80 bg-white/70 p-2 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl sm:w-auto sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 dark:border-white/10 dark:bg-white/[0.06] dark:shadow-none">
          <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-500 sm:flex dark:bg-white/[0.08] dark:text-slate-400">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
            <DatePicker
              value={startDate}
              onChange={setStartDate}
              align="left"
            />
            <span className="hidden text-xs text-slate-400 sm:inline">—</span>
            <DatePicker value={endDate} onChange={setEndDate} align="right" />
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

      {/* Top Bento Row: Hero Revenue + 2x2 Compact KPIs + Top Students Leaderboard */}
      {loading || !dashboard ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-[26px] bg-slate-900/[0.05] lg:col-span-5 dark:bg-white/[0.05]" />
          <div className="grid grid-cols-2 gap-4 lg:col-span-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-[136px] animate-pulse rounded-[24px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-[26px] bg-slate-900/[0.05] lg:col-span-3 dark:bg-white/[0.05]" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Hero Revenue + Breakdown Donut Card */}
          <Card className="flex flex-col justify-between p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                  <Wallet className="h-3.5 w-3.5" />
                </span>
                {copy.totalRevenue}
              </div>
              <span className="delta-pill-up inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {copy.cashCardRatio}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="font-num text-3xl font-bold tracking-tight text-slate-900 sm:text-[34px] dark:text-white">
                  {formatUZS(dashboard.total_revenue)}
                </p>

                <div className="mt-4 space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                        <Banknote className="h-3.5 w-3.5 text-slate-900 dark:text-white" />
                        {copy.cashPayment}
                      </span>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {formatUZS(dashboard.cash_revenue)}{" "}
                        <span className="font-medium text-slate-400">
                          ({cashPct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500 dark:bg-white"
                        style={{ width: `${cashPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                        <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                        {copy.cardPayment}
                      </span>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {formatUZS(dashboard.card_revenue)}{" "}
                        <span className="font-medium text-slate-400">
                          ({cardPct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-slate-400 transition-all duration-500 dark:bg-slate-500"
                        style={{ width: `${cardPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {totalRev > 0 ? (
                <div className="relative mx-auto h-32 w-32 shrink-0 sm:mx-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenuePieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={58}
                        paddingAngle={5}
                        cornerRadius={6}
                        stroke="none"
                      >
                        {revenuePieData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={idx === 0 ? "var(--obsidian)" : "#94a3b8"}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<RevenueTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      {copy.totalShort}
                    </span>
                    <span className="font-num text-xs font-extrabold text-slate-900 dark:text-white">
                      {totalRev >= 1_000_000
                        ? `${(totalRev / 1_000_000).toFixed(1)}M`
                        : formatUZS(totalRev)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex h-28 w-28 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-900/10 bg-white/40 px-2 text-center text-[11px] font-medium text-slate-400 sm:mx-0 dark:border-white/10 dark:bg-white/[0.03]">
                  {copy.noPayments}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-900/[0.06] pt-3 text-xs dark:border-white/[0.08]">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {copy.revenueBreakdown}
              </span>
              <Link
                to="/finance"
                className="inline-flex items-center gap-1 font-semibold text-slate-800 transition-opacity hover:opacity-70 dark:text-slate-200"
              >
                {copy.financeLink}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          {/* Middle 2x2 Compact KPI Bento */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-4">
            <Card className="flex flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {copy.totalDebt}
                </span>
                <span className="delta-pill-down flex h-7 w-7 shrink-0 items-center justify-center">
                  <AlertCircle className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-num truncate text-[19px] font-bold tracking-tight text-slate-900 dark:text-white">
                  {formatUZS(dashboard.total_debt)}
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-rose-600 dark:text-rose-300">
                  {copy.debtorEnrollments(dashboard.debtors_count)}
                </p>
              </div>
            </Card>

            <Card className="flex flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {copy.activeStudents}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                  <Users className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-num text-[24px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                  {dashboard.active_enrollments}{" "}
                  <span className="text-xs font-semibold text-slate-400">
                    {t.common.pcs}
                  </span>
                </p>
                <p className="mt-1.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {copy.totalRegistered(dashboard.total_students)}
                </p>
              </div>
            </Card>

            <Card className="flex flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {copy.groupsCount}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/12 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-num text-[24px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                  {dashboard.total_groups}{" "}
                  <span className="text-xs font-semibold text-slate-400">
                    {t.common.pcs}
                  </span>
                </p>
                <div className="mt-2 space-y-1">
                  <span className="block truncate text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {copy.avgAttendance(avgAttendance)}
                  </span>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-all duration-500 dark:bg-white"
                      style={{ width: `${avgAttendance}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="flex flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {copy.leadsFunnel}
                </span>
                <span className="delta-pill-up flex h-7 w-7 shrink-0 items-center justify-center">
                  <UserPlus className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-num text-[24px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                  {funnel?.conversion_rate ?? 0}%
                </p>
                <p className="mt-1.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {copy.totalLabel}:{" "}
                  <span className="font-num font-bold text-slate-800 dark:text-slate-200">
                    {funnel?.total ?? 0} {t.common.pcs}
                  </span>
                </p>
              </div>
            </Card>
          </div>

          {/* Right Slot: Top Students Leaderboard */}
          <div className="lg:col-span-3">
            <LeaderboardCard />
          </div>
        </div>
      )}

      {/* AI Business Analyst */}
      <AiInsightsCard branchId={activeBranchId} />

      {/* Bottom Bento Row: Revenue Chart + Leads Funnel + Top 5 Debtors */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Revenue Dynamics Chart */}
        <Card className="p-6 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                {copy.revenueDynamics}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {copy.last6Months}
              </p>
            </div>

            <div className="flex items-center rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
              <button
                type="button"
                onClick={() => setChartType("bar")}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all duration-150 ${
                  chartType === "bar"
                    ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                {copy.bar}
              </button>
              <button
                type="button"
                onClick={() => setChartType("area")}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all duration-150 ${
                  chartType === "area"
                    ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                {copy.area}
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {copy.totalShort}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-900 dark:bg-white" />
              {copy.cashShort}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              {copy.cardShort}
            </span>
          </div>

          {hasTrendData ? (
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "bar" ? (
                  <BarChart
                    data={trendData}
                    margin={{ top: 10, right: 4, left: 0, bottom: 0 }}
                    barGap={6}
                  >
                    <defs>
                      <linearGradient id="barCash" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                      <linearGradient id="barCard" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#cbd5e1" />
                        <stop offset="100%" stopColor="#94a3b8" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="rgba(148, 163, 184, 0.2)"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11.5, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatAxisValue(Number(v))}
                      tick={{ fontSize: 11.5, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <Tooltip
                      content={<RevenueTooltip />}
                      cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
                    />
                    <Bar
                      dataKey="naqd"
                      name={copy.cashShort}
                      fill="url(#barCash)"
                      radius={[10, 10, 4, 4]}
                      maxBarSize={24}
                    />
                    <Bar
                      dataKey="karta"
                      name={copy.cardShort}
                      fill="url(#barCard)"
                      radius={[10, 10, 4, 4]}
                      maxBarSize={24}
                    />
                  </BarChart>
                ) : (
                  <AreaChart
                    data={trendData}
                    margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="revTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.22}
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
                          stopColor="#0f172a"
                          stopOpacity={0.14}
                        />
                        <stop
                          offset="95%"
                          stopColor="#0f172a"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="rgba(148, 163, 184, 0.2)"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11.5, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatAxisValue(Number(v))}
                      tick={{ fontSize: 11.5, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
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
                      stroke="#0f172a"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: "#0f172a", strokeWidth: 0 }}
                      activeDot={{ r: 4.5 }}
                      fillOpacity={1}
                      fill="url(#revCash)"
                    />
                    <Area
                      type="monotone"
                      dataKey="karta"
                      name={copy.cardShort}
                      stroke="#94a3b8"
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: "#94a3b8", strokeWidth: 0 }}
                      activeDot={{ r: 4.5 }}
                      fillOpacity={0}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-60 items-center justify-center rounded-[22px] border border-dashed border-slate-900/10 bg-white/40 text-sm font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
              {copy.noPayments6m}
            </div>
          )}
        </Card>

        {/* Leads Funnel (Pipeline style) */}
        <Card className="flex flex-col p-6 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                {copy.leadsFunnel}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {copy.totalLabel}:{" "}
                <span className="font-num font-bold text-slate-900 dark:text-white">
                  {funnel?.total ?? 0} {t.common.pcs}
                </span>
              </p>
            </div>
            <Link
              to="/leads"
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 transition-opacity hover:opacity-70 dark:text-slate-200"
            >
              {copy.allLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 flex-1 space-y-3.5">
            {FUNNEL_KEYS.map((key) => {
              const count = funnel ? funnel[key] : 0;
              const pct =
                funnel && funnel.total > 0
                  ? Math.round((count / funnel.total) * 100)
                  : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {copy.funnelLabels[key]}
                    </span>
                    <span className="font-num font-bold text-slate-900 dark:text-white">
                      {count}{" "}
                      <span className="font-medium text-slate-400">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full ${FUNNEL_COLORS[key]} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-900/[0.05] bg-white/55 px-3.5 py-2.5 text-xs dark:border-white/[0.07] dark:bg-white/[0.04]">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {copy.leadsFunnel}
            </span>
            <Badge variant="success" dot>
              {copy.conversion(funnel?.conversion_rate ?? 0)}
            </Badge>
          </div>
        </Card>

        {/* Top 5 Debtors (Leaderboard style) */}
        <Card className="flex flex-col p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                {copy.topDebtors}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {copy.topDebtorsDesc}
              </p>
            </div>
            <Link
              to="/finance"
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 transition-opacity hover:opacity-70 dark:text-slate-200"
            >
              {copy.financeLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 flex-1 space-y-2">
            {!analytics || analytics.top_debtors.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-[22px] bg-emerald-500/10 text-sm font-semibold text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-300">
                {copy.noDebtors}
              </div>
            ) : (
              analytics.top_debtors.map((d, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={d.enrollment_id}
                    className={`flex items-center justify-between gap-2.5 transition-colors ${
                      isTop
                        ? "glass-row-active px-3 py-3"
                        : "rounded-2xl px-2.5 py-2 hover:bg-white/60 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="font-num w-3.5 shrink-0 text-[11px] font-bold text-slate-400">
                        {idx + 1}
                      </span>
                      <div
                        className={`flex shrink-0 items-center justify-center rounded-full font-bold ${
                          isTop
                            ? "h-10 w-10 bg-rose-500/12 text-xs text-rose-700 ring-2 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300"
                            : "h-8 w-8 bg-slate-900/[0.06] text-[10.5px] text-slate-700 dark:bg-white/[0.08] dark:text-slate-200"
                        }`}
                      >
                        {getInitials(d.student_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                          {d.student_name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {d.group_title}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-num shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                        isTop
                          ? "bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {formatUZS(d.debt_amount)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
