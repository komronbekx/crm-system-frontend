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
    ring: "border-amber-300/80 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-500/10",
    badge: "bg-amber-500 text-white",
    iconColor: "text-amber-500",
    height: "sm:order-2 sm:py-5",
  },
  2: {
    ring: "border-slate-300/80 bg-slate-50/80 dark:border-slate-500/40 dark:bg-slate-500/10",
    badge: "bg-slate-500 text-white",
    iconColor: "text-slate-400",
    height: "sm:order-1 sm:mt-4 sm:py-4",
  },
  3: {
    ring: "border-orange-300/80 bg-orange-50/70 dark:border-orange-500/40 dark:bg-orange-500/10",
    badge: "bg-orange-500 text-white",
    iconColor: "text-orange-500",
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
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="bg-theme-soft text-theme flex h-9 w-9 items-center justify-center rounded-xl">
            <Trophy className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900">{c.title}</h3>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
              period === "month"
                ? "bg-theme-gradient shadow-theme text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {c.month}
          </button>
          <button
            type="button"
            onClick={() => setPeriod("all")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
              period === "all"
                ? "bg-theme-gradient shadow-theme text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {c.all}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm text-slate-400">
          {c.loading}
        </div>
      ) : topThree.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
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
                  className={`flex flex-col items-center rounded-2xl border p-4 text-center ${style.ring} ${style.height}`}
                >
                  <span
                    className={`mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${style.badge}`}
                  >
                    {item.rank}
                  </span>
                  <Icon className={`mb-1.5 h-5 w-5 ${style.iconColor}`} />
                  <p className="line-clamp-1 text-sm font-bold text-slate-900">
                    {item.full_name}
                  </p>
                  <p className="font-num mt-0.5 text-xs font-semibold text-slate-600">
                    {item.total_points} {c.points}
                  </p>
                </div>
              );
            })}
          </div>

          {rest.length > 0 && (
            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-xs font-semibold text-slate-500">
                {c.othersTitle}
              </p>
              <div className="space-y-1.5">
                {rest.map((item) => (
                  <div
                    key={item.student_id}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-num w-5 text-xs font-bold text-slate-400">
                        #{item.rank}
                      </span>
                      <span className="font-medium text-slate-800">
                        {item.full_name}
                      </span>
                    </div>
                    <span className="font-num text-xs font-bold text-slate-700">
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
