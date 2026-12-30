import { Check, Loader2, X } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { apiClient } from "@/api/client";
import { formatUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { BillingCycle, LandingCopy, PlanKey } from "./landingData";

interface LandingRequestModalProps {
  open: boolean;
  onClose: () => void;
  t: LandingCopy;
  selectedPlan: PlanKey;
  onPlanChange: (plan: PlanKey) => void;
  billing: BillingCycle;
  onBillingChange: (billing: BillingCycle) => void;
}

export function LandingRequestModal({
  open,
  onClose,
  t,
  selectedPlan,
  onPlanChange,
  billing,
  onBillingChange,
}: LandingRequestModalProps) {
  const [centerName, setCenterName] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [branchesCount, setBranchesCount] = useState("1");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSubmitSuccess(false);
      setSubmitError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleSubmitRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post("/public/demo-requests/", {
        name: fullName.trim(),
        center_name: centerName.trim(),
        phone_number: normalizeUzPhone(phone),
        plan: `${selectedPlan} (${billing})`,
        comment: comment.trim(),
      });
      setSubmitSuccess(true);
      setCenterName("");
      setFullName("");
      setPhone("+998 ");
      setComment("");
    } catch {
      setSubmitError(t.submitErr);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[28px] border border-white/[0.12] bg-[#0b1020]/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-['Onest'] text-xl font-bold tracking-tight text-white">
              {t.modalTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              {t.modalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.1] hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {submitSuccess ? (
          <div className="mt-6 rounded-[22px] border border-emerald-400/25 bg-emerald-500/10 p-6 text-center backdrop-blur-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
              <Check className="h-6 w-6" />
            </div>
            <h4 className="mt-3 font-['Onest'] text-lg font-bold text-white">
              {t.sentTitle}
            </h4>
            <p className="mt-1 text-sm text-emerald-100/80">{t.sentDesc}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              {t.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitRequest} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fCenter}
                </label>
                <input
                  type="text"
                  required
                  value={centerName}
                  onChange={(e) => setCenterName(e.target.value)}
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fName}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fPhone}
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="+998 90 123 45 67"
                  maxLength={17}
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fBranches}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={branchesCount}
                  onChange={(e) => setBranchesCount(e.target.value)}
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fPlan}
                </label>
                <select
                  value={selectedPlan}
                  onChange={(e) => onPlanChange(e.target.value as PlanKey)}
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10 [&>option]:bg-[#0b1020] [&>option]:text-white"
                >
                  <option value="start">Start</option>
                  <option value="pro">Pro</option>
                  <option value="business">Business</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t.fBilling}
                </label>
                <select
                  value={billing}
                  onChange={(e) =>
                    onBillingChange(e.target.value as BillingCycle)
                  }
                  className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10 [&>option]:bg-[#0b1020] [&>option]:text-white"
                >
                  <option value="monthly">{t.monthly}</option>
                  <option value="yearly">{t.yearly} (-20%)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {t.fComment}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full resize-none rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
              />
            </div>

            {submitError && (
              <p className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-100 active:scale-[0.99] disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? t.sendingBtn : t.sendBtn}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
