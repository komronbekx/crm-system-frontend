import { AxiosError } from "axios";
import { RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { aiApi } from "@/api/ai.api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AiInsightsCardProps {
  branchId: string | null;
}

export function AiInsightsCard({ branchId }: AiInsightsCardProps) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const text = await aiApi.getDashboardInsights(branchId);
      setSummary(text);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      toast.error(
        axiosErr.response?.data?.detail ||
          "AI tahlil olishda xatolik yuz berdi.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="relative overflow-hidden p-5">
      <div className="absolute inset-x-0 top-0 h-1 bg-theme-gradient" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-soft text-theme">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              AI Biznes Tahlilchi
            </h3>
            <p className="text-xs text-slate-500">
              Daromad, lidlar voronkasi va qarzdorlik bo'yicha qisqa xulosa va
              tavsiyalar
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
              Yangilash
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Tahlil qilish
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
