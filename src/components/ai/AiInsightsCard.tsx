import { AxiosError } from "axios";
import { RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { aiApi } from "@/api/ai.api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

interface AiInsightsCardProps {
  branchId: string | null;
}

const COPY: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    analyze: string;
    refresh: string;
    error: string;
  }
> = {
  uz: {
    title: "AI Biznes Tahlilchi",
    subtitle:
      "Daromad, lidlar voronkasi va qarzdorlik bo'yicha qisqa xulosa va tavsiyalar",
    analyze: "Tahlil qilish",
    refresh: "Yangilash",
    error: "AI tahlil olishda xatolik yuz berdi.",
  },
  ru: {
    title: "AI Бизнес-аналитик",
    subtitle:
      "Краткое резюме и рекомендации по доходам, воронке лидов и задолженности",
    analyze: "Анализировать",
    refresh: "Обновить",
    error: "Не удалось получить AI-анализ.",
  },
  en: {
    title: "AI Business Analyst",
    subtitle:
      "Concise summary and recommendations on revenue, leads funnel, and debt",
    analyze: "Analyze",
    refresh: "Refresh",
    error: "Failed to load AI insights.",
  },
};

export function AiInsightsCard({ branchId }: AiInsightsCardProps) {
  const { lang } = useLanguage();
  const textCopy = COPY[lang];
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const text = await aiApi.getDashboardInsights(branchId, lang);
      setSummary(text);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      toast.error(axiosErr.response?.data?.detail || textCopy.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {textCopy.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {textCopy.subtitle}
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => void handleAnalyze()}
          isLoading={loading}
        >
          {summary ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              {textCopy.refresh}
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              {textCopy.analyze}
            </>
          )}
        </Button>
      </div>

      {summary && (
        <div className="mt-4 whitespace-pre-wrap rounded-[20px] border border-slate-900/[0.06] bg-white/55 p-4 text-sm leading-relaxed text-slate-700 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200">
          {summary}
        </div>
      )}
    </Card>
  );
}
