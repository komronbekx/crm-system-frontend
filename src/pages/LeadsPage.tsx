import {
  LayoutGrid,
  List,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { leadsApi } from "@/api/leads.api";
import { AiMessageModal } from "@/components/ai/AiMessageModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { Course, Group } from "@/types/academics";
import {
  LEAD_SOURCE_LABELS,
  type Lead,
  type LeadSource,
  type LeadStatus,
} from "@/types/leads";

type ViewMode = "kanban" | "table";

const COLUMN_PAGE_SIZE = 12;

interface ColumnConfig {
  status: LeadStatus;
  dot: string;
  avatar: string;
  topBar: string;
}

const COLUMNS: ColumnConfig[] = [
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

interface LeadsCopy {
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

const COPY: Record<Lang, LeadsCopy> = {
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

const INITIAL_LIMITS: Record<LeadStatus, number> = {
  new: COLUMN_PAGE_SIZE,
  contacted: COLUMN_PAGE_SIZE,
  trial: COLUMN_PAGE_SIZE,
  enrolled: COLUMN_PAGE_SIZE,
  lost: COLUMN_PAGE_SIZE,
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function LeadsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [leads, setLeads] = useState<Lead[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [columnLimits, setColumnLimits] =
    useState<Record<LeadStatus, number>>(INITIAL_LIMITS);

  // AI message modal
  const [aiLead, setAiLead] = useState<Lead | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [source, setSource] = useState<LeadSource>("instagram");
  const [courseId, setCourseId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Convert modal
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [convertGroupId, setConvertGroupId] = useState("");
  const [convertDiscount, setConvertDiscount] = useState("0");
  const [convertStartDate, setConvertStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [converting, setConverting] = useState(false);

  const getSourceLabel = useCallback(
    (src: LeadSource): string => c.sources[src] ?? LEAD_SOURCE_LABELS[src],
    [c.sources],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [leadsRes, coursesRes, groupsRes] = await Promise.all([
        leadsApi.getLeads({ branch_id: branchParam, search }),
        academicsApi.getCourses(1, branchParam),
        academicsApi.getGroups(1, branchParam),
      ]);
      setLeads(leadsRes);
      setCourses(coursesRes.results);
      setGroups(groupsRes.results);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, search, c.loadError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const openCreateModal = () => {
    setFullName("");
    setPhone("+998 ");
    setSource("instagram");
    setCourseId("");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setNote("");
    setCreateOpen(true);
  };

  const openConvertModal = (lead: Lead) => {
    setConvertingLead(lead);
    setConvertGroupId("");
    setConvertDiscount("0");
    setConvertStartDate(new Date().toISOString().slice(0, 10));
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidUzPhone(phone)) {
      toast.error(c.phoneFormatError);
      return;
    }
    setSubmitting(true);
    try {
      await leadsApi.createLead({
        full_name: fullName.trim(),
        phone_number: normalizeUzPhone(phone),
        status: "new",
        source,
        course_id: courseId || null,
        note: note.trim(),
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      });
      toast.success(c.leadCreated);
      setCreateOpen(false);
      await loadAll();
    } catch {
      toast.error(c.leadCreateError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    try {
      await leadsApi.updateLead(leadId, { status });
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status } : l)),
      );
      toast.success(c.statusUpdated);
    } catch {
      toast.error(c.statusUpdateError);
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!window.confirm(c.deleteConfirm)) return;
    try {
      await leadsApi.deleteLead(leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      toast.success(c.deletedSuccess);
    } catch {
      toast.error(c.deleteError);
    }
  };

  const handleConvert = async (e: FormEvent) => {
    e.preventDefault();
    if (!convertingLead) return;
    setConverting(true);
    try {
      await leadsApi.convertLead(convertingLead.id, {
        group_id: convertGroupId || null,
        discount: convertDiscount || "0",
        start_date: convertStartDate || null,
      });
      toast.success(c.convertedSuccess(convertingLead.full_name));
      setConvertingLead(null);
      await loadAll();
    } catch {
      toast.error(c.convertError);
    } finally {
      setConverting(false);
    }
  };

  const totalCount = leads.length;
  const newCount = leads.filter((l) => l.status === "new").length;
  const trialCount = leads.filter((l) => l.status === "trial").length;
  const enrolledCount = leads.filter((l) => l.status === "enrolled").length;
  const conversionRate =
    totalCount > 0 ? Math.round((enrolledCount / totalCount) * 100) : 0;

  const filteredTableLeads =
    statusFilter === "all"
      ? leads
      : leads.filter((l) => l.status === statusFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200/90 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            {/* View Mode Toggle */}
            <div className="grid flex-1 grid-cols-2 rounded-xl border border-slate-200/90 bg-white p-0.5 shadow-xs sm:inline-flex sm:flex-none">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "kanban"
                    ? "bg-theme-gradient shadow-theme text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                {c.viewKanban}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "table"
                    ? "bg-theme-gradient shadow-theme text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <List className="h-3.5 w-3.5 shrink-0" />
                {c.viewTable}
              </button>
            </div>

            {canEdit && (
              <Button
                onClick={openCreateModal}
                size="sm"
                className="h-9 shrink-0 justify-center whitespace-nowrap px-3.5"
              >
                <Plus className="h-4 w-4 shrink-0" />
                {c.addLeadBtn}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {c.statTotal}
          </p>
          <p className="font-num mt-0.5 text-xl font-bold text-slate-900">
            {c.countSuffix(totalCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            {c.statNew}
          </p>
          <p className="font-num mt-0.5 text-xl font-bold text-slate-900">
            {c.countSuffix(newCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {c.statTrial}
          </p>
          <p className="font-num mt-0.5 text-xl font-bold text-slate-900">
            {c.countSuffix(trialCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            {c.statConversion}
          </p>
          <p className="font-num mt-0.5 text-xl font-bold text-emerald-600">
            {conversionRate}%
          </p>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="h-80 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = leads.filter((l) => l.status === col.status);
            const limit = columnLimits[col.status];
            const visibleItems = items.slice(0, limit);
            const remaining = items.length - visibleItems.length;

            return (
              <div
                key={col.status}
                className="flex max-h-[calc(100vh-290px)] min-h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200/75 bg-slate-100/70"
              >
                {/* Thin Top Accent Bar */}
                <div
                  className={`h-[3px] shrink-0 bg-gradient-to-r ${col.topBar}`}
                />

                {/* Sticky Column Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200/60 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="text-[12.5px] font-bold text-slate-800">
                      {c.statuses[col.status]}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 shadow-xs ring-1 ring-slate-200/70">
                    {items.length}
                  </span>
                </div>

                {/* Scrollable Compact Cards */}
                <div className="flex-1 space-y-2 overflow-y-auto px-2 py-2.5">
                  {items.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-200/90 text-xs font-medium text-slate-400">
                      {c.emptyColumn}
                    </div>
                  ) : (
                    <>
                      {visibleItems.map((lead) => (
                        <div
                          key={lead.id}
                          className="group rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-slate-300/90 hover:shadow-sm"
                        >
                          {/* Row 1: Avatar, Name/Phone, Delete */}
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="flex min-w-0 items-center gap-2">
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-bold ${col.avatar}`}
                              >
                                {getInitials(lead.full_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-bold leading-tight text-slate-900">
                                  {lead.full_name}
                                </p>
                                <a
                                  href={`tel:${lead.phone_number}`}
                                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors hover:text-blue-600"
                                >
                                  <Phone className="h-2.5 w-2.5 shrink-0" />
                                  <span className="truncate">
                                    {lead.phone_number}
                                  </span>
                                </a>
                              </div>
                            </div>

                            {canEdit && !lead.converted_student_id && (
                              <button
                                type="button"
                                onClick={() => handleDelete(lead.id)}
                                aria-label={c.deleteAria}
                                title={c.deleteAria}
                                className="shrink-0 cursor-pointer rounded-md p-1 text-slate-400 opacity-70 transition-all hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Row 2: Compact Tags */}
                          <div className="mt-2 flex flex-wrap gap-1">
                            <Badge variant="default">
                              {getSourceLabel(lead.source)}
                            </Badge>
                            {lead.course_title && (
                              <Badge variant="info">{lead.course_title}</Badge>
                            )}
                            {!activeBranchId && lead.branch_name && (
                              <Badge variant="default">
                                {lead.branch_name}
                              </Badge>
                            )}
                          </div>

                          {lead.note && (
                            <p
                              title={lead.note}
                              className="mt-1.5 line-clamp-1 rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-500"
                            >
                              {lead.note}
                            </p>
                          )}

                          {/* Row 3: Compact Inline Action Bar */}
                          {canEdit && (
                            <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 pt-2">
                              {lead.converted_student_id ? (
                                <Link
                                  to={`/students/${lead.converted_student_id}`}
                                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-1 text-[11.5px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  {c.openStudentProfile}
                                </Link>
                              ) : (
                                <>
                                  <select
                                    value={lead.status}
                                    onChange={(e) =>
                                      handleStatusChange(
                                        lead.id,
                                        e.target.value as LeadStatus,
                                      )
                                    }
                                    className="h-7 min-w-0 flex-1 rounded-lg border border-slate-200/90 bg-slate-50 px-1.5 text-[11px] font-semibold text-slate-700 outline-none transition-colors focus:border-blue-500"
                                  >
                                    {COLUMNS.map((colItem) => (
                                      <option
                                        key={colItem.status}
                                        value={colItem.status}
                                      >
                                        {c.statuses[colItem.status]}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => setAiLead(lead)}
                                    title={c.aiMessageBtn}
                                    aria-label={c.aiMessageBtn}
                                    className="text-theme flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white transition-colors hover:bg-slate-50"
                                  >
                                    <Sparkles className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openConvertModal(lead)}
                                    title={c.convertBtn}
                                    aria-label={c.convertBtn}
                                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white text-emerald-600 transition-colors hover:bg-emerald-50"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      ))}

                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setColumnLimits((prev) => ({
                              ...prev,
                              [col.status]: prev[col.status] + COLUMN_PAGE_SIZE,
                            }))
                          }
                          className="w-full cursor-pointer rounded-xl border border-dashed border-slate-300/90 bg-white/60 py-1.5 text-[11.5px] font-semibold text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
                        >
                          {c.showMore(remaining)}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="space-y-3">
          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                statusFilter === "all"
                  ? "bg-theme-gradient shadow-theme text-white"
                  : "border border-slate-200/80 bg-white text-slate-600 hover:text-slate-900"
              }`}
            >
              {c.allStatuses} ({totalCount})
            </button>
            {COLUMNS.map((col) => {
              const count = leads.filter((l) => l.status === col.status).length;
              const active = statusFilter === col.status;
              return (
                <button
                  key={col.status}
                  type="button"
                  onClick={() => setStatusFilter(col.status)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? "bg-theme-gradient shadow-theme text-white"
                      : "border border-slate-200/80 bg-white text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {!active && (
                    <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                  )}
                  {c.statuses[col.status]} ({count})
                </button>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">{c.colStudent}</th>
                    <th className="px-4 py-3">{c.colPhone}</th>
                    <th className="px-4 py-3">{c.colSource}</th>
                    <th className="px-4 py-3">{c.colCourse}</th>
                    {!activeBranchId && (
                      <th className="px-4 py-3">{c.colBranch}</th>
                    )}
                    <th className="px-4 py-3">{c.colStatus}</th>
                    {canEdit && (
                      <th className="px-4 py-3 text-right">{c.colActions}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTableLeads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={canEdit ? 7 : 6}
                        className="px-4 py-10 text-center text-sm text-slate-400"
                      >
                        {c.emptyTable}
                      </td>
                    </tr>
                  ) : (
                    filteredTableLeads.map((lead) => {
                      const colCfg =
                        COLUMNS.find((item) => item.status === lead.status) ??
                        COLUMNS[0];
                      return (
                        <tr
                          key={lead.id}
                          className="transition-colors hover:bg-slate-50/70"
                        >
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-bold ${colCfg.avatar}`}
                              >
                                {getInitials(lead.full_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-slate-900">
                                  {lead.full_name}
                                </p>
                                {lead.note && (
                                  <p className="max-w-[220px] truncate text-[11px] text-slate-400">
                                    {lead.note}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-[13px] text-slate-600">
                            <a
                              href={`tel:${lead.phone_number}`}
                              className="inline-flex items-center gap-1 hover:text-blue-600"
                            >
                              {lead.phone_number}
                            </a>
                          </td>
                          <td className="px-4 py-2.5">
                            <Badge variant="default">
                              {getSourceLabel(lead.source)}
                            </Badge>
                          </td>
                          <td className="px-4 py-2.5">
                            {lead.course_title ? (
                              <Badge variant="info">{lead.course_title}</Badge>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          {!activeBranchId && (
                            <td className="px-4 py-2.5 text-xs text-slate-600">
                              {lead.branch_name ?? "—"}
                            </td>
                          )}
                          <td className="px-4 py-2.5">
                            {canEdit && !lead.converted_student_id ? (
                              <select
                                value={lead.status}
                                onChange={(e) =>
                                  handleStatusChange(
                                    lead.id,
                                    e.target.value as LeadStatus,
                                  )
                                }
                                className="h-7 rounded-lg border border-slate-200/90 bg-slate-50 px-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                              >
                                {COLUMNS.map((colItem) => (
                                  <option
                                    key={colItem.status}
                                    value={colItem.status}
                                  >
                                    {c.statuses[colItem.status]}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${colCfg.dot}`}
                                />
                                {c.statuses[lead.status]}
                              </span>
                            )}
                          </td>
                          {canEdit && (
                            <td className="px-4 py-2.5">
                              <div className="flex items-center justify-end gap-1.5">
                                {lead.converted_student_id ? (
                                  <Link
                                    to={`/students/${lead.converted_student_id}`}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    {c.profileShort}
                                  </Link>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setAiLead(lead)}
                                      title={c.aiMessageBtn}
                                      aria-label={c.aiMessageBtn}
                                      className="text-theme flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white hover:bg-slate-50"
                                    >
                                      <Sparkles className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openConvertModal(lead)}
                                      title={c.convertBtn}
                                      aria-label={c.convertBtn}
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white text-emerald-600 hover:bg-emerald-50"
                                    >
                                      <UserCheck className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(lead.id)}
                                      title={c.deleteAria}
                                      aria-label={c.deleteAria}
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Create Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={c.createModalTitle}
        description={c.createModalDesc}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <Input
            id="lead-name"
            label={c.nameLabel}
            placeholder={c.namePlaceholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="lead-phone"
            type="tel"
            inputMode="numeric"
            label={c.phoneLabel}
            placeholder="+998 90 123 45 67"
            maxLength={17}
            value={phone}
            onChange={(e) => setPhone(formatUzPhone(e.target.value))}
            className="tabular-nums"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                {c.sourceLabel}
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
              >
                {(Object.keys(LEAD_SOURCE_LABELS) as LeadSource[]).map(
                  (val) => (
                    <option key={val} value={val}>
                      {getSourceLabel(val)}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                {c.courseLabel}
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">{c.courseNotSelected}</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                {c.branchLabel}
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
                required
              >
                <option value="">{c.selectBranch}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.noteLabel}
            </label>
            <textarea
              rows={2}
              placeholder={c.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={submitting}>
              {c.addBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Convert Lead Modal */}
      <Modal
        open={convertingLead !== null}
        onClose={() => setConvertingLead(null)}
        title={c.convertModalTitle}
        description={
          convertingLead
            ? `${convertingLead.full_name} (${convertingLead.phone_number})`
            : ""
        }
      >
        <form onSubmit={handleConvert} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.attachGroupLabel}
            </label>
            <select
              value={convertGroupId}
              onChange={(e) => setConvertGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">{c.leaveWithoutGroup}</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="convert-discount"
              type="number"
              min="0"
              label={c.discountLabel}
              value={convertDiscount}
              onChange={(e) => setConvertDiscount(e.target.value)}
            />
            <Input
              id="convert-start-date"
              type="date"
              label={c.startDateLabel}
              value={convertStartDate}
              onChange={(e) => setConvertStartDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConvertingLead(null)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={converting}>
              {c.convertSubmitBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Message Modal */}
      {aiLead && (
        <AiMessageModal
          open={aiLead !== null}
          onClose={() => setAiLead(null)}
          messageType="lead"
          recipientName={aiLead.full_name}
          contextText={c.aiContext(
            aiLead,
            c.statuses[aiLead.status],
            getSourceLabel(aiLead.source),
          )}
        />
      )}
    </div>
  );
}
