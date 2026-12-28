import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { useLanguage, type Lang } from "@/context/LanguageContext";

interface PaginationCopy {
  showing: (from: number, to: number, total: number) => string;
  prev: string;
  next: string;
  pageOf: (page: number, totalPages: number) => string;
}

const COPY: Record<Lang, PaginationCopy> = {
  uz: {
    showing: (from, to, total) => `${from}–${to} / jami ${total} ta`,
    prev: "Oldingi",
    next: "Keyingi",
    pageOf: (page, totalPages) => `${page} / ${totalPages}`,
  },
  ru: {
    showing: (from, to, total) => `${from}–${to} из ${total}`,
    prev: "Назад",
    next: "Далее",
    pageOf: (page, totalPages) => `${page} / ${totalPages}`,
  },
  en: {
    showing: (from, to, total) => `${from}–${to} of ${total}`,
    prev: "Previous",
    next: "Next",
    pageOf: (page, totalPages) => `${page} / ${totalPages}`,
  },
};

interface PaginationProps {
  page: number;
  totalCount: number;
  pageSize?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  totalCount,
  pageSize = 20,
  hasNext,
  hasPrev,
  onPageChange,
}: PaginationProps) {
  const { lang } = useLanguage();
  const c = COPY[lang];

  if (totalCount <= pageSize && !hasNext && !hasPrev) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalCount);
  const canPrev = hasPrev ?? page > 1;
  const canNext = hasNext ?? page < totalPages;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/50 px-4 py-3.5 sm:flex-row sm:px-6 dark:border-white/10">
      <p className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
        {c.showing(from, to, totalCount)}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canPrev}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {c.prev}
        </Button>

        <span className="font-num min-w-12 rounded-full bg-slate-900/[0.06] px-3 py-1 text-center text-xs font-bold text-slate-800 dark:bg-white/10 dark:text-slate-100">
          {c.pageOf(page, totalPages)}
        </span>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
        >
          {c.next}
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
