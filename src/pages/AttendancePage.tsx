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
import { Select } from "@/components/ui/Select";
import { academicsApi } from "@/api/academics.api";
import { attendanceApi } from "@/api/attendance.api";
import { BulkLessonModal } from "@/components/attendance/BulkLessonModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import { DatePicker } from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";
import type { Enrollment, Group } from "@/types/academics";
import type { AttendanceStatus, Lesson } from "@/types/attendance";

type ViewMode = "list" | "week";
type TimeFilter = "all" | "today" | "past" | "upcoming";

const COPY: Record<
  Lang,
  {
    weekDays: string[];
    monthsShort: string[];
    title: string;
    lessonsCount: (n: number) => string;
    branchSubtitle: (name: string) => string;
    allSubtitle: string;
    journal: string;
    weekSchedule: string;
    autoSchedule: string;
    newLesson: string;
    today: string;
    addLessonForDay: string;
    noLessonsDay: string;
    lessons: string;
    filters: Record<TimeFilter, string>;
    noLessonsFilter: string;
    noLessonSelected: string;
    noLessonSelectedHint: string;
    totalStudents: string;
    presentLabel: (rate: number) => string;
    excused: string;
    unexcused: string;
    lockedTeacher: string;
    markAllPresent: string;
    saveAttendance: string;
    saved: string;
    unsaved: string;
    searchStudent: string;
    studentCol: string;
    statusCol: string;
    noStudents: string;
    statusLabels: Record<AttendanceStatus, string>;
    modalTitle: string;
    modalDesc: string;
    groupLabel: string;
    selectGroup: string;
    dateLabel: string;
    startTimeLabel: string;
    endTimeLabel: string;
    fillAll: string;
    lessonCreated: string;
    lessonCreateError: string;
    loadLessonsError: string;
    loadAttendanceError: string;
    saveError: string;
    attendanceSaved: string;
  }
