import { Check, Copy, ExternalLink, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface PublicApplyLinkModalProps {
  open: boolean;
  onClose: () => void;
}

interface LinkResponse {
  center_name: string;
  lead_api_key: string;
}

export function PublicApplyLinkModal({
  open,
  onClose,
}: PublicApplyLinkModalProps) {
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setCopied(false);
    apiClient
      .get<LinkResponse>("/leads/public-link/")
      .then((res) => {
        setApiKey(res.data.lead_api_key);
      })
      .catch(() => {
        toast.error("Ariza havolasini olishda xatolik yuz berdi.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [open]);

  const applyUrl = apiKey ? `${window.location.origin}/apply/${apiKey}` : "";
  const qrUrl = applyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data=${encodeURIComponent(applyUrl)}`
    : "";

  const handleCopy = async () => {
    if (!applyUrl) return;
    try {
      await navigator.clipboard.writeText(applyUrl);
      setCopied(true);
      toast.success("Havola nusxalandi!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Nusxa olishda xatolik.");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ochiq ariza havolasi va QR kod"
      description="Instagram, Telegram yoki flayer uchun ulashing — arizalar to'g'ri Lidlar bo'limiga tushadi."
    >
      {loading ? (
        <div className="space-y-4">
          <div className="mx-auto h-56 w-56 animate-pulse rounded-[24px] bg-slate-900/[0.06] dark:bg-white/[0.06]" />
          <div className="h-11 animate-pulse rounded-full bg-slate-900/[0.06] dark:bg-white/[0.06]" />
        </div>
      ) : applyUrl ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-[24px] border border-slate-900/[0.06] bg-white/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/10 dark:bg-white/[0.05]">
            <div className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-900/[0.05]">
              <img
                src={qrUrl}
                alt="Ariza QR kodi"
                className="h-48 w-48 rounded-xl"
              />
            </div>
            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <QrCode className="h-3.5 w-3.5" />
              Skanerlab ariza qoldiring
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-900/[0.08] bg-white/75 p-1.5 pl-4 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] dark:border-white/10 dark:bg-white/[0.05]">
            <input
              type="text"
              readOnly
              value={applyUrl}
              className="min-w-0 flex-1 bg-transparent font-mono text-xs font-medium text-slate-700 outline-none dark:text-slate-200"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Nusxa
            </Button>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={onClose}>
              Yopish
            </Button>
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-obsidian inline-flex h-10 items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.45)] transition-all duration-150 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <ExternalLink className="h-4 w-4" />
              Ochish
            </a>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
