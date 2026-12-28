import {
  LayoutGrid,
  List,
  Phone,
  Plus,
  Search,
  QrCode,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
// lucide-react importiga QrCode qo'shing
import { DatePicker } from "@/components/ui/DatePicker";
import { PublicApplyLinkModal } from "@/components/leads/PublicApplyLinkModal";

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
import { Select } from "@/components/ui/Select";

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
  const [qrModalOpen, setQrModalOpen] = useState(false);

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
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9.5 w-full rounded-full border border-white/80 bg-white/75 pl-9.5 pr-4 text-sm text-slate-900 shadow-xs backdrop-blur-md outline-none transition-all placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/65 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            {/* View Mode Toggle */}
            <div className="grid flex-1 grid-cols-2 rounded-full border border-white/80 bg-white/65 p-0.5 shadow-xs backdrop-blur-md sm:inline-flex sm:flex-none dark:border-white/[0.1] dark:bg-slate-900/60">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "kanban"
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                {c.viewKanban}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "table"
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5 shrink-0" />
                {c.viewTable}
              </button>
            </div>

            {canEdit && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => setQrModalOpen(true)}
                  size="sm"
                  className="h-9.5 shrink-0 justify-center whitespace-nowrap rounded-full px-3.5"
                >
                  <QrCode className="text-theme h-4 w-4 shrink-0" />
                  Ariza havolasi
                </Button>
                <Button
                  onClick={openCreateModal}
                  size="sm"
                  className="h-9.5 shrink-0 justify-center whitespace-nowrap rounded-full px-4"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  {c.addLeadBtn}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Summary Bento Strip */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {c.statTotal}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(totalCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            {c.statNew}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(newCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {c.statTrial}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(trialCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              {c.statConversion}
            </p>
            <span className="font-num text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              {conversionRate}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, conversionRate))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="glass-card h-80 animate-pulse rounded-[24px]"
            />
          ))}
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = leads.filter((l) => l.status === col.status);
            const limit = columnLimits[col.status];
            const visibleItems = items.slice(0, limit);
            const remaining = items.length - visibleItems.length;

            return (
              <div
                key={col.status}
                className="flex max-h-[calc(100vh-290px)] min-h-[380px] flex-col overflow-hidden rounded-[24px] border border-white/75 bg-white/45 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-900/45"
              >
                {/* Sticky Column Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-900/[0.06] px-3.5 py-3 dark:border-white/[0.07]">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ring-2 ring-white/80 dark:ring-slate-900/80 ${col.dot}`}
                    />
                    <h3 className="text-[12.5px] font-bold tracking-tight text-slate-800 dark:text-slate-100">
                      {c.statuses[col.status]}
                    </h3>
                  </div>
                  <span className="font-num rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 shadow-xs ring-1 ring-slate-900/[0.06] dark:bg-white/[0.1] dark:text-slate-200 dark:ring-white/[0.1]">
                    {items.length}
                  </span>
                </div>

                {/* Scrollable Cards */}
                <div className="flex-1 space-y-2.5 overflow-y-auto px-2.5 py-2.5">
                  {items.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/30 text-xs font-medium text-slate-400 dark:border-white/[0.1] dark:bg-white/[0.02] dark:text-slate-500">
                      {c.emptyColumn}
                    </div>
                  ) : (
                    <>
                      {visibleItems.map((lead) => (
                        <div
                          key={lead.id}
                          className="group rounded-[18px] border border-white/85 bg-white/85 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-150 hover:bg-white hover:shadow-[0_6px_18px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-slate-900/75 dark:hover:border-white/[0.15] dark:hover:bg-slate-900/95"
                        >
                          {/* Row 1: Avatar, Name/Phone, Delete */}
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${col.avatar}`}
                              >
                                {getInitials(lead.full_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-bold leading-tight text-slate-900 dark:text-white">
                                  {lead.full_name}
                                </p>
                                <a
                                  href={`tel:${lead.phone_number}`}
                                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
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
                                className="shrink-0 cursor-pointer rounded-full p-1 text-slate-400 opacity-75 transition-all hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Row 2: Tags */}
                          <div className="mt-2.5 flex flex-wrap gap-1">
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
                              className="mt-2 line-clamp-1 rounded-xl bg-slate-900/[0.04] px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-white/[0.05] dark:text-slate-300"
                            >
                              {lead.note}
                            </p>
                          )}

                          {/* Row 3: Action Bar */}
                          {canEdit && (
                            <div className="mt-2.5 flex items-center gap-1.5 border-t border-slate-900/[0.06] pt-2.5 dark:border-white/[0.07]">
                              {lead.converted_student_id ? (
                                <Link
                                  to={`/students/${lead.converted_student_id}`}
                                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-500/12 py-1.5 text-[11.5px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300 dark:hover:bg-emerald-500/30"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  {c.openStudentProfile}
                                </Link>
                              ) : (
                                <>
                                  <Select
                                    value={lead.status}
                                    onChange={(val) =>
                                      handleStatusChange(
                                        lead.id,
                                        val as LeadStatus,
                                      )
                                    }
                                    className="min-w-0 flex-1"
                                    options={COLUMNS.map((colItem) => ({
                                      value: colItem.status,
                                      label: c.statuses[colItem.status],
                                    }))}
                                  />

                                  <button
                                    type="button"
                                    onClick={() => setAiLead(lead)}
                                    title={c.aiMessageBtn}
                                    aria-label={c.aiMessageBtn}
                                    className="text-theme flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 shadow-xs transition-all hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                                  >
                                    <Sparkles className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openConvertModal(lead)}
                                    title={c.convertBtn}
                                    aria-label={c.convertBtn}
                                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50/80 text-emerald-600 shadow-xs transition-all hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25"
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
                          className="w-full cursor-pointer rounded-full border border-dashed border-slate-300/90 bg-white/60 py-2 text-[11.5px] font-semibold text-slate-600 transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.14] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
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
        /* Lead Inbox Table View (image_9287ae style) */
        <div className="space-y-3.5">
          {/* Status Filter Pill Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.05]">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  statusFilter === "all"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {c.allStatuses} ({totalCount})
              </button>
              {COLUMNS.map((col) => {
                const count = leads.filter(
                  (l) => l.status === col.status,
                ).length;
                const active = statusFilter === col.status;
                return (
                  <button
                    key={col.status}
                    type="button"
                    onClick={() => setStatusFilter(col.status)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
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
          </div>

          <div className="glass-card overflow-hidden rounded-[26px]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-separate border-spacing-y-1 px-2 py-2 text-left text-sm">
                <thead>
                  <tr className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    <th className="px-4 py-2.5">{c.colStudent}</th>
                    <th className="px-3 py-2.5">{c.colSource}</th>
                    <th className="px-3 py-2.5">{c.colCourse}</th>
                    <th className="px-3 py-2.5">Ball</th>
                    {!activeBranchId && (
                      <th className="px-3 py-2.5">{c.colBranch}</th>
                    )}
                    <th className="px-3 py-2.5">{c.colStatus}</th>
                    {canEdit && (
                      <th className="px-4 py-2.5 text-right">{c.colActions}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredTableLeads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={canEdit ? 7 : 6}
                        className="px-4 py-12 text-center text-sm text-slate-400 dark:text-slate-500"
                      >
                        {c.emptyTable}
                      </td>
                    </tr>
                  ) : (
                    filteredTableLeads.map((lead) => {
                      const colIndex = Math.max(
                        0,
                        COLUMNS.findIndex(
                          (item) => item.status === lead.status,
                        ),
                      );
                      const colCfg = COLUMNS[colIndex] ?? COLUMNS[0];
                      const rawScore = lead.converted_student_id
                        ? 100
                        : Math.min(
                            96,
                            36 +
                              colIndex * 18 +
                              (lead.course_title ? 10 : 0) +
                              (lead.note ? 6 : 0),
                          );
                      const ringColor =
                        rawScore >= 80
                          ? "#10b981"
                          : rawScore >= 60
                            ? "var(--obsidian)"
                            : "#94a3b8";

                      return (
                        <tr
                          key={lead.id}
                          className="rounded-2xl transition-all duration-150 hover:bg-white/60 dark:hover:bg-white/[0.05]"
                        >
                          <td className="rounded-l-2xl px-4 py-2.5">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${colCfg.avatar}`}
                              >
                                {getInitials(lead.full_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                                  {lead.full_name}
                                </p>
                                <p className="max-w-[220px] truncate text-[11.5px] tabular-nums text-slate-500 dark:text-slate-400">
                                  {lead.phone_number}
                                  {lead.note ? ` · ${lead.note}` : ""}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge variant="default">
                              {getSourceLabel(lead.source)}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5">
                            {lead.course_title ? (
                              <Badge variant="info">{lead.course_title}</Badge>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-900/[0.08] xl:block dark:bg-white/[0.1]">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${rawScore}%`,
                                    backgroundColor: ringColor,
                                  }}
                                />
                              </div>
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full p-[2.5px]"
                                style={{
                                  background: `conic-gradient(${ringColor} ${rawScore * 3.6}deg, rgba(148,163,184,0.22) 0deg)`,
                                }}
                              >
                                <div className="font-num flex h-full w-full items-center justify-center rounded-full bg-white text-[10.5px] font-extrabold text-slate-900 dark:bg-[#0e121c] dark:text-white">
                                  {rawScore}
                                </div>
                              </div>
                            </div>
                          </td>
                          {!activeBranchId && (
                            <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                              {lead.branch_name ?? "—"}
                            </td>
                          )}
                          <td className="px-3 py-2.5">
                            {canEdit && !lead.converted_student_id ? (
                              <Select
                                value={lead.status}
                                onChange={(val) =>
                                  handleStatusChange(lead.id, val as LeadStatus)
                                }
                                className="w-36"
                                options={COLUMNS.map((colItem) => ({
                                  value: colItem.status,
                                  label: c.statuses[colItem.status],
                                }))}
                              />
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${colCfg.dot}`}
                                />
                                {c.statuses[lead.status]}
                              </span>
                            )}
                          </td>
                          {canEdit && (
                            <td className="rounded-r-2xl px-4 py-2.5">
                              <div className="flex items-center justify-end gap-1.5">
                                {lead.converted_student_id ? (
                                  <Link
                                    to={`/students/${lead.converted_student_id}`}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    {c.profileShort}
                                  </Link>
                                ) : (
                                  <>
                                    <a
                                      href={`tel:${lead.phone_number}`}
                                      className="btn-obsidian inline-flex h-8 items-center gap-1.5 px-3 text-[11.5px] font-semibold"
                                    >
                                      <Phone className="h-3 w-3" />
                                      Call
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => setAiLead(lead)}
                                      title={c.aiMessageBtn}
                                      aria-label={c.aiMessageBtn}
                                      className="text-theme flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 shadow-xs hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                                    >
                                      <Sparkles className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openConvertModal(lead)}
                                      title={c.convertBtn}
                                      aria-label={c.convertBtn}
                                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50/80 text-emerald-600 shadow-xs hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400"
                                    >
                                      <UserCheck className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(lead.id)}
                                      title={c.deleteAria}
                                      aria-label={c.deleteAria}
                                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-400 shadow-xs hover:bg-rose-50 hover:text-rose-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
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
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.sourceLabel}
              </label>
              <Select
                value={source}
                onChange={(val) => setSource(val as LeadSource)}
                className="w-full"
                options={(Object.keys(LEAD_SOURCE_LABELS) as LeadSource[]).map(
                  (val) => ({
                    value: val,
                    label: getSourceLabel(val),
                  }),
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.courseLabel}
              </label>
              <Select
                value={courseId}
                onChange={setCourseId}
                placeholder={c.courseNotSelected}
                className="w-full"
                options={[
                  { value: "", label: c.courseNotSelected },
                  ...courses.map((course) => ({
                    value: course.id,
                    label: course.title,
                  })),
                ]}
              />
            </div>
          </div>
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.branchLabel}
              </label>
              <Select
                value={branchId}
                onChange={setBranchId}
                placeholder={c.selectBranch}
                className="w-full"
                options={[
                  { value: "", label: c.selectBranch },
                  ...branches.map((b) => ({
                    value: b.id,
                    label: b.name,
                  })),
                ]}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.noteLabel}
            </label>
            <textarea
              rows={2}
              placeholder={c.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-white/70 p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setCreateOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              className="rounded-full"
            >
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
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.attachGroupLabel}
            </label>
            <Select
              value={convertGroupId}
              onChange={setConvertGroupId}
              placeholder={c.leaveWithoutGroup}
              className="w-full"
              options={[
                { value: "", label: c.leaveWithoutGroup },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.title,
                })),
              ]}
            />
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
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.startDateLabel}
              </label>
              <DatePicker
                value={convertStartDate}
                onChange={setConvertStartDate}
                align="right"
                className="w-full"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setConvertingLead(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={converting}
              className="rounded-full"
            >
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

      {/* Public Lead Form & QR Modal */}
      <PublicApplyLinkModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />
    </div>
  );
}