> = {
  uz: {
    weekDays: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
    monthsShort: [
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
    ],
    title: "Davomat jurnali",
    lessonsCount: (n) => `${n} ta dars`,
    branchSubtitle: (name) => `${name} — darslar va kunlik yo'qlama`,
    allSubtitle:
      "Barcha filiallar bo'yicha darslar, haftalik jadval va yo'qlama",
    journal: "Jurnal",
    weekSchedule: "Haftalik jadval",
    autoSchedule: "Avto jadval",
    newLesson: "Yangi dars",
    today: "Bugun",
    addLessonForDay: "Shu kunga dars qo'shish",
    noLessonsDay: "Dars yo'q",
    lessons: "Darslar",
    filters: { all: "Bari", today: "Bugun", past: "O'tgan", upcoming: "Yangi" },
    noLessonsFilter: "Ushbu filtrda darslar yo'q.",
    noLessonSelected: "Dars tanlanmagan",
    noLessonSelectedHint: "Chapdan darsni tanlang yoki yangi dars yarating",
    totalStudents: "Jami o'quvchi",
    presentLabel: (rate) => `Keldi (${rate}%)`,
    excused: "Sababli",
    unexcused: "Sababsiz",
    lockedTeacher:
      "O'tgan yoki kelajakdagi dars davomatini faqat Direktor/Admin o'zgartirishi mumkin.",
    markAllPresent: "Barchasi keldi",
    saveAttendance: "Saqlash",
    saved: "Saqlangan",
    unsaved: "Saqlanmagan o'zgarishlar",
    searchStudent: "O'quvchini qidirish...",
    studentCol: "O'quvchi",
    statusCol: "Holat",
    noStudents: "Bu guruhda faol o'quvchilar yo'q.",
    statusLabels: {
      present: "Keldi",
      absent_excused: "Sababli",
      absent_unexcused: "Sababsiz",
    },
    modalTitle: "Yangi dars yaratish",
    modalDesc: "Guruh uchun dars sanasi va vaqtini kiriting",
    groupLabel: "Guruh",
    selectGroup: "Guruhni tanlang",
    dateLabel: "Dars sanasi",
    startTimeLabel: "Boshlanish vaqti",
    endTimeLabel: "Tugash vaqti",
    fillAll: "Barcha maydonlarni to'ldiring.",
    lessonCreated: "Yangi dars yaratildi!",
    lessonCreateError: "Dars yaratishda xatolik yuz berdi.",
    loadLessonsError: "Darslar ro'yxatini yuklashda xatolik yuz berdi.",
    loadAttendanceError: "Davomat ma'lumotlarini yuklashda xatolik.",
    saveError: "Davomatni saqlashda xatolik.",
    attendanceSaved: "Davomat muvaffaqiyatli saqlandi!",
  },
  ru: {
    weekDays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    monthsShort: [
      "Янв",
      "Фев",
      "Мар",
      "Апр",
      "Май",
      "Июн",
      "Июл",
      "Авг",
      "Сен",
      "Окт",
      "Ноя",
      "Дек",
    ],
    title: "Журнал посещаемости",
    lessonsCount: (n) => `${n} уроков`,
    branchSubtitle: (name) => `${name} — уроки и ежедневная отметка`,
    allSubtitle: "Уроки, недельное расписание и посещаемость по всем филиалам",
    journal: "Журнал",
    weekSchedule: "Неделя",
    autoSchedule: "Авторасписание",
    newLesson: "Новый урок",
    today: "Сегодня",
    addLessonForDay: "Добавить урок на этот день",
    noLessonsDay: "Нет уроков",
    lessons: "Уроки",
    filters: {
      all: "Все",
      today: "Сегодня",
      past: "Прошед.",
      upcoming: "Будущие",
    },
    noLessonsFilter: "По этому фильтру уроков нет.",
    noLessonSelected: "Урок не выбран",
    noLessonSelectedHint: "Выберите урок слева или создайте новый",
    totalStudents: "Всего учеников",
    presentLabel: (rate) => `Пришёл (${rate}%)`,
    excused: "Уважит.",
    unexcused: "Без прич.",
    lockedTeacher:
      "Изменять посещаемость прошлых или будущих уроков могут только Директор/Админ.",
    markAllPresent: "Все присутствуют",
    saveAttendance: "Сохранить",
    saved: "Сохранено",
    unsaved: "Есть несохранённые изменения",
    searchStudent: "Поиск ученика...",
    studentCol: "Ученик",
    statusCol: "Статус",
    noStudents: "В этой группе нет активных учеников.",
    statusLabels: {
      present: "Был",
      absent_excused: "Уважит.",
      absent_unexcused: "Н/б",
    },
    modalTitle: "Создать урок",
    modalDesc: "Укажите дату и время занятия для группы",
    groupLabel: "Группа",
    selectGroup: "Выберите группу",
    dateLabel: "Дата урока",
    startTimeLabel: "Начало",
    endTimeLabel: "Конец",
    fillAll: "Заполните все поля.",
    lessonCreated: "Новый урок создан!",
    lessonCreateError: "Ошибка при создании урока.",
    loadLessonsError: "Ошибка загрузки списка уроков.",
    loadAttendanceError: "Ошибка загрузки посещаемости.",
    saveError: "Ошибка сохранения посещаемости.",
    attendanceSaved: "Посещаемость успешно сохранена!",
  },
  en: {
    weekDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    monthsShort: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    title: "Attendance Journal",
    lessonsCount: (n) => `${n} lessons`,
    branchSubtitle: (name) => `${name} — classes and daily roll call`,
    allSubtitle: "Classes, weekly schedule, and attendance across all branches",
    journal: "Journal",
    weekSchedule: "Weekly view",
    autoSchedule: "Auto schedule",
    newLesson: "New lesson",
    today: "Today",
    addLessonForDay: "Add lesson for this day",
    noLessonsDay: "No lessons",
    lessons: "Lessons",
    filters: { all: "All", today: "Today", past: "Past", upcoming: "Upcoming" },
    noLessonsFilter: "No lessons in this filter.",
    noLessonSelected: "No lesson selected",
    noLessonSelectedHint: "Select a lesson on the left or create a new one",
    totalStudents: "Total students",
    presentLabel: (rate) => `Present (${rate}%)`,
    excused: "Excused",
    unexcused: "Unexcused",
    lockedTeacher:
      "Only Director/Admin can edit attendance for past or future lessons.",
    markAllPresent: "Mark all present",
    saveAttendance: "Save",
    saved: "Saved",
    unsaved: "Unsaved changes",
    searchStudent: "Search student...",
    studentCol: "Student",
    statusCol: "Status",
    noStudents: "No active students in this group.",
    statusLabels: {
      present: "Present",
      absent_excused: "Excused",
      absent_unexcused: "Absent",
    },
    modalTitle: "Create lesson",
    modalDesc: "Specify date and time for the group lesson",
    groupLabel: "Group",
    selectGroup: "Select group",
    dateLabel: "Lesson date",
    startTimeLabel: "Start time",
    endTimeLabel: "End time",
    fillAll: "Please fill in all fields.",
    lessonCreated: "New lesson created!",
    lessonCreateError: "Failed to create lesson.",
    loadLessonsError: "Failed to load lessons.",
    loadAttendanceError: "Failed to load attendance.",
    saveError: "Failed to save attendance.",
    attendanceSaved: "Attendance saved successfully!",
  },
};

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLocalToday(): string {
  return toISODate(new Date());
}

