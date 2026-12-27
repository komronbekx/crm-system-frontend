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
          <div className="mx-auto h-52 w-52 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : applyUrl ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-4">
            <img
              src={qrUrl}
              alt="Ariza QR kodi"
              className="h-52 w-52 rounded-xl"
            />
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <QrCode className="h-3.5 w-3.5" />
              Skanerlab ariza qoldiring
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2">
            <input
              type="text"
              readOnly
              value={applyUrl}
              className="min-w-0 flex-1 bg-transparent px-2 text-xs font-medium text-slate-700 outline-none"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Nusxa
            </Button>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Yopish
            </Button>
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-theme-gradient shadow-theme inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition hover:brightness-110"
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
