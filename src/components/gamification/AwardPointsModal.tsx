import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { gamificationApi, type PointReason } from "@/api/gamification.api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import { useLanguage, type Lang } from "@/context/LanguageContext";

interface AwardPointsModalProps {
  open: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  groupId?: string | null;
  onSuccess?: () => void;
}

const PRESETS = [5, 10, 15, 20, -5];

const COPY: Record<
  Lang,
  {
    title: string;
    pointsLabel: string;
    reasonLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    cancel: string;
    submit: string;
    saving: string;
    zeroError: string;
    success: string;
    error: string;
    reasons: Record<PointReason, string>;
  }
> = {
  uz: {
    title: "Ball berish",
    pointsLabel: "Ball miqdori",
    reasonLabel: "Sabab",
    noteLabel: "Izoh (ixtiyoriy)",
    notePlaceholder: "Masalan: Uy vazifasini a'lo bajardi",
    cancel: "Bekor qilish",
    submit: "Saqlash",
    saving: "Saqlanmoqda...",
    zeroError: "Ball 0 bo'lishi mumkin emas",
    success: "Ball muvaffaqiyatli saqlandi",
    error: "Ball berishda xatolik yuz berdi",
    reasons: {
      activity: "Darsdagi faollik",
      homework: "Uy vazifasi",
      exam: "Test / Imtihon",
      bonus: "Rag'batlantirish",
      attendance: "Davomat",
      penalty: "Jarima",
      other: "Boshqa",
    },
  },
  ru: {
    title: "Начислить баллы",
    pointsLabel: "Количество баллов",
    reasonLabel: "Причина",
    noteLabel: "Комментарий (необязательно)",
    notePlaceholder: "Например: Отлично выполнил домашнее задание",
    cancel: "Отмена",
    submit: "Сохранить",
    saving: "Сохранение...",
    zeroError: "Баллы не могут быть равны 0",
    success: "Баллы успешно сохранены",
    error: "Не удалось начислить баллы",
    reasons: {
      activity: "Активность на уроке",
      homework: "Домашнее задание",
      exam: "Тест / Экзамен",
      bonus: "Поощрение",
      attendance: "Посещаемость",
      penalty: "Штраф",
      other: "Другое",
    },
  },
  en: {
    title: "Award Points",
    pointsLabel: "Points",
    reasonLabel: "Reason",
    noteLabel: "Note (optional)",
    notePlaceholder: "e.g., Great homework submission",
    cancel: "Cancel",
    submit: "Save",
    saving: "Saving...",
    zeroError: "Points cannot be 0",
    success: "Points saved successfully",
    error: "Failed to award points",
    reasons: {
      activity: "Class activity",
      homework: "Homework",
      exam: "Test / Exam",
      bonus: "Bonus",
      attendance: "Attendance",
      penalty: "Penalty",
      other: "Other",
    },
  },
};

export function AwardPointsModal({
  open,
  onClose,
  studentId,
  studentName,
  groupId = null,
  onSuccess,
}: AwardPointsModalProps) {
  const { lang } = useLanguage();
  const c = COPY[lang];

  const [points, setPoints] = useState<string>("10");
  const [reason, setReason] = useState<PointReason>("activity");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reasonOptions: SelectOption[] = (
    [
      "activity",
      "homework",
      "exam",
      "bonus",
      "penalty",
      "other",
    ] as PointReason[]
  ).map((key) => ({ value: key, label: c.reasons[key] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(points);
    if (!Number.isInteger(numeric) || numeric === 0) {
      toast.error(c.zeroError);
      return;
    }

    setSubmitting(true);
    try {
      await gamificationApi.awardPoints({
        student_id: studentId,
        group_id: groupId,
        points: numeric,
        reason,
        note: note.trim(),
      });
      toast.success(c.success);
      setNote("");
      setPoints("10");
      setReason("activity");
      onSuccess?.();
      onClose();
    } catch {
      toast.error(c.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`${c.title} — ${studentName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            {c.pointsLabel}
          </label>
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const isActive = Number(points) === preset;
              const isNegative = preset < 0;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setPoints(String(preset));
                    if (isNegative) setReason("penalty");
                  }}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                    isActive
                      ? isNegative
                        ? "border-rose-500 bg-rose-500 text-white"
                        : "bg-theme-gradient border-transparent text-white shadow-xs"
                      : isNegative
                        ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {preset > 0 ? `+${preset}` : preset}
                </button>
              );
            })}
          </div>
          <input
            type="number"
            min={-500}
            max={500}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-semibold text-slate-900 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            {c.reasonLabel}
          </label>
          <Select
            value={reason}
            onChange={(val) => setReason(val as PointReason)}
            options={reasonOptions}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            {c.noteLabel}
          </label>
          <input
            type="text"
            maxLength={255}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={c.notePlaceholder}
            className="h-10 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {c.cancel}
          </Button>
          <Button type="submit" disabled={submitting}>
            <Sparkles className="h-4 w-4 shrink-0" />
            {submitting ? c.saving : c.submit}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
