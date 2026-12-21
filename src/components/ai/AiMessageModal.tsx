import { AxiosError } from "axios";
import { Check, Copy, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { aiApi, type AiMessageTone, type AiMessageType } from "@/api/ai.api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface AiMessageModalProps {
  open: boolean;
  onClose: () => void;
  messageType: AiMessageType;
  recipientName: string;
  contextText?: string;
}

const TONE_OPTIONS: { value: AiMessageTone; label: string }[] = [
  { value: "friendly", label: "Do'stona" },
  { value: "formal", label: "Rasmiy" },
  { value: "urgent", label: "Tezkor" },
];

export function AiMessageModal({
  open,
  onClose,
  messageType,
  recipientName,
  contextText = "",
}: AiMessageModalProps) {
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
      });
      setText(result);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      toast.error(
        axiosErr.response?.data?.detail ||
          "Xabar yaratishda xatolik yuz berdi.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Xabar matni nusxalandi!");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={messageType === "lead" ? "AI Lid xabari" : "AI To'lov eslatmasi"}
      description={`${recipientName} uchun tayyor o'zbekcha Telegram/SMS matn`}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-600">Xabar ohangi</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {TONE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTone(opt.value)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                  tone === opt.value
                    ? "bg-white text-theme shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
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
          {text ? "Qayta yaratish" : "Xabar yaratish"}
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
                Yopish
              </Button>
              <Button size="sm" onClick={() => void handleCopy()}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Nusxalandi
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Nusxa olish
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
