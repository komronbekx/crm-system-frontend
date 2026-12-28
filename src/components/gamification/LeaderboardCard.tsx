import { Award, Medal, Trophy } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  gamificationApi,
  type LeaderboardEntry,
  type LeaderboardPeriod,
} from "@/api/gamification.api";
import { useLanguage, type Lang } from "@/context/LanguageContext";

interface LeaderboardCardProps {
  groupId?: string;
  refreshKey?: number;
  limit?: number;
}

const COPY: Record<
  Lang,
  {
    title: string;
    month: string;
    all: string;
    points: string;
    empty: string;
    loading: string;
    othersTitle: string;
  }
> = {
  uz: {
    title: "Top-3 reyting",
    month: "Shu oy",
    all: "Barcha vaqt",
    points: "ball",
    empty:
      "Hozircha ballar yo'q. Darsda davomat yoki faollik uchun ball bering.",
    loading: "Yuklanmoqda...",
    othersTitle: "Umumiy reyting",
  },
  ru: {
    title: "Топ-3 рейтинг",
    month: "Этот месяц",
    all: "Всё время",
    points: "баллов",
    empty: "Баллов пока нет. Начисляйте баллы за посещаемость или активность.",
    loading: "Загрузка...",
    othersTitle: "Общий рейтинг",
  },
  en: {
    title: "Top-3 Leaderboard",
    month: "This month",
    all: "All time",
    points: "pts",
    empty: "No points yet. Mark attendance or award points for activity.",
    loading: "Loading...",
    othersTitle: "Full ranking",
  },
};

const PODIUM_STYLES: Record<
  number,
  { ring: string; badge: string; iconColor: string; height: string }
> = {
  1: {
    ring: "border-amber-400/40 bg-amber-400/12 dark:border-amber-400/30 dark:bg-amber-400/10",
    badge: "bg-amber-500 text-white shadow-xs",
    iconColor: "text-amber-500 dark:text-amber-400",
    height: "sm:order-2 sm:py-5",
  },
  2: {
    ring: "border-slate-400/30 bg-white/65 dark:border-white/15 dark:bg-white/[0.06]",
    badge: "bg-slate-900 text-white dark:bg-white dark:text-slate-950",
    iconColor: "text-slate-500 dark:text-slate-300",
    height: "sm:order-1 sm:mt-4 sm:py-4",
  },
  3: {
    ring: "border-orange-400/35 bg-orange-400/10 dark:border-orange-400/25 dark:bg-orange-400/10",
    badge: "bg-orange-500 text-white shadow-xs",
    iconColor: "text-orange-500 dark:text-orange-400",
    height: "sm:order-3 sm:mt-6 sm:py-3.5",
  },
};

export function LeaderboardCard({
  groupId,
  refreshKey = 0,
  limit = 10,
}: LeaderboardCardProps) {
  const { lang } = useLanguage();
  const c = COPY[lang];

  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const [topThree, setTopThree] = useState<LeaderboardEntry[]>([]);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await gamificationApi.getLeaderboard({
        group_id: groupId,
        period,
        limit,
      });
      setTopThree(data.top_three);
      setEntries(data.entries);
    } catch {
      setTopThree([]);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [groupId, period, limit]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard, refreshKey]);

  const rest = entries.slice(3);

  return (
    <div className="glass-card rounded-[26px] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
            <Trophy className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {c.title}
          </h3>
        </div>

        <div className="inline-flex rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-150 ${
              period === "month"
                ? "bg-slate-900 text-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {c.month}
          </button>
          <button
            type="button"
            onClick={() => setPeriod("all")}
            className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-150 ${
              period === "all"
                ? "bg-slate-900 text-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {c.all}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-400 dark:text-slate-500">
          {c.loading}
        </div>
      ) : topThree.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-slate-900/12 bg-white/40 py-10 text-center text-sm text-slate-500 dark:border-white/12 dark:bg-white/[0.02] dark:text-slate-400">
          {c.empty}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            {topThree.map((item) => {
              const style = PODIUM_STYLES[item.rank] ?? PODIUM_STYLES[3];
              const Icon =
                item.rank === 1 ? Trophy : item.rank === 2 ? Medal : Award;
              return (
                <div
                  key={item.student_id}
                  className={`flex flex-col items-center rounded-[22px] border p-4 text-center backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 ${style.ring} ${style.height}`}
                >
                  <span
                    className={`mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full font-num text-xs font-bold ${style.badge}`}
                  >
                    {item.rank}
                  </span>
                  <Icon className={`mb-1.5 h-5 w-5 ${style.iconColor}`} />
                  <p className="line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                    {item.full_name}
                  </p>
                  <p className="font-num mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {item.total_points} {c.points}
                  </p>
                </div>
              );
            })}
          </div>

          {rest.length > 0 && (
            <div className="border-t border-slate-900/[0.06] pt-3.5 dark:border-white/[0.08]">
              <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
                {c.othersTitle}
              </p>
              <div className="space-y-1">
                {rest.map((item) => (
                  <div
                    key={item.student_id}
                    className="flex items-center justify-between rounded-2xl px-3 py-2 text-sm transition-colors hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-num w-6 text-xs font-bold text-slate-400 dark:text-slate-500">
                        #{item.rank}
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {item.full_name}
                      </span>
                    </div>
                    <span className="font-num rounded-full bg-slate-900/[0.05] px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                      {item.total_points} {c.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
