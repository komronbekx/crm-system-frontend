import type { AxiosError } from "axios";
import { attendanceApi } from "@/api/attendance.api";
import type { Lang } from "@/i18n/translations";
import type { AttendanceStatus, Lesson } from "@/types/attendance";

export type ViewMode = "list" | "week";
export type TimeFilter = "all" | "today" | "past" | "upcoming";

export interface AttendanceCopy {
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

export const COPY: Record<Lang, AttendanceCopy> = {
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

export const STATUS_STYLE: Record<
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

export const STATUS_OPTIONS: AttendanceStatus[] = [
  "present",
  "absent_excused",
  "absent_unexcused",
];

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLocalToday(): string {
  return toISODate(new Date());
}

export function formatDateLocal(iso: string, months: string[]): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${months[m - 1]}, ${y}`;
}

export function getMonday(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatWeekRange(monday: Date, months: string[]): string {
  const sunday = addDays(monday, 6);
  const startPart = `${monday.getDate()} ${months[monday.getMonth()]}`;
  const endPart = `${sunday.getDate()} ${months[sunday.getMonth()]}, ${sunday.getFullYear()}`;
  return `${startPart} – ${endPart}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function extractErrorMessage(err: unknown, fallback: string): string {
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

export async function fetchAllLessons(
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
