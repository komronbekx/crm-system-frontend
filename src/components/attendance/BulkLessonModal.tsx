import { AxiosError } from "axios";
import { Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { Group } from "@/types/academics";

interface BulkLessonModalProps {
  open: boolean;
  onClose: () => void;
  groups: Group[];
  defaultGroupId?: string;
  onGenerated: () => Promise<void>;
}

interface BulkResult {
  created_count: number;
  skipped_count: number;
}

const WEEKDAY_OPTIONS = [
  { value: 0, label: "Du" },
  { value: 1, label: "Se" },
  { value: 2, label: "Ch" },
  { value: 3, label: "Pa" },
  { value: 4, label: "Ju" },
  { value: 5, label: "Sh" },
  { value: 6, label: "Ya" },
];

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMonthRange(): { start: string; end: string } {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 28);
  return { start: toISODate(now), end: toISODate(end) };
}

function extractError(err: unknown): string {
  const axiosErr = err as AxiosError<Record<string, string[] | string>>;
  const data = axiosErr.response?.data;
  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    const [, firstVal] = Object.entries(data)[0] ?? [];
    if (Array.isArray(firstVal) && firstVal[0]) return String(firstVal[0]);
    if (typeof firstVal === "string") return firstVal;
  }
  return "Jadval yaratishda xatolik yuz berdi.";
}

export function BulkLessonModal({
  open,
  onClose,
  groups,
  defaultGroupId = "",
  onGenerated,
}: BulkLessonModalProps) {
  const [groupId, setGroupId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [weekdays, setWeekdays] = useState<number[]>([0, 2, 4]);
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const { start, end } = getMonthRange();
    setGroupId(defaultGroupId || groups[0]?.id || "");
    setStartDate(start);
    setEndDate(end);
    setWeekdays([0, 2, 4]);
    setStartTime("14:00");
    setEndTime("16:00");
  }, [open, defaultGroupId, groups]);

  const toggleDay = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const isOddPreset =
    weekdays.length === 3 && [0, 2, 4].every((d) => weekdays.includes(d));
  const isEvenPreset =
    weekdays.length === 3 && [1, 3, 5].every((d) => weekdays.includes(d));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!groupId || !startDate || !endDate || weekdays.length === 0) {
      toast.error("Barcha maydonlar va kamida bitta kunni tanlang.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiClient.post<BulkResult>("/lessons/bulk-generate/", {
        group_id: groupId,
        start_date: startDate,
        end_date: endDate,
        weekdays,
        start_time: startTime,
        end_time: endTime,
      });
      toast.success(
        `${res.data.created_count} ta dars yaratildi, ${res.data.skipped_count} ta dublikat o'tkazib yuborildi!`,
      );
      onClose();
      await onGenerated();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Avtomatik dars jadvali yaratish"
      description="Tanlangan sanalar va hafta kunlari bo'yicha darslar bir klikda yaratiladi."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="bulk-group"
            className="block text-sm font-medium text-slate-700"
          >
            Guruh
          </label>
          <select
            id="bulk-group"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-colors focus:border-blue-600"
            required
          >
            <option value="">Guruhni tanlang</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.course_title})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="bulk-start-date"
            label="Boshlanish sanasi"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="font-num"
            required
          />
          <Input
            id="bulk-end-date"
            label="Tugash sanasi"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="font-num"
            required
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-sm font-medium text-slate-700">
              Hafta kunlari
            </label>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setWeekdays([0, 2, 4])}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  isOddPreset
                    ? "bg-theme-soft text-theme"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Du-Ch-Ju
              </button>
              <button
                type="button"
                onClick={() => setWeekdays([1, 3, 5])}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  isEvenPreset
                    ? "bg-theme-soft text-theme"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Se-Pa-Sh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAY_OPTIONS.map((opt) => {
              const active = weekdays.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleDay(opt.value)}
                  className={`h-9 rounded-xl border text-xs font-semibold transition-all ${
                    active
                      ? "border-transparent bg-theme-gradient text-white shadow-theme"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="bulk-start-time"
            label="Boshlanish vaqti"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="font-num"
            required
          />
          <Input
            id="bulk-end-time"
            label="Tugash vaqti"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="font-num"
            required
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button type="submit" isLoading={submitting}>
            <Sparkles className="h-4 w-4" />
            Jadval yaratish
          </Button>
        </div>
      </form>
    </Modal>
  );
}
