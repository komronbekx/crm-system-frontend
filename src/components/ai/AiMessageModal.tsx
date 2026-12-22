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
          <p className="text-xs font-medium text-slate-600">{copy.toneLabel}</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {TONE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTone(key)}
                className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all ${
                  tone === key
                    ? "text-theme bg-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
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
          <div className="space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 outline-none focus:border-blue-600 focus:bg-white"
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
