import type { Lang } from "@/context/LanguageContext";
import type { Lead, LeadStatus } from "@/types/leads";

export type ViewMode = "kanban" | "table";

export const COLUMN_PAGE_SIZE = 12;

export interface ColumnConfig {
  status: LeadStatus;
  dot: string;
  avatar: string;
  topBar: string;
}

export const COLUMNS: ColumnConfig[] = [
  {
    status: "new",
    dot: "bg-blue-500",
    avatar: "bg-blue-50 text-blue-600",
    topBar: "from-blue-500 to-indigo-500",
  },
  {
    status: "contacted",
    dot: "bg-amber-500",
    avatar: "bg-amber-50 text-amber-600",
    topBar: "from-amber-400 to-orange-500",
  },
  {
    status: "trial",
    dot: "bg-violet-500",
    avatar: "bg-violet-50 text-violet-600",
    topBar: "from-violet-500 to-purple-500",
  },
  {
    status: "enrolled",
    dot: "bg-emerald-500",
    avatar: "bg-emerald-50 text-emerald-600",
    topBar: "from-emerald-500 to-teal-500",
  },
  {
    status: "lost",
    dot: "bg-rose-400",
    avatar: "bg-rose-50 text-rose-600",
    topBar: "from-rose-400 to-red-500",
  },
];

export interface LeadsCopy {
  title: string;
  allBranches: string;
  subtitleSuffix: string;
  searchPlaceholder: string;
  addLeadBtn: string;
  viewKanban: string;
  viewTable: string;
  allStatuses: string;
  showMore: (n: number) => string;
  statTotal: string;
  statNew: string;
  statTrial: string;
  statConversion: string;
  countSuffix: (n: number) => string;
  emptyColumn: string;
  emptyTable: string;
  deleteAria: string;
  openStudentProfile: string;
  profileShort: string;
  aiMessageBtn: string;
  convertBtn: string;
  colStudent: string;
  colPhone: string;
  colSource: string;
  colCourse: string;
  colBranch: string;
  colStatus: string;
  colActions: string;
  loadError: string;
  phoneFormatError: string;
  leadCreated: string;
  leadCreateError: string;
  statusUpdated: string;
  statusUpdateError: string;
  deleteConfirm: string;
  deletedSuccess: string;
  deleteError: string;
  convertedSuccess: (name: string) => string;
  convertError: string;
  createModalTitle: string;
  createModalDesc: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  sourceLabel: string;
  courseLabel: string;
  courseNotSelected: string;
  branchLabel: string;
  selectBranch: string;
  noteLabel: string;
  notePlaceholder: string;
  addBtn: string;
  convertModalTitle: string;
  attachGroupLabel: string;
  leaveWithoutGroup: string;
  discountLabel: string;
  startDateLabel: string;
  convertSubmitBtn: string;
  aiContext: (lead: Lead, statusLabel: string, sourceLabel: string) => string;
  statuses: Record<LeadStatus, string>;
  sources: Record<string, string>;
}

