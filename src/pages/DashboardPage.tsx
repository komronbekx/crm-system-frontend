import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Calendar,
  CreditCard,
  GraduationCap,
  RotateCcw,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { reportsApi } from "@/api/reports.api";
import { AiInsightsCard } from "@/components/ai/AiInsightsCard";
import {
  COPY,
  FUNNEL_COLORS,
  FUNNEL_KEYS,
  getInitials,
} from "@/components/dashboard/dashboardData";
import {
  DashboardRevenueChart,
  RevenueTooltip,
} from "@/components/dashboard/DashboardRevenueChart";
import { LeaderboardCard } from "@/components/gamification/LeaderboardCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { DashboardAnalytics } from "@/types/dashboardAnalytics";
import type { DashboardReport, GroupReportItem } from "@/types/reports";
import { formatUZS } from "@/utils/format";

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
        <DashboardRevenueChart
          copy={copy}
          chartType={chartType}
          onChartTypeChange={setChartType}
          trendData={trendData}
          hasTrendData={hasTrendData}
        />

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
