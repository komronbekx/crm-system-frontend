import { AxiosError } from "axios";
import {
  Calendar,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Plus,
  Save,
  Search,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { attendanceApi } from "@/api/attendance.api";
import { BulkLessonModal } from "@/components/attendance/BulkLessonModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import type { Enrollment, Group } from "@/types/academics";
import type { AttendanceStatus, Lesson } from "@/types/attendance";

type ViewMode = "list" | "week";
type TimeFilter = "all" | "today" | "past" | "upcoming";

const WEEK_DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
const UZ_MONTHS_SHORT = [
  "Yan",
  "Fev",
  "Mar",
  "Apr",
  "May",
  "Iyn",
  "Iyl",
  "Avg",
  "Sen",
  "Okt",
  "Noy",
  "Dek",
];

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLocalToday(): string {
  return toISODate(new Date());
}

function formatUzDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${UZ_MONTHS_SHORT[m - 1]}, ${y}`;
}

function getMonday(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatWeekRange(monday: Date): string {
  const sunday = addDays(monday, 6);
  const startPart = `${monday.getDate()} ${UZ_MONTHS_SHORT[monday.getMonth()]}`;
  const endPart = `${sunday.getDate()} ${UZ_MONTHS_SHORT[sunday.getMonth()]}, ${sunday.getFullYear()}`;
  return `${startPart} – ${endPart}`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function extractErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<unknown>;
  const data = axiosErr.response?.data;

  const format = (val: unknown): string => {
    if (typeof val === "string") return val;
    if (Array.isArray(val) && val.length > 0) return format(val[0]);
    if (val && typeof val === "object") {
      const [k, v] = Object.entries(val as Record<string, unknown>)[0] ?? [];
      if (k && v !== undefined) return `${k}: ${format(v)}`;
    }
    return fallback;
  };

  return data ? format(data) : fallback;
}

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; badge: "success" | "warning" | "danger" }
> = {
  present: { label: "Keldi", badge: "success" },
  absent_excused: { label: "Sababli", badge: "warning" },
  absent_unexcused: { label: "Sababsiz", badge: "danger" },
};

async function fetchAllLessons(
  groupId?: string,
  branchId?: string,
): Promise<Lesson[]> {
  const all: Lesson[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const res = await attendanceApi.getLessons(groupId, page, branchId);
    all.push(...res.results);
    if (!res.next) break;
  }
  return all;
}

export function AttendancePage() {
  const { user } = useAuth();
  const { activeBranchId, activeBranch } = useBranch();
  const canEdit =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "teacher";
  const isTeacher = user?.role === "teacher";

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [weekStart, setWeekStart] = useState<Date>(() => getMonday(new Date()));

  const [groups, setGroups] = useState<Group[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [groupFilter, setGroupFilter] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [loadingLessons, setLoadingLessons] = useState(true);

  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    {},
  );
  const [isDirty, setIsDirty] = useState(false);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Create lesson modal
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonGroupId, setLessonGroupId] = useState("");
  const [lessonDate, setLessonDate] = useState(getLocalToday);
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [submittingLesson, setSubmittingLesson] = useState(false);

  // Bulk lesson modal
  const [bulkModalOpen, setBulkModalOpen] = useState(false);

  const todayStr = getLocalToday();
  const isLockedForTeacher =
    isTeacher &&
    selectedLesson !== null &&
    selectedLesson.lesson_date !== todayStr;
  const canEditSelectedLesson = canEdit && !isLockedForTeacher;

  useEffect(() => {
    setGroupFilter("");
  }, [activeBranchId]);

  const loadLessons = useCallback(async () => {
    setLoadingLessons(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [groupsRes, allLessons] = await Promise.all([
        academicsApi.getGroups(1, branchParam),
        fetchAllLessons(groupFilter || undefined, branchParam),
      ]);
      setGroups(groupsRes.results);
      setLessons(allLessons);

      if (allLessons.length > 0) {
        setSelectedLesson((prev) => {
          if (prev && allLessons.some((l) => l.id === prev.id)) return prev;
          const todayLesson = allLessons.find(
            (l) => l.lesson_date === getLocalToday(),
          );
          return todayLesson ?? allLessons[0];
        });
      } else {
        setSelectedLesson(null);
      }
    } catch {
      toast.error("Darslar ro'yxatini yuklashda xatolik yuz berdi.");
    } finally {
      setLoadingLessons(false);
    }
  }, [groupFilter, activeBranchId]);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  const loadAttendanceForLesson = useCallback(async (lesson: Lesson) => {
    setLoadingAttendance(true);
    setStudentSearch("");
    setIsDirty(false);
    try {
      const [enrollmentsRes, records] = await Promise.all([
        academicsApi.getEnrollments({
          group_id: lesson.group_id,
          status: "active",
        }),
        attendanceApi.getLessonAttendance(lesson.id),
      ]);
      setEnrollments(enrollmentsRes.results);

      const initialMap: Record<string, AttendanceStatus> = {};
      for (const enr of enrollmentsRes.results) {
        initialMap[enr.student_id] = "present";
      }
      for (const rec of records) {
        initialMap[rec.student_id] = rec.status;
      }
      setStatusMap(initialMap);
    } catch {
      toast.error("Davomat ma'lumotlarini yuklashda xatolik.");
    } finally {
      setLoadingAttendance(false);
    }
  }, []);

  useEffect(() => {
    if (selectedLesson) {
      loadAttendanceForLesson(selectedLesson);
    } else {
      setEnrollments([]);
      setStatusMap({});
      setIsDirty(false);
    }
  }, [selectedLesson, loadAttendanceForLesson]);

  const filteredSidebarLessons = useMemo(() => {
    return lessons.filter((l) => {
      if (timeFilter === "today") return l.lesson_date === todayStr;
      if (timeFilter === "past") return l.lesson_date < todayStr;
      if (timeFilter === "upcoming") return l.lesson_date > todayStr;
      return true;
    });
  }, [lessons, timeFilter, todayStr]);

  const groupedLessons = useMemo(() => {
    const groupsMap: Record<string, Lesson[]> = {};
    for (const lesson of filteredSidebarLessons) {
      if (!groupsMap[lesson.lesson_date]) {
        groupsMap[lesson.lesson_date] = [];
      }
      groupsMap[lesson.lesson_date].push(lesson);
    }
    const entries = Object.entries(groupsMap).sort(([a], [b]) =>
      timeFilter === "upcoming" ? a.localeCompare(b) : b.localeCompare(a),
    );
    for (const [, list] of entries) {
      list.sort((a, b) => a.start_time.localeCompare(b.start_time));
    }
    return entries;
  }, [filteredSidebarLessons, timeFilter]);

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = addDays(weekStart, i);
        return {
          label: WEEK_DAYS[i],
          iso: toISODate(d),
          dayNum: d.getDate(),
        };
      }),
    [weekStart],
  );

  const lessonsByDate = useMemo(() => {
    const map: Record<string, Lesson[]> = {};
    for (const lesson of lessons) {
      if (!map[lesson.lesson_date]) {
        map[lesson.lesson_date] = [];
      }
      map[lesson.lesson_date].push(lesson);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => a.start_time.localeCompare(b.start_time));
    }
    return map;
  }, [lessons]);

  const filteredEnrollments = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter((enr) =>
      enr.student_name.toLowerCase().includes(q),
    );
  }, [enrollments, studentSearch]);

  const stats = useMemo(() => {
    let present = 0;
    let excused = 0;
    let unexcused = 0;
    for (const enr of enrollments) {
      const s = statusMap[enr.student_id] ?? "present";
      if (s === "present") present += 1;
      else if (s === "absent_excused") excused += 1;
      else unexcused += 1;
    }
    const total = enrollments.length;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, excused, unexcused, rate };
  }, [enrollments, statusMap]);

  const setStudentStatus = (studentId: string, status: AttendanceStatus) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
    setIsDirty(true);
  };

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const enr of enrollments) {
      next[enr.student_id] = "present";
    }
    setStatusMap(next);
    setIsDirty(true);
  };

  const openLessonModal = (prefillDate?: string) => {
    setLessonGroupId(groupFilter || groups[0]?.id || "");
    setLessonDate(prefillDate ?? getLocalToday());
    setStartTime("14:00");
    setEndTime("16:00");
    setLessonModalOpen(true);
  };

  const handleCreateLesson = async (e: FormEvent) => {
    e.preventDefault();
    if (!lessonGroupId || !lessonDate || !startTime || !endTime) {
      toast.error("Barcha maydonlarni to'ldiring.");
      return;
    }
    setSubmittingLesson(true);
    try {
      const created = await attendanceApi.createLesson({
        group_id: lessonGroupId,
        lesson_date: lessonDate,
        start_time: startTime,
        end_time: endTime,
      });
      toast.success("Yangi dars yaratildi!");
      setLessonModalOpen(false);
      await loadLessons();
      setSelectedLesson(created);
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "Dars yaratishda xatolik yuz berdi."),
      );
    } finally {
      setSubmittingLesson(false);
    }
  };

  const handleSaveAttendance = async () => {
    if (!selectedLesson || enrollments.length === 0 || !canEditSelectedLesson) {
      return;
    }
    setSavingAttendance(true);
    try {
      const items = enrollments.map((enr) => ({
        student_id: enr.student_id,
        status: statusMap[enr.student_id] ?? "present",
      }));
      await attendanceApi.saveLessonAttendance(selectedLesson.id, { items });
      setIsDirty(false);
      toast.success("Davomat muvaffaqiyatli saqlandi!");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Davomatni saqlashda xatolik."));
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleSelectFromCalendar = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setViewMode("list");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Davomat jurnali
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch
              ? `${activeBranch.name} — darslar va kunlik yo'qlama`
              : "Barcha filiallar bo'yicha darslar, haftalik jadval va yo'qlama"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "list"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Jurnal
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "week"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Haftalik jadval
            </button>
          </div>

          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-600"
          >
            <option value="">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          {canEdit && (
            <>
              <Button
                variant="secondary"
                onClick={() => setBulkModalOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                Avto jadval
              </Button>
              <Button onClick={() => openLessonModal()}>
                <Plus className="h-4 w-4" />
                Yangi dars
              </Button>
            </>
          )}
        </div>
      </div>

      {viewMode === "week" ? (
        <Card className="p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900">
              {formatWeekRange(weekStart)}
            </h3>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setWeekStart((prev) => addDays(prev, -7))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setWeekStart(getMonday(new Date()))}
              >
                Bugun
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setWeekStart((prev) => addDays(prev, 7))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {loadingLessons ? (
            <div className="grid gap-3 md:grid-cols-7">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-xl bg-slate-100"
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
                    className={`flex min-h-52 flex-col rounded-xl border p-2.5 transition-colors ${
                      isToday
                        ? "border-blue-500 bg-blue-50/40"
                        : "border-slate-200 bg-slate-50/60"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-slate-200/70 pb-2">
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            isToday ? "text-blue-700" : "text-slate-500"
                          }`}
                        >
                          {day.label}
                        </p>
                        <p
                          className={`text-base font-bold ${
                            isToday ? "text-blue-700" : "text-slate-900"
                          }`}
                        >
                          {day.dayNum}
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          title="Shu kunga dars qo'shish"
                          onClick={() => openLessonModal(day.iso)}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white hover:text-blue-600"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      {dayLessons.length === 0 ? (
                        <p className="py-6 text-center text-[11px] text-slate-400">
                          Dars yo'q
                        </p>
                      ) : (
                        dayLessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectFromCalendar(lesson)}
                            className="w-full rounded-lg border border-blue-100 border-l-4 border-l-blue-600 bg-white p-2 text-left shadow-xs transition-all hover:shadow-sm"
                          >
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {lesson.group_title}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium text-blue-600">
                              {lesson.start_time.slice(0, 5)}–
                              {lesson.end_time.slice(0, 5)}
                            </p>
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
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Clean Compact Lesson List */}
          <Card className="flex flex-col overflow-hidden lg:col-span-4 xl:col-span-3">
            <div className="space-y-2.5 border-b border-slate-100 bg-slate-50/70 p-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Darslar
                </span>
                <Badge variant="info">{filteredSidebarLessons.length}</Badge>
              </div>

              <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/60 p-0.5">
                {(
                  [
                    { key: "all", label: "Bari" },
                    { key: "today", label: "Bugun" },
                    { key: "past", label: "O'tgan" },
                    { key: "upcoming", label: "Yangi" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTimeFilter(item.key)}
                    className={`rounded-md py-1 text-[11px] font-semibold transition-all ${
                      timeFilter === item.key
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[580px] overflow-y-auto divide-y divide-slate-100">
              {loadingLessons ? (
                <div className="space-y-2 p-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-9 animate-pulse rounded-lg bg-slate-100"
                    />
                  ))}
                </div>
              ) : groupedLessons.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                  <Calendar className="h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-xs text-slate-500">
                    Ushbu filtrda darslar yo'q.
                  </p>
                </div>
              ) : (
                groupedLessons.map(([dateKey, dayLessons]) => (
                  <div key={dateKey}>
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-slate-50/95 px-3.5 py-1.5 backdrop-blur-xs">
                      <span
                        className={`text-[11px] font-bold ${
                          dateKey === todayStr
                            ? "text-blue-700"
                            : "text-slate-500"
                        }`}
                      >
                        {dateKey === todayStr ? "Bugun" : formatUzDate(dateKey)}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400">
                        {dayLessons.length}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-50">
                      {dayLessons.map((lesson) => {
                        const isSelected = selectedLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setSelectedLesson(lesson)}
                            className={`flex w-full items-center justify-between border-l-3 px-3.5 py-2.5 text-left text-sm transition-colors ${
                              isSelected
                                ? "border-l-blue-600 bg-blue-50/80 font-semibold text-blue-700"
                                : "border-l-transparent text-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate font-medium">
                              {lesson.group_title}
                            </span>
                            <span
                              className={`ml-2 shrink-0 text-[11px] tabular-nums ${
                                isSelected ? "text-blue-600" : "text-slate-400"
                              }`}
                            >
                              {lesson.start_time.slice(0, 5)}–
                              {lesson.end_time.slice(0, 5)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Right: HEMIS / Najot Ta'lim Style Journal */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {!selectedLesson ? (
              <Card className="flex flex-col items-center justify-center py-24 text-center">
                <Users className="h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm font-medium text-slate-600">
                  Chapdan darsni tanlang yoki yangi dars yarating
                </p>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Jami o'quvchi
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-900">
                        {stats.total}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <Users className="h-4 w-4" />
                    </div>
                  </Card>

                  <Card className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Keldi ({stats.rate}%)
                      </p>
                      <p className="mt-1 text-xl font-bold text-emerald-600">
                        {stats.present}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </Card>

                  <Card className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Sababli
                      </p>
                      <p className="mt-1 text-xl font-bold text-amber-600">
                        {stats.excused}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Clock className="h-4 w-4" />
                    </div>
                  </Card>

                  <Card className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Sababsiz
                      </p>
                      <p className="mt-1 text-xl font-bold text-rose-600">
                        {stats.unexcused}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                      <XCircle className="h-4 w-4" />
                    </div>
                  </Card>
                </div>

                <Card className="overflow-hidden">
                  <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/groups/${selectedLesson.group_id}`}
                          className="text-lg font-bold text-slate-900 transition-colors hover:text-blue-600"
                        >
                          {selectedLesson.group_title}
                        </Link>
                        <Badge variant="info">
                          {formatUzDate(selectedLesson.lesson_date)}
                        </Badge>
                        <Badge variant="neutral">
                          {selectedLesson.start_time.slice(0, 5)} –{" "}
                          {selectedLesson.end_time.slice(0, 5)}
                        </Badge>
                      </div>
                      {isLockedForTeacher && (
                        <p className="mt-1 text-xs font-medium text-amber-600">
                          O'tgan yoki kelajakdagi dars davomatini faqat
                          Direktor/Admin o'zgartirishi mumkin.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {canEditSelectedLesson && enrollments.length > 0 && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleMarkAllPresent}
                          >
                            <CheckCheck className="h-4 w-4 text-emerald-600" />
                            Barchasi keldi
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleSaveAttendance}
                            isLoading={savingAttendance}
                          >
                            <Save className="h-4 w-4" />
                            Saqlash
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {enrollments.length > 0 && (
                    <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-1 items-center gap-3">
                        <div className="h-2 max-w-xs flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${stats.rate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          {stats.rate}% davomat
                        </span>
                        {isDirty && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            Saqlanmagan o'zgarishlar
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                          placeholder="O'quvchi qidirish..."
                          className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none focus:border-blue-600 sm:w-52"
                        />
                      </div>
                    </div>
                  )}

                  {loadingAttendance ? (
                    <div className="space-y-3 p-6">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-12 animate-pulse rounded-lg bg-slate-100"
                        />
                      ))}
                    </div>
                  ) : enrollments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Users className="h-10 w-10 text-slate-300" />
                      <p className="mt-2 text-sm text-slate-500">
                        Ushbu guruhda faol o'quvchilar mavjud emas.
                      </p>
                    </div>
                  ) : filteredEnrollments.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      Qidiruv bo'yicha o'quvchi topilmadi.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                            <th className="w-12 px-6 py-3">#</th>
                            <th className="px-4 py-3">O'quvchi</th>
                            <th className="hidden px-4 py-3 sm:table-cell">
                              Holat
                            </th>
                            <th className="px-6 py-3 text-right">Yo'qlama</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredEnrollments.map((enr, index) => {
                            const currentStatus =
                              statusMap[enr.student_id] ?? "present";
                            const meta = STATUS_META[currentStatus];
                            return (
                              <tr
                                key={enr.id}
                                className="transition-colors hover:bg-slate-50/70"
                              >
                                <td className="px-6 py-3.5 text-xs font-medium text-slate-400">
                                  {index + 1}
                                </td>
                                <td className="px-4 py-3.5">
                                  <Link
                                    to={`/students/${enr.student_id}`}
                                    className="group flex items-center gap-3"
                                  >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                                      {getInitials(enr.student_name)}
                                    </div>
                                    <span className="font-semibold text-slate-900 transition-colors group-hover:text-blue-600">
                                      {enr.student_name}
                                    </span>
                                  </Link>
                                </td>
                                <td className="hidden px-4 py-3.5 sm:table-cell">
                                  <Badge variant={meta.badge}>
                                    {meta.label}
                                  </Badge>
                                </td>
                                <td className="px-6 py-3.5">
                                  <div className="flex justify-end">
                                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                                      <button
                                        type="button"
                                        disabled={!canEditSelectedLesson}
                                        onClick={() =>
                                          setStudentStatus(
                                            enr.student_id,
                                            "present",
                                          )
                                        }
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                                          currentStatus === "present"
                                            ? "bg-emerald-600 text-white shadow-xs"
                                            : "text-slate-600 hover:text-emerald-700"
                                        }`}
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        <span className="hidden md:inline">
                                          Keldi
                                        </span>
                                      </button>

                                      <button
                                        type="button"
                                        disabled={!canEditSelectedLesson}
                                        onClick={() =>
                                          setStudentStatus(
                                            enr.student_id,
                                            "absent_excused",
                                          )
                                        }
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                                          currentStatus === "absent_excused"
                                            ? "bg-amber-500 text-white shadow-xs"
                                            : "text-slate-600 hover:text-amber-700"
                                        }`}
                                      >
                                        <Clock className="h-3.5 w-3.5" />
                                        <span className="hidden md:inline">
                                          Sababli
                                        </span>
                                      </button>

                                      <button
                                        type="button"
                                        disabled={!canEditSelectedLesson}
                                        onClick={() =>
                                          setStudentStatus(
                                            enr.student_id,
                                            "absent_unexcused",
                                          )
                                        }
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                                          currentStatus === "absent_unexcused"
                                            ? "bg-rose-600 text-white shadow-xs"
                                            : "text-slate-600 hover:text-rose-700"
                                        }`}
                                      >
                                        <XCircle className="h-3.5 w-3.5" />
                                        <span className="hidden md:inline">
                                          Sababsiz
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </>
            )}
          </div>
        </div>
      )}

      {/* Create Lesson Modal */}
      <Modal
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        title="Yangi dars yaratish"
      >
        <form onSubmit={handleCreateLesson} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Guruh
            </label>
            <select
              value={lessonGroupId}
              onChange={(e) => setLessonGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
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

          <Input
            id="lesson-date"
            label="Dars sanasi"
            type="date"
            value={lessonDate}
            onChange={(e) => setLessonDate(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="lesson-start"
              label="Boshlanish vaqti"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
            <Input
              id="lesson-end"
              label="Tugash vaqti"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLessonModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingLesson}>
              Yaratish
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Auto Schedule Modal */}
      <BulkLessonModal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        groups={groups}
        defaultGroupId={groupFilter}
        onGenerated={loadLessons}
      />
    </div>
  );
}
