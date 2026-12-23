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
    <Card className="relative overflow-hidden p-5">
      <div className="bg-theme-gradient absolute inset-x-0 top-0 h-1" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-theme-soft text-theme flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {textCopy.title}
            </h3>
            <p className="text-xs text-slate-500">{textCopy.subtitle}</p>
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
        <div className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-700">
          {summary}
        </div>
      )}
    </Card>
  );
}
