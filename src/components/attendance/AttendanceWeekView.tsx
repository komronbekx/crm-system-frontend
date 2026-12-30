import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Lesson } from "@/types/attendance";
import { formatWeekRange, type AttendanceCopy } from "./attendanceData";

export interface WeekDay {
  label: string;
  iso: string;
  dayNum: number;
}

interface AttendanceWeekViewProps {
  copy: AttendanceCopy;
  weekStart: Date;
  todayStr: string;
  weekDays: WeekDay[];
  lessonsByDate: Record<string, Lesson[]>;
  loadingLessons: boolean;
  canEdit: boolean;
  onPrevWeek: () => void;
  onToday: () => void;
  onNextWeek: () => void;
  onAddLesson: (iso: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
}

export function AttendanceWeekView({
  copy,
  weekStart,
  todayStr,
  weekDays,
  lessonsByDate,
  loadingLessons,
  canEdit,
  onPrevWeek,
  onToday,
  onNextWeek,
  onAddLesson,
  onSelectLesson,
}: AttendanceWeekViewProps) {
  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          {formatWeekRange(weekStart, copy.monthsShort)}
        </h3>

        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={onPrevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={onToday}>
            {copy.today}
          </Button>
          <Button variant="secondary" size="sm" onClick={onNextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loadingLessons ? (
        <div className="grid gap-3 md:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-[22px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-7">
          {weekDays.map((day) => {
            const isToday = day.iso === todayStr;
            const dayLessons = lessonsByDate[day.iso] ?? [];
            return (
              <div
                key={day.iso}
                className={`flex min-h-56 flex-col rounded-[22px] border p-3 backdrop-blur-md transition-colors ${
                  isToday
                    ? "border-slate-900/20 bg-white/85 shadow-[0_10px_28px_-12px_rgba(15,23,42,0.18)] ring-1 ring-inset ring-slate-900/10 dark:border-white/25 dark:bg-white/[0.08] dark:ring-white/15"
                    : "border-slate-900/[0.06] bg-white/45 dark:border-white/[0.07] dark:bg-white/[0.03]"
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-slate-900/[0.06] pb-2 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <div>
                      <p
                        className={`text-[11px] font-semibold uppercase tracking-wide ${
                          isToday
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {day.label}
                      </p>
                      <p
                        className={`font-num mt-0.5 text-base font-bold ${
                          isToday
                            ? "inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs text-white dark:bg-white dark:text-slate-950"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {day.dayNum}
                      </p>
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      title={copy.addLessonForDay}
                      onClick={() => onAddLesson(day.iso)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  {dayLessons.length === 0 ? (
                    <p className="py-8 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {copy.noLessonsDay}
                    </p>
                  ) : (
                    dayLessons.map((lesson) => (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson)}
                        className="group w-full cursor-pointer rounded-2xl border border-slate-900/[0.06] bg-white/85 p-2.5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-900/20 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-white/[0.06] dark:hover:border-white/25 dark:hover:bg-white/[0.1]"
                      >
                        <div className="flex items-start gap-2">
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-900 dark:bg-white" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {lesson.group_title}
                            </p>
                            <p className="font-num mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {lesson.start_time.slice(0, 5)}–
                              {lesson.end_time.slice(0, 5)}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