export const COPY: Record<Lang, LeadsCopy> = {
  uz: {
    title: "Lidlar (Qabul)",
    allBranches: "Barcha filiallar",
    subtitleSuffix: "yangi murojaatlar va voronka boshqaruvi",
    searchPlaceholder: "Ism yoki telefon...",
    addLeadBtn: "Lid qo'shish",
    viewKanban: "Kanban",
    viewTable: "Jadval",
    allStatuses: "Hammasi",
    showMore: (n) => `Yana ko'rsatish (+${n})`,
    statTotal: "Jami lidlar",
    statNew: "Yangi",
    statTrial: "Sinov darsida",
    statConversion: "Konversiya",
    countSuffix: (n) => `${n} ta`,
    emptyColumn: "Hozircha bo'sh",
    emptyTable: "Lidlar topilmadi",
    deleteAria: "O'chirish",
    openStudentProfile: "O'quvchi profilini ochish",
    profileShort: "Profil",
    aiMessageBtn: "AI xabar yozish",
    convertBtn: "O'quvchiga aylantirish",
    colStudent: "F.I.O",
    colPhone: "Telefon",
    colSource: "Manba",
    colCourse: "Kurs",
    colBranch: "Filial",
    colStatus: "Bosqich",
    colActions: "Amallar",
    loadError: "Lidlarni yuklashda xatolik yuz berdi.",
    phoneFormatError:
      "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak.",
    leadCreated: "Yangi lid qo'shildi!",
    leadCreateError: "Lid yaratishda xatolik yuz berdi.",
    statusUpdated: "Bosqich yangilandi!",
    statusUpdateError: "Holatni o'zgartirishda xatolik.",
    deleteConfirm: "Ushbu lidni o'chirmoqchimisiz?",
    deletedSuccess: "Lid o'chirildi.",
    deleteError: "O'chirishda xatolik.",
    convertedSuccess: (name) => `${name} o'quvchiga aylantirildi!`,
    convertError: "O'quvchiga aylantirishda xatolik.",
    createModalTitle: "Yangi lid qo'shish",
    createModalDesc: "Potensial o'quvchi ma'lumotlarini kiriting",
    nameLabel: "F.I.O",
    namePlaceholder: "Masalan: Jasur Karimov",
    phoneLabel: "Telefon raqami",
    sourceLabel: "Manba",
    courseLabel: "Kurs (ixtiyoriy)",
    courseNotSelected: "Tanlanmagan",
    branchLabel: "Filial",
    selectBranch: "Filialni tanlang",
    noteLabel: "Izoh (ixtiyoriy)",
    notePlaceholder: "Masalan: Kechki guruhga qiziqyapti",
    addBtn: "Qo'shish",
    convertModalTitle: "O'quvchiga aylantirish",
    attachGroupLabel: "Guruhga biriktirish (ixtiyoriy)",
    leaveWithoutGroup: "Hozircha guruhsiz qoldirish",
    discountLabel: "Chegirma (so'm)",
    startDateLabel: "Boshlanish sanasi",
    convertSubmitBtn: "Aylantirish",
    aiContext: (lead, statusLabel, sourceLabel) =>
      `Holat: ${statusLabel}. Manba: ${sourceLabel}.${lead.course_title ? ` Qiziqqan kurs: ${lead.course_title}.` : ""}${lead.note ? ` Izoh: ${lead.note}` : ""}`,
    statuses: {
      new: "Yangi",
      contacted: "Bog'lanildi",
      trial: "Sinov darsida",
      enrolled: "O'quvchi bo'ldi",
      lost: "Yo'qotildi",
    },
    sources: {
      instagram: "Instagram",
      telegram: "Telegram",
      website: "Veb-sayt",
      referral: "Tavsiya",
      walk_in: "Tashrif",
      call: "Qo'ng'iroq",
      other: "Boshqa",
    },
  },
  ru: {
    title: "Лиды (Приём)",
    allBranches: "Все филиалы",
    subtitleSuffix: "новые заявки и управление воронкой",
    searchPlaceholder: "Имя или телефон...",
    addLeadBtn: "Добавить лид",
    viewKanban: "Канбан",
    viewTable: "Таблица",
    allStatuses: "Все",
    showMore: (n) => `Показать ещё (+${n})`,
    statTotal: "Всего лидов",
    statNew: "Новые",
    statTrial: "На пробном уроке",
    statConversion: "Конверсия",
    countSuffix: (n) => `${n}`,
    emptyColumn: "Пока пусто",
    emptyTable: "Лиды не найдены",
    deleteAria: "Удалить",
    openStudentProfile: "Открыть профиль ученика",
    profileShort: "Профиль",
    aiMessageBtn: "Написать AI-сообщение",
    convertBtn: "Перевести в ученики",
    colStudent: "Ф.И.О",
    colPhone: "Телефон",
    colSource: "Источник",
    colCourse: "Курс",
    colBranch: "Филиал",
    colStatus: "Этап",
    colActions: "Действия",
    loadError: "Ошибка при загрузке лидов.",
    phoneFormatError: "Номер телефона должен быть в формате +998 90 123 45 67.",
    leadCreated: "Новый лид добавлен!",
    leadCreateError: "Ошибка при создании лида.",
    statusUpdated: "Этап обновлён!",
    statusUpdateError: "Ошибка при изменении статуса.",
    deleteConfirm: "Вы хотите удалить этот лид?",
    deletedSuccess: "Лид удалён.",
    deleteError: "Ошибка при удалении.",
    convertedSuccess: (name) => `${name} переведён(а) в ученики!`,
    convertError: "Ошибка при переводе в ученики.",
    createModalTitle: "Добавить новый лид",
    createModalDesc: "Введите данные потенциального ученика",
    nameLabel: "Ф.И.О",
    namePlaceholder: "Например: Жасур Каримов",
    phoneLabel: "Номер телефона",
    sourceLabel: "Источник",
    courseLabel: "Курс (необязательно)",
    courseNotSelected: "Не выбран",
    branchLabel: "Филиал",
    selectBranch: "Выберите филиал",
    noteLabel: "Примечание (необязательно)",
    notePlaceholder: "Например: Интересуется вечерней группой",
    addBtn: "Добавить",
    convertModalTitle: "Перевести в ученики",
    attachGroupLabel: "Зачислить в группу (необязательно)",
    leaveWithoutGroup: "Пока оставить без группы",
    discountLabel: "Скидка (сум)",
    startDateLabel: "Дата начала",
    convertSubmitBtn: "Перевести",
    aiContext: (lead, statusLabel, sourceLabel) =>
      `Статус: ${statusLabel}. Источник: ${sourceLabel}.${lead.course_title ? ` Интересующий курс: ${lead.course_title}.` : ""}${lead.note ? ` Примечание: ${lead.note}` : ""}`,
    statuses: {
      new: "Новый",
      contacted: "Связались",
      trial: "Пробный урок",
      enrolled: "Записался",
      lost: "Потерян",
    },
    sources: {
      instagram: "Instagram",
      telegram: "Telegram",
      website: "Веб-сайт",
      referral: "Рекомендация",
      walk_in: "Визит",
      call: "Звонок",
      other: "Другое",
    },
  },
  en: {
    title: "Leads (Admissions)",
    allBranches: "All branches",
    subtitleSuffix: "incoming inquiries and pipeline management",
    searchPlaceholder: "Name or phone...",
    addLeadBtn: "Add lead",
    viewKanban: "Kanban",
    viewTable: "Table",
    allStatuses: "All",
    showMore: (n) => `Show more (+${n})`,
    statTotal: "Total leads",
    statNew: "New",
    statTrial: "Trial class",
    statConversion: "Conversion",
    countSuffix: (n) => `${n}`,
    emptyColumn: "Empty for now",
    emptyTable: "No leads found",
    deleteAria: "Delete",
    openStudentProfile: "Open student profile",
    profileShort: "Profile",
    aiMessageBtn: "Write AI message",
    convertBtn: "Convert to student",
    colStudent: "Full name",
    colPhone: "Phone",
    colSource: "Source",
    colCourse: "Course",
    colBranch: "Branch",
    colStatus: "Stage",
    colActions: "Actions",
    loadError: "Failed to load leads.",
    phoneFormatError: "Phone number must match +998 90 123 45 67 format.",
    leadCreated: "New lead added!",
    leadCreateError: "Failed to create lead.",
    statusUpdated: "Stage updated!",
    statusUpdateError: "Failed to update status.",
    deleteConfirm: "Are you sure you want to delete this lead?",
    deletedSuccess: "Lead deleted.",
    deleteError: "Failed to delete lead.",
    convertedSuccess: (name) => `${name} converted to a student!`,
    convertError: "Failed to convert lead to student.",
    createModalTitle: "Add new lead",
    createModalDesc: "Enter prospective student details",
    nameLabel: "Full name",
    namePlaceholder: "e.g. Jasur Karimov",
    phoneLabel: "Phone number",
    sourceLabel: "Source",
    courseLabel: "Course (optional)",
    courseNotSelected: "Not selected",
    branchLabel: "Branch",
    selectBranch: "Select branch",
    noteLabel: "Note (optional)",
    notePlaceholder: "e.g. Interested in evening group",
    addBtn: "Add",
    convertModalTitle: "Convert to student",
    attachGroupLabel: "Assign to group (optional)",
    leaveWithoutGroup: "Leave without group for now",
    discountLabel: "Discount (UZS)",
    startDateLabel: "Start date",
    convertSubmitBtn: "Convert",
    aiContext: (lead, statusLabel, sourceLabel) =>
      `Status: ${statusLabel}. Source: ${sourceLabel}.${lead.course_title ? ` Interested course: ${lead.course_title}.` : ""}${lead.note ? ` Note: ${lead.note}` : ""}`,
    statuses: {
      new: "New",
      contacted: "Contacted",
      trial: "Trial",
      enrolled: "Enrolled",
      lost: "Lost",
    },
    sources: {
      instagram: "Instagram",
      telegram: "Telegram",
      website: "Website",
      referral: "Referral",
      walk_in: "Walk-in",
      call: "Call",
      other: "Other",
    },
  },
};

export const INITIAL_LIMITS: Record<LeadStatus, number> = {
  new: COLUMN_PAGE_SIZE,
  contacted: COLUMN_PAGE_SIZE,
  trial: COLUMN_PAGE_SIZE,
  enrolled: COLUMN_PAGE_SIZE,
  lost: COLUMN_PAGE_SIZE,
};

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
