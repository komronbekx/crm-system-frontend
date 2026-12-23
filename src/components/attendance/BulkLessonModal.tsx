import { AxiosError } from "axios";
import { Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { Group } from "@/types/academics";

interface BulkLessonModalProps {
  open: boolean;
  onClose: () => void;
  groups: Group[];
  defaultGroupId?: string;
  onGenerated: () => void | Promise<void>;
}

interface BulkResult {
  created_count: number;
  skipped_count: number;
}

interface BulkLessonCopy {
  title: string;
  description: string;
  groupLabel: string;
  selectGroup: string;
  startDateLabel: string;
  endDateLabel: string;
  weekdaysLabel: string;
  oddPreset: string;
  evenPreset: string;
  startTimeLabel: string;
  endTimeLabel: string;
  submitBtn: string;
  validationError: string;
  createError: string;
  successMsg: (created: number, skipped: number) => string;
  weekdays: string[];
}

const COPY: Record<Lang, BulkLessonCopy> = {
  uz: {
    title: "Avtomatik dars jadvali yaratish",
    description:
      "Tanlangan sanalar va hafta kunlari bo'yicha darslar bir klikda yaratiladi.",
    groupLabel: "Guruh",
    selectGroup: "Guruhni tanlang",
    startDateLabel: "Boshlanish sanasi",
    endDateLabel: "Tugash sanasi",
    weekdaysLabel: "Hafta kunlari",
    oddPreset: "Du-Ch-Ju",
    evenPreset: "Se-Pa-Sh",
    startTimeLabel: "Boshlanish vaqti",
    endTimeLabel: "Tugash vaqti",
    submitBtn: "Jadval yaratish",
    validationError: "Barcha maydonlar va kamida bitta kunni tanlang.",
    createError: "Jadval yaratishda xatolik yuz berdi.",
    successMsg: (created, skipped) =>
      `${created} ta dars yaratildi, ${skipped} ta dublikat o'tkazib yuborildi!`,
    weekdays: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
  },
  ru: {
    title: "Автоматическое создание расписания",
    description:
      "Уроки по выбранным датам и дням недели создаются в один клик.",
    groupLabel: "Группа",
    selectGroup: "Выберите группу",
    startDateLabel: "Дата начала",
    endDateLabel: "Дата окончания",
    weekdaysLabel: "Дни недели",
    oddPreset: "Пн-Ср-Пт",
    evenPreset: "Вт-Чт-Сб",
    startTimeLabel: "Время начала",
    endTimeLabel: "Время окончания",
    submitBtn: "Создать расписание",
    validationError: "Заполните все поля и выберите хотя бы один день.",
    createError: "Ошибка при создании расписания.",
    successMsg: (created, skipped) =>
      `Создано уроков: ${created}, пропущено дубликатов: ${skipped}!`,
    weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  },
  en: {
    title: "Auto-generate lesson schedule",
    description:
      "Lessons for the selected date range and weekdays will be created in one click.",
    groupLabel: "Group",
    selectGroup: "Select group",
    startDateLabel: "Start date",
    endDateLabel: "End date",
    weekdaysLabel: "Weekdays",
    oddPreset: "Mon-Wed-Fri",
    evenPreset: "Tue-Thu-Sat",
    startTimeLabel: "Start time",
    endTimeLabel: "End time",
    submitBtn: "Generate schedule",
    validationError: "Please fill in all fields and select at least one day.",
    createError: "Failed to generate schedule.",
    successMsg: (created, skipped) =>
      `${created} lessons created, ${skipped} duplicates skipped!`,
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
};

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

function extractError(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<Record<string, string[] | string>>;
  const data = axiosErr.response?.data;
  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    const [, firstVal] = Object.entries(data)[0] ?? [];
    if (Array.isArray(firstVal) && firstVal[0]) return String(firstVal[0]);
    if (typeof firstVal === "string") return firstVal;
  }
  return fallback;
}

export function BulkLessonModal({
  open,
  onClose,
  groups,
  defaultGroupId = "",
  onGenerated,
}: BulkLessonModalProps) {
  const { lang, t } = useLanguage();
  const c = COPY[lang];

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
      toast.error(c.validationError);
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
        c.successMsg(res.data.created_count, res.data.skipped_count),
      );
      onClose();
      await onGenerated();
    } catch (err) {
      toast.error(extractError(err, c.createError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={c.title}
      description={c.description}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="bulk-group"
            className="block text-sm font-medium text-slate-700"
          >
            {c.groupLabel}
          </label>
          <select
            id="bulk-group"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-colors focus:border-blue-600"
            required
          >
            <option value="">{c.selectGroup}</option>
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
            label={c.startDateLabel}
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="font-num"
            required
          />
          <Input
            id="bulk-end-date"
            label={c.endDateLabel}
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
              {c.weekdaysLabel}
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
                {c.oddPreset}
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
                {c.evenPreset}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {c.weekdays.map((label, value) => {
              const active = weekdays.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleDay(value)}
                  className={`h-9 rounded-xl border text-xs font-semibold transition-all ${
                    active
                      ? "border-transparent bg-theme-gradient text-white shadow-theme"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="bulk-start-time"
            label={c.startTimeLabel}
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="font-num"
            required
          />
          <Input
            id="bulk-end-time"
            label={c.endTimeLabel}
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="font-num"
            required
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit" isLoading={submitting}>
            <Sparkles className="h-4 w-4" />
            {c.submitBtn}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
