import { AxiosError } from "axios";
import { Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { useLanguage, type Lang } from "@/context/LanguageContext";

interface ParentMonthlyReportModalProps {
  open: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  isTelegramConnected?: boolean;
}

interface PreviewResponse {
  text: string;
  telegram_connected: boolean;
}

interface CopySchema {
  title: string;
  desc: (name: string) => string;
  monthLabel: string;
  generateBtn: string;
  messageLabel: string;
  messagePlaceholder: string;
  notConnectedHint: string;
  sendBtn: string;
  genError: string;
  sendSuccess: string;
  sendError: string;
  emptyWarning: string;
}

const COPY: Record<Lang, CopySchema> = {
  uz: {
    title: "AI oylik xulosa",
    desc: (name) => `${name} ning ota-onasiga Telegram orqali oylik hisobot`,
    monthLabel: "Hisobot oyi",
    generateBtn: "AI bilan yaratish",
    messageLabel: "Xabar matni (yuborishdan oldin tahrirlashingiz mumkin)",
    messagePlaceholder:
      "Avval «AI bilan yaratish» tugmasini bosing yoki matnni o'zingiz yozing...",
    notConnectedHint:
      "Bu o'quvchining ota-onasi hali Telegramga ulanmagan. Xabarni yuborish uchun avval «Telegram ulash» orqali ulang.",
    sendBtn: "Telegramga yuborish",
    genError: "AI xulosa yaratishda xatolik yuz berdi.",
    sendSuccess: "Oylik hisobot Telegramga yuborildi!",
    sendError: "Telegramga yuborishda xatolik yuz berdi.",
    emptyWarning: "Avval xabar matnini yarating yoki kiriting.",
  },
  ru: {
    title: "AI ежемесячный отчёт",
    desc: (name) => `Ежемесячный отчёт для родителей: ${name}`,
    monthLabel: "Месяц отчёта",
    generateBtn: "Создать с AI",
    messageLabel: "Текст сообщения (можно отредактировать перед отправкой)",
    messagePlaceholder:
      "Нажмите «Создать с AI» или введите текст самостоятельно...",
    notConnectedHint:
      "Родитель ученика ещё не подключён к Telegram. Сначала подключите через «Telegram ulash».",
    sendBtn: "Отправить в Telegram",
    genError: "Не удалось создать AI-отчёт.",
    sendSuccess: "Отчёт успешно отправлен в Telegram!",
    sendError: "Ошибка при отправке в Telegram.",
    emptyWarning: "Сначала создайте или введите текст сообщения.",
  },
  en: {
    title: "AI monthly summary",
    desc: (name) => `Monthly Telegram progress report for ${name}'s parent`,
    monthLabel: "Report month",
    generateBtn: "Generate with AI",
    messageLabel: "Message text (editable before sending)",
    messagePlaceholder:
      "Click “Generate with AI” or write the message yourself...",
    notConnectedHint:
      "This student's parent is not connected to Telegram yet. Connect them first.",
    sendBtn: "Send to Telegram",
    genError: "Failed to generate AI summary.",
    sendSuccess: "Monthly report sent to Telegram!",
    sendError: "Failed to send message to Telegram.",
    emptyWarning: "Please generate or enter a message first.",
  },
};

function extractErr(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<{ detail?: string }>;
  return axiosErr.response?.data?.detail || fallback;
}

export function ParentMonthlyReportModal({
  open,
  onClose,
  studentId,
  studentName,
  isTelegramConnected = true,
}: ParentMonthlyReportModalProps) {
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const [month, setMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [text, setText] = useState("");
  const [telegramConnected, setTelegramConnected] =
    useState(isTelegramConnected);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setText("");
    setTelegramConnected(isTelegramConnected);
  }, [open, isTelegramConnected]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await apiClient.post<PreviewResponse>("/ai/parent-report/", {
        student_id: studentId,
        month,
        lang,
      });
      setText(res.data.text);
      setTelegramConnected(res.data.telegram_connected);
    } catch (err) {
      toast.error(extractErr(err, c.genError));
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) {
      toast.error(c.emptyWarning);
      return;
    }
    setSending(true);
    try {
      await apiClient.post("/ai/parent-report/send/", {
        student_id: studentId,
        month,
        text: text.trim(),
      });
      toast.success(c.sendSuccess);
      onClose();
    } catch (err) {
      toast.error(extractErr(err, c.sendError));
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!sending && !generating) onClose();
      }}
      title={c.title}
      description={c.desc(studentName)}
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.monthLabel}
            </label>
            <MonthPicker value={month} onChange={setMonth} className="w-full" />
          </div>
          <Button
            type="button"
            variant="secondary"
            isLoading={generating}
            disabled={sending}
            onClick={() => void handleGenerate()}
            className="w-full justify-center sm:w-auto"
          >
            <Sparkles className="h-4 w-4 text-slate-900 dark:text-white" />
            {c.generateBtn}
          </Button>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            {c.messageLabel}
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={c.messagePlaceholder}
            rows={6}
            className="w-full rounded-2xl border border-slate-900/[0.08] bg-white/75 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-150 placeholder:text-slate-400 hover:bg-white focus:border-slate-900/40 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:hover:bg-white/[0.08] dark:focus:border-white/30 dark:focus:bg-white/[0.08] dark:focus:ring-white/[0.08]"
          />
        </div>

        {!telegramConnected && (
          <p className="rounded-[18px] border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/12 dark:text-amber-300">
            {c.notConnectedHint}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
          <Button
            type="button"
            variant="secondary"
            disabled={sending || generating}
            onClick={onClose}
          >
            {t.common.cancel}
          </Button>
          <Button
            type="button"
            isLoading={sending}
            disabled={!telegramConnected || !text.trim() || generating}
            onClick={() => void handleSend()}
          >
            <Send className="h-4 w-4" />
            {c.sendBtn}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
