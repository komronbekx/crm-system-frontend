import { AxiosError } from "axios";
import { Check, Copy, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { aiApi, type AiMessageTone, type AiMessageType } from "@/api/ai.api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

interface AiMessageModalProps {
  open: boolean;
  onClose: () => void;
  messageType: AiMessageType;
  recipientName: string;
  contextText?: string;
}

const COPY: Record<
  Lang,
  {
    leadTitle: string;
    debtorTitle: string;
    desc: (name: string) => string;
    toneLabel: string;
    tones: Record<AiMessageTone, string>;
    generate: string;
    regenerate: string;
    copiedToast: string;
    error: string;
  }
> = {
  uz: {
    leadTitle: "AI Lid xabari",
    debtorTitle: "AI To'lov eslatmasi",
    desc: (name) => `${name} uchun tayyor o'zbekcha Telegram/SMS matn`,
    toneLabel: "Xabar ohangi",
    tones: {
      friendly: "Do'stona",
      formal: "Rasmiy",
      urgent: "Tezkor",
    },
    generate: "Xabar yaratish",
    regenerate: "Qayta yaratish",
    copiedToast: "Xabar matni nusxalandi!",
    error: "Xabar yaratishda xatolik yuz berdi.",
  },
  ru: {
    leadTitle: "AI сообщение лиду",
    debtorTitle: "AI напоминание об оплате",
    desc: (name) => `Готовый текст для Telegram/SMS для ${name}`,
    toneLabel: "Тон сообщения",
    tones: {
      friendly: "Дружелюбный",
      formal: "Официальный",
      urgent: "Срочный",
    },
    generate: "Создать сообщение",
    regenerate: "Пересоздать",
    copiedToast: "Текст сообщения скопирован!",
    error: "Ошибка при создании сообщения.",
  },
  en: {
    leadTitle: "AI Lead Message",
    debtorTitle: "AI Payment Reminder",
    desc: (name) => `Ready-to-send Telegram/SMS message for ${name}`,
    toneLabel: "Message tone",
    tones: {
      friendly: "Friendly",
      formal: "Formal",
      urgent: "Urgent",
    },
    generate: "Generate message",
    regenerate: "Regenerate",
    copiedToast: "Message copied to clipboard!",
    error: "Failed to generate message.",
  },
};

const TONE_KEYS: AiMessageTone[] = ["friendly", "formal", "urgent"];

export function AiMessageModal({
  open,
  onClose,
  messageType,
  recipientName,
  contextText = "",
}: AiMessageModalProps) {
  const { lang, t } = useLanguage();
  const copy = COPY[lang];

  const [tone, setTone] = useState<AiMessageTone>("friendly");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setText("");
      setCopied(false);
    }
  }, [open, recipientName]);

  const handleGenerate = async () => {
    setLoading(true);
    setCopied(false);
    try {
      const result = await aiApi.generateMessage({
        message_type: messageType,
        recipient_name: recipientName,
        context_text: contextText,
        tone,
        lang,
      });
      setText(result);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      toast.error(axiosErr.response?.data?.detail || copy.error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(copy.copiedToast);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={messageType === "lead" ? copy.leadTitle : copy.debtorTitle}
      description={copy.desc(recipientName)}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            {copy.toneLabel}
          </p>
          <div className="grid grid-cols-3 gap-1 rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
            {TONE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTone(key)}
                className={`cursor-pointer rounded-full py-1.5 text-xs font-semibold transition-all duration-150 ${
                  tone === key
                    ? "bg-slate-900 text-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {copy.tones[key]}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={() => void handleGenerate()}
          isLoading={loading}
          className="w-full"
        >
          <Sparkles className="h-4 w-4" />
          {text ? copy.regenerate : copy.generate}
        </Button>

        {text && (
          <div className="space-y-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-slate-900/[0.08] bg-white/75 p-3.5 text-sm leading-relaxed text-slate-800 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-150 hover:bg-white focus:border-slate-900/40 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:bg-white/[0.08] dark:focus:border-white/30 dark:focus:bg-white/[0.08] dark:focus:ring-white/[0.08]"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={onClose}>
                {t.common.close}
              </Button>
              <Button size="sm" onClick={() => void handleCopy()}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    {t.common.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    {t.common.copy}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
