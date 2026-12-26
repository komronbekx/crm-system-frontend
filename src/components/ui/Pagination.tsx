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
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:px-6">
      <p className="text-xs font-medium tabular-nums text-slate-500">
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
          <ChevronLeft className="h-4 w-4" />
          {c.prev}
        </Button>

        <span className="min-w-12 text-center text-xs font-bold tabular-nums text-slate-700">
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
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
