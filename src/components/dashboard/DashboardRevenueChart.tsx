import { BarChart3, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { formatUZS } from "@/utils/format";
import { formatAxisValue, type DashboardCopy } from "./dashboardData";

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

export function RevenueTooltip({ active, label, payload }: CustomTooltipProps) {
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

export interface RevenueTrendPoint {
  label: string;
  naqd: number;
  karta: number;
  jami: number;
}

interface DashboardRevenueChartProps {
  copy: DashboardCopy;
  chartType: "bar" | "area";
  onChartTypeChange: (type: "bar" | "area") => void;
  trendData: RevenueTrendPoint[];
  hasTrendData: boolean;
}

export function DashboardRevenueChart({
  copy,
  chartType,
  onChartTypeChange,
  trendData,
  hasTrendData,
}: DashboardRevenueChartProps) {
  return (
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
            onClick={() => onChartTypeChange("bar")}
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
            onClick={() => onChartTypeChange("area")}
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
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="revCash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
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
  );
}
