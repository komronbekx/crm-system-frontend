import {
  Calendar,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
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
import {
  addDays,
  COPY,
  extractErrorMessage,
  fetchAllLessons,
  formatDateLocal,
  getInitials,
  getLocalToday,
  getMonday,
  STATUS_OPTIONS,
  STATUS_STYLE,
  toISODate,
  type TimeFilter,
  type ViewMode,
} from "@/components/attendance/attendanceData";
import { AttendanceWeekView } from "@/components/attendance/AttendanceWeekView";
import { BulkLessonModal } from "@/components/attendance/BulkLessonModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { TimePicker } from "@/components/ui/TimePicker";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Enrollment, Group } from "@/types/academics";
import type { AttendanceStatus, Lesson } from "@/types/attendance";

export function AttendancePage() {
  const { user } = useAuth();
  const { activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const copy = COPY[lang];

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

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonGroupId, setLessonGroupId] = useState("");
  const [lessonDate, setLessonDate] = useState(getLocalToday);
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [submittingLesson, setSubmittingLesson] = useState(false);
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
      toast.error(copy.loadLessonsError);
    } finally {
      setLoadingLessons(false);
    }
  }, [groupFilter, activeBranchId, copy.loadLessonsError]);

  useEffect(() => {
    void loadLessons();
  }, [loadLessons]);

  const loadAttendanceForLesson = useCallback(
    async (lesson: Lesson) => {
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
        toast.error(copy.loadAttendanceError);
      } finally {
        setLoadingAttendance(false);
      }
    },
    [copy.loadAttendanceError],
  );

  useEffect(() => {
    if (selectedLesson) {
      void loadAttendanceForLesson(selectedLesson);
    } else {
      setEnrollments([]);
      setStatusMap({});
      setIsDirty(false);
    }
  }, [selectedLesson, loadAttendanceForLesson]);

  const filteredSidebarLessons = useMemo(
    () =>
      lessons.filter((l) => {
        if (timeFilter === "today") return l.lesson_date === todayStr;
        if (timeFilter === "past") return l.lesson_date < todayStr;
        if (timeFilter === "upcoming") return l.lesson_date > todayStr;
        return true;
      }),
    [lessons, timeFilter, todayStr],
  );

  const groupedLessons = useMemo(() => {
    const groupsMap: Record<string, Lesson[]> = {};
    for (const lesson of filteredSidebarLessons) {
      if (!groupsMap[lesson.lesson_date]) groupsMap[lesson.lesson_date] = [];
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
          label: copy.weekDays[i],
          iso: toISODate(d),
          dayNum: d.getDate(),
        };
      }),
    [weekStart, copy.weekDays],
  );

  const lessonsByDate = useMemo(() => {
    const map: Record<string, Lesson[]> = {};
    for (const lesson of lessons) {
      if (!map[lesson.lesson_date]) map[lesson.lesson_date] = [];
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
    for (const enr of enrollments) next[enr.student_id] = "present";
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
      toast.error(copy.fillAll);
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
      toast.success(copy.lessonCreated);
      setLessonModalOpen(false);
      await loadLessons();
      setSelectedLesson(created);
    } catch (err) {
      toast.error(extractErrorMessage(err, copy.lessonCreateError));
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
      toast.success(copy.attendanceSaved);
    } catch (err) {
      toast.error(extractErrorMessage(err, copy.saveError));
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
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              {copy.title}
            </h2>
            {!loadingLessons && (
              <span className="font-num inline-flex items-center rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                {copy.lessonsCount(lessons.length)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch
              ? copy.branchSubtitle(activeBranch.name)
              : copy.allSubtitle}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 lg:w-auto lg:flex-row lg:items-center">
          <div className="grid w-full grid-cols-2 items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:inline-flex lg:w-auto dark:border-white/10 dark:bg-white/[0.06] dark:shadow-none">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                viewMode === "list"
                  ? "bg-slate-900 text-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" />
              {copy.journal}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                viewMode === "week"
                  ? "bg-slate-900 text-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              {copy.weekSchedule}
            </button>
          </div>

          <Select
            value={groupFilter}
            onChange={setGroupFilter}
            className="w-full lg:w-52"
            options={[
              { value: "", label: t.common.allGroups },
              ...groups.map((g) => ({ value: g.id, label: g.title })),
            ]}
          />

          {canEdit && (
            <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:items-center">
              <Button
                variant="secondary"
                className="w-full justify-center whitespace-nowrap lg:w-auto"
                onClick={() => setBulkModalOpen(true)}
              >
                <Sparkles className="h-4 w-4 shrink-0 text-slate-900 dark:text-white" />
                {copy.autoSchedule}
              </Button>
              <Button
                className="w-full justify-center whitespace-nowrap lg:w-auto"
                onClick={() => openLessonModal()}
              >
                <Plus className="h-4 w-4 shrink-0" />
                {copy.newLesson}
              </Button>
            </div>
          )}
        </div>
      </div>

      {viewMode === "week" ? (
        <AttendanceWeekView
          copy={copy}
          weekStart={weekStart}
          todayStr={todayStr}
          weekDays={weekDays}
          lessonsByDate={lessonsByDate}
          loadingLessons={loadingLessons}
          canEdit={canEdit}
          onPrevWeek={() => setWeekStart((prev) => addDays(prev, -7))}
          onToday={() => setWeekStart(getMonday(new Date()))}
          onNextWeek={() => setWeekStart((prev) => addDays(prev, 7))}
          onAddLesson={openLessonModal}
          onSelectLesson={handleSelectFromCalendar}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Compact Lesson List */}
          <Card className="flex flex-col overflow-hidden lg:col-span-4 xl:col-span-3">
            <div className="space-y-3 border-b border-slate-900/[0.06] p-3.5 dark:border-white/[0.08]">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  {copy.lessons}
                </span>
                <span className="font-num rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                  {filteredSidebarLessons.length}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 rounded-full bg-slate-900/[0.05] p-1 dark:bg-white/[0.06]">
                {(["all", "today", "past", "upcoming"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeFilter(key)}
                    className={`cursor-pointer rounded-full py-1 text-[10.5px] font-semibold transition-all duration-150 ${
                      timeFilter === key
                        ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {copy.filters[key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[580px] overflow-y-auto p-2">
              {loadingLessons ? (
                <div className="space-y-2 p-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-10 animate-pulse rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.05]"
                    />
                  ))}
                </div>
              ) : groupedLessons.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <p className="mt-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {copy.noLessonsFilter}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {groupedLessons.map(([dateKey, dayLessons]) => (
                    <div key={dateKey} className="space-y-1">
                      <div className="sticky top-0 z-10 flex items-center justify-between rounded-xl px-2.5 py-1 backdrop-blur-md">
                        <span
                          className={`text-[10.5px] font-bold uppercase tracking-[0.06em] ${
                            dateKey === todayStr
                              ? "text-slate-900 dark:text-white"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {dateKey === todayStr
                            ? copy.today
                            : formatDateLocal(dateKey, copy.monthsShort)}
                        </span>
                        <span className="font-num text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                          {dayLessons.length}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {dayLessons.map((lesson) => {
                          const isSelected = selectedLesson?.id === lesson.id;
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setSelectedLesson(lesson)}
                              className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
                                isSelected
                                  ? "bg-slate-900 font-semibold text-white shadow-[0_6px_18px_-6px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                                  : "text-slate-800 hover:bg-slate-900/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                              }`}
                            >
                              <span className="truncate font-medium">
                                {lesson.group_title}
                              </span>
                              <span
                                className={`font-num ml-2 shrink-0 text-[11px] font-medium ${
                                  isSelected
                                    ? "text-white/75 dark:text-slate-600"
                                    : "text-slate-400 dark:text-slate-500"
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
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Right: Attendance Journal */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {!selectedLesson ? (
              <Card className="flex flex-col items-center justify-center border-dashed py-24 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
                  <Users className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                  {copy.noLessonSelected}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {copy.noLessonSelectedHint}
                </p>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                          {copy.totalStudents}
                        </p>
                        <p className="font-num mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                          {stats.total}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                        <Users className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                          {copy.presentLabel(stats.rate)}
                        </p>
                        <p className="font-num mt-1.5 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                          {stats.present}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${stats.rate}%` }}
                      />
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                          {copy.excused}
                        </p>
                        <p className="font-num mt-1.5 text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
                          {stats.excused}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/12 text-amber-700 ring-1 ring-inset ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300">
                        <Clock className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                          {copy.unexcused}
                        </p>
                        <p className="font-num mt-1.5 text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
                          {stats.unexcused}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300">
                        <XCircle className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>
                </div>

                <Card className="overflow-hidden">
                  <div className="flex flex-col gap-3 border-b border-slate-900/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/groups/${selectedLesson.group_id}`}
                          className="font-display text-lg font-bold tracking-tight text-slate-900 transition-opacity hover:opacity-75 dark:text-white"
                        >
                          {selectedLesson.group_title}
                        </Link>
                        <Badge variant="default">
                          {formatDateLocal(
                            selectedLesson.lesson_date,
                            copy.monthsShort,
                          )}
                        </Badge>
                        <Badge variant="default">
                          <span className="font-num">
                            {selectedLesson.start_time.slice(0, 5)} –{" "}
                            {selectedLesson.end_time.slice(0, 5)}
                          </span>
                        </Badge>
                      </div>
                      {isLockedForTeacher && (
                        <p className="mt-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                          {copy.lockedTeacher}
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
                            <CheckCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            {copy.markAllPresent}
                          </Button>
                          <Button
                            size="sm"
                            isLoading={savingAttendance}
                            onClick={() => void handleSaveAttendance()}
                          >
                            <Save className="h-4 w-4" />
                            {copy.saveAttendance}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/[0.06] px-5 py-3 dark:border-white/[0.08]">
                    <div className="relative w-full sm:w-auto">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder={copy.searchStudent}
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="h-9 w-full rounded-full border border-slate-900/[0.08] bg-white/75 pl-9 pr-4 text-xs font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-slate-900/30 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.06] sm:w-64 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
                      />
                    </div>
                    {canEditSelectedLesson && enrollments.length > 0 && (
                      <Badge variant={isDirty ? "warning" : "success"} dot>
                        {isDirty ? copy.unsaved : copy.saved}
                      </Badge>
                    )}
                  </div>

                  {loadingAttendance ? (
                    <div className="space-y-2 p-5">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-14 animate-pulse rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.05]"
                        />
                      ))}
                    </div>
                  ) : filteredEnrollments.length === 0 ? (
                    <div className="py-16 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
                      {copy.noStudents}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                      {filteredEnrollments.map((enr) => {
                        const status = statusMap[enr.student_id] ?? "present";
                        return (
                          <div
                            key={enr.id}
                            className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-slate-900/[0.025] sm:flex-row sm:items-center sm:justify-between dark:hover:bg-white/[0.03]"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.07] text-xs font-bold text-slate-800 dark:bg-white/[0.1] dark:text-white">
                                {getInitials(enr.student_name)}
                              </div>
                              <Link
                                to={`/students/${enr.student_id}`}
                                className="truncate text-sm font-semibold text-slate-900 transition-opacity hover:opacity-70 dark:text-slate-100"
                              >
                                {enr.student_name}
                              </Link>
                            </div>

                            {canEditSelectedLesson ? (
                              <div className="grid w-full grid-cols-3 rounded-full bg-slate-900/[0.05] p-1 sm:inline-flex sm:w-auto dark:bg-white/[0.06]">
                                {STATUS_OPTIONS.map((opt) => {
                                  const active = status === opt;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setStudentStatus(enr.student_id, opt)
                                      }
                                      className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-center text-xs font-semibold transition-all duration-150 sm:px-3.5 ${
                                        active
                                          ? STATUS_STYLE[opt].activeClass
                                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                      }`}
                                    >
                                      {copy.statusLabels[opt]}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <Badge variant={STATUS_STYLE[status].badge} dot>
                                {copy.statusLabels[status]}
                              </Badge>
                            )}
                          </div>
                        );
                      })}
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
        title={copy.modalTitle}
        description={copy.modalDesc}
      >
        <form onSubmit={handleCreateLesson} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {copy.groupLabel}
            </label>
            <Select
              value={lessonGroupId}
              onChange={setLessonGroupId}
              placeholder={copy.selectGroup}
              className="w-full"
              options={[
                { value: "", label: copy.selectGroup },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.title,
                })),
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {copy.dateLabel}
            </label>
            <DatePicker
              value={lessonDate}
              onChange={setLessonDate}
              className="w-full"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                {copy.startTimeLabel}
              </label>
              <TimePicker
                value={startTime}
                onChange={setStartTime}
                className="w-full"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                {copy.endTimeLabel}
              </label>
              <TimePicker
                value={endTime}
                onChange={setEndTime}
                align="right"
                className="w-full"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLessonModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={submittingLesson}>
              {t.common.create}
            </Button>
          </div>
        </form>
      </Modal>

      <BulkLessonModal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        groups={groups}
        defaultGroupId={groupFilter}
        onGenerated={() => void loadLessons()}
      />
    </div>
  );
}