function formatDateLocal(iso: string, months: string[]): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${months[m - 1]}, ${y}`;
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

function formatWeekRange(monday: Date, months: string[]): string {
  const sunday = addDays(monday, 6);
  const startPart = `${monday.getDate()} ${months[monday.getMonth()]}`;
  const endPart = `${sunday.getDate()} ${months[sunday.getMonth()]}, ${sunday.getFullYear()}`;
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

const STATUS_STYLE: Record<
  AttendanceStatus,
  { badge: "success" | "warning" | "danger"; activeClass: string }
> = {
  present: {
    badge: "success",
    activeClass: "bg-emerald-600 text-white shadow-xs",
  },
  absent_excused: {
    badge: "warning",
    activeClass: "bg-amber-500 text-white shadow-xs",
  },
  absent_unexcused: {
    badge: "danger",
    activeClass: "bg-rose-600 text-white shadow-xs",
  },
};

const STATUS_OPTIONS: AttendanceStatus[] = [
  "present",
  "absent_excused",
  "absent_unexcused",
];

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
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {copy.title}
            </h2>
            {!loadingLessons && (
              <span className="font-num bg-theme-soft text-theme inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold">
                {copy.lessonsCount(lessons.length)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch
              ? copy.branchSubtitle(activeBranch.name)
              : copy.allSubtitle}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 lg:w-auto lg:flex-row lg:items-center">
          <div className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs lg:inline-flex lg:w-auto">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "list"
                  ? "bg-theme-gradient shadow-theme text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" />
              {copy.journal}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "week"
                  ? "bg-theme-gradient shadow-theme text-white"
                  : "text-slate-600 hover:bg-slate-50"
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
                <Sparkles className="text-theme h-4 w-4 shrink-0" />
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
        <Card className="relative overflow-hidden p-4 sm:p-6">
          <div className="bg-theme-gradient absolute inset-x-0 top-0 h-1" />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 pt-1">
            <h3 className="text-base font-bold text-slate-900">
              {formatWeekRange(weekStart, copy.monthsShort)}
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
                {copy.today}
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
                        ? "border-blue-500/70 bg-blue-50/60"
                        : "border-slate-200 bg-slate-50/60"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-slate-200/70 pb-2">
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            isToday ? "text-theme" : "text-slate-500"
                          }`}
                        >
                          {day.label}
                        </p>
                        <p
                          className={`font-num text-base font-bold ${
                            isToday ? "text-theme" : "text-slate-900"
                          }`}
                        >
                          {day.dayNum}
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          title={copy.addLessonForDay}
                          onClick={() => openLessonModal(day.iso)}
                          className="hover:text-theme flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      {dayLessons.length === 0 ? (
                        <p className="py-6 text-center text-[11px] text-slate-400">
                          {copy.noLessonsDay}
                        </p>
                      ) : (
                        dayLessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectFromCalendar(lesson)}
                            className="w-full rounded-lg border border-slate-200/80 border-l-4 border-l-blue-600 bg-white p-2 text-left shadow-xs transition-all hover:shadow-sm"
                          >
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {lesson.group_title}
                            </p>
                            <p className="font-num text-theme mt-0.5 text-[11px] font-medium">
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
          {/* Left: Compact Lesson List */}
          <Card className="flex flex-col overflow-hidden lg:col-span-4 xl:col-span-3">
            <div className="space-y-2.5 border-b border-slate-100 bg-slate-50/70 p-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  {copy.lessons}
                </span>
                <Badge variant="info">{filteredSidebarLessons.length}</Badge>
              </div>

              <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/60 p-0.5">
                {(["all", "today", "past", "upcoming"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeFilter(key)}
                    className={`rounded-md py-1 text-[11px] font-semibold transition-all ${
                      timeFilter === key
                        ? "text-theme bg-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {copy.filters[key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[580px] divide-y divide-slate-100 overflow-y-auto">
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
                    {copy.noLessonsFilter}
                  </p>
                </div>
              ) : (
                groupedLessons.map(([dateKey, dayLessons]) => (
                  <div key={dateKey}>
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-slate-50/95 px-3.5 py-1.5 backdrop-blur-xs">
                      <span
                        className={`text-[11px] font-bold ${
                          dateKey === todayStr ? "text-theme" : "text-slate-500"
                        }`}
                      >
                        {dateKey === todayStr
                          ? copy.today
                          : formatDateLocal(dateKey, copy.monthsShort)}
                      </span>
                      <span className="font-num text-[10px] font-medium text-slate-400">
                        {dayLessons.length}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {dayLessons.map((lesson) => {
                        const isSelected = selectedLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setSelectedLesson(lesson)}
                            className={`flex w-full items-center justify-between border-l-[3px] px-3.5 py-2.5 text-left text-sm transition-colors ${
                              isSelected
                                ? "text-theme border-l-blue-600 bg-blue-50/80 font-semibold"
                                : "border-l-transparent text-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate font-medium">
                              {lesson.group_title}
                            </span>
                            <span
                              className={`font-num ml-2 shrink-0 text-[11px] ${
                                isSelected ? "text-theme" : "text-slate-400"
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

          {/* Right: Attendance Journal */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {!selectedLesson ? (
              <Card className="flex flex-col items-center justify-center border-dashed py-24 text-center">
                <div className="bg-theme-soft text-theme flex h-14 w-14 items-center justify-center rounded-2xl">
                  <Users className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900">
                  {copy.noLessonSelected}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {copy.noLessonSelectedHint}
                </p>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="relative overflow-hidden p-4">
                    <div className="bg-theme-gradient absolute inset-x-0 top-0 h-1" />
                    <div className="flex items-center justify-between pt-0.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {copy.totalStudents}
                        </p>
                        <p className="font-num mt-1 text-xl font-bold text-slate-900">
                          {stats.total}
                        </p>
                      </div>
                      <div className="bg-theme-soft text-theme flex h-9 w-9 items-center justify-center rounded-xl">
                        <Users className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>

                  <Card className="relative overflow-hidden p-4">
                    <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
                    <div className="flex items-center justify-between pt-0.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {copy.presentLabel(stats.rate)}
                        </p>
                        <p className="font-num mt-1 text-xl font-bold text-emerald-600">
                          {stats.present}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>

                  <Card className="relative overflow-hidden p-4">
                    <div className="absolute inset-x-0 top-0 h-1 bg-amber-500" />
                    <div className="flex items-center justify-between pt-0.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {copy.excused}
                        </p>
                        <p className="font-num mt-1 text-xl font-bold text-amber-600">
                          {stats.excused}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        <Clock className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>

                  <Card className="relative overflow-hidden p-4">
                    <div className="absolute inset-x-0 top-0 h-1 bg-rose-500" />
                    <div className="flex items-center justify-between pt-0.5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {copy.unexcused}
                        </p>
                        <p className="font-num mt-1 text-xl font-bold text-rose-600">
                          {stats.unexcused}
                        </p>
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                        <XCircle className="h-4 w-4" />
                      </div>
                    </div>
                  </Card>
                </div>

                <Card className="relative overflow-hidden">
                  <div className="bg-theme-gradient absolute inset-x-0 top-0 h-1" />

                  <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/groups/${selectedLesson.group_id}`}
                          className="font-display hover:text-theme text-lg font-bold text-slate-900 transition-colors"
                        >
                          {selectedLesson.group_title}
                        </Link>
                        <Badge variant="info">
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
                        <p className="mt-1.5 text-xs font-medium text-amber-600">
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
                            <CheckCheck className="h-4 w-4 text-emerald-600" />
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

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-3">
                    <div className="relative w-full sm:w-auto">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder={copy.searchStudent}
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm outline-none focus:border-blue-600 focus:bg-white sm:w-60"
                      />
                    </div>
                    {canEditSelectedLesson && enrollments.length > 0 && (
                      <Badge variant={isDirty ? "warning" : "success"} dot>
                        {isDirty ? copy.unsaved : copy.saved}
                      </Badge>
                    )}
                  </div>

                  {loadingAttendance ? (
                    <div className="space-y-2 p-6">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-12 animate-pulse rounded-xl bg-slate-100"
                        />
                      ))}
                    </div>
                  ) : filteredEnrollments.length === 0 ? (
                    <div className="py-16 text-center text-sm text-slate-500">
                      {copy.noStudents}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {filteredEnrollments.map((enr) => {
                        const status = statusMap[enr.student_id] ?? "present";
                        return (
                          <div
                            key={enr.id}
                            className="flex flex-col gap-3 px-6 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                                {getInitials(enr.student_name)}
                              </div>
                              <Link
                                to={`/students/${enr.student_id}`}
                                className="hover:text-theme truncate text-sm font-semibold text-slate-900"
                              >
                                {enr.student_name}
                              </Link>
                            </div>

                            {canEditSelectedLesson ? (
                              <div className="grid w-full grid-cols-3 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto">
                                {STATUS_OPTIONS.map((opt) => {
                                  const active = status === opt;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setStudentStatus(enr.student_id, opt)
                                      }
                                      className={`cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-xs font-semibold transition-all sm:px-3 ${
                                        active
                                          ? STATUS_STYLE[opt].activeClass
                                          : "text-slate-600 hover:text-slate-900"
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
            <label className="block text-[13px] font-semibold text-slate-700">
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
            <label className="block text-[13px] font-semibold text-slate-700">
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
              <label className="block text-[13px] font-semibold text-slate-700">
                {copy.startTimeLabel}
              </label>
              <TimePicker
                value={startTime}
                onChange={setStartTime}
                className="w-full"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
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

          <div className="flex justify-end gap-2 pt-2">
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
