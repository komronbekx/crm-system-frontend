import { Phone, Plus, Search, Sparkles, Trash2, UserCheck } from "lucide-react";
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
import type { Course, Group } from "@/types/academics";
import {
  LEAD_SOURCE_LABELS,
  type Lead,
  type LeadSource,
  type LeadStatus,
} from "@/types/leads";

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
  statTotal: string;
  statNew: string;
  statTrial: string;
  statConversion: string;
  countSuffix: (n: number) => string;
  emptyColumn: string;
  deleteAria: string;
  openStudentProfile: string;
  aiMessageBtn: string;
  convertBtn: string;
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
    statTotal: "Jami lidlar",
    statNew: "Yangi",
    statTrial: "Sinov darsida",
    statConversion: "Konversiya",
    countSuffix: (n) => `${n} ta`,
    emptyColumn: "Hozircha bo'sh",
    deleteAria: "O'chirish",
    openStudentProfile: "O'quvchi profilini ochish",
    aiMessageBtn: "AI xabar yozish",
    convertBtn: "O'quvchiga aylantirish",
    loadError: "Lidlarni yuklashda xatolik yuz berdi.",
    phoneFormatError: "Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak.",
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
    statTotal: "Всего лидов",
    statNew: "Новые",
    statTrial: "На пробном уроке",
    statConversion: "Конверсия",
    countSuffix: (n) => `${n}`,
    emptyColumn: "Пока пусто",
    deleteAria: "Удалить",
    openStudentProfile: "Открыть профиль ученика",
    aiMessageBtn: "Написать AI-сообщение",
    convertBtn: "Перевести в ученики",
    loadError: "Ошибка при загрузке лидов.",
    phoneFormatError: "Номер телефона должен быть в формате +998XXXXXXXXX.",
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
    statTotal: "Total leads",
    statNew: "New",
    statTrial: "Trial class",
    statConversion: "Conversion",
    countSuffix: (n) => `${n}`,
    emptyColumn: "Empty for now",
    deleteAria: "Delete",
    openStudentProfile: "Open student profile",
    aiMessageBtn: "Write AI message",
    convertBtn: "Convert to student",
    loadError: "Failed to load leads.",
    phoneFormatError: "Phone number must match +998XXXXXXXXX format.",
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

  // AI message modal
  const [aiLead, setAiLead] = useState<Lead | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998");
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
    setPhone("+998");
    setSource("instagram");
    setCourseId("");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setNote("");
    setCreateOpen(true);
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\+998\d{9}$/.test(phone)) {
      toast.error(c.phoneFormatError);
      return;
    }
    setSubmitting(true);
    try {
      await leadsApi.createLead({
        full_name: fullName.trim(),
        phone_number: phone,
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          {canEdit && (
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              {c.addLeadBtn}
            </Button>
          )}
        </div>
      </div>

      {/* Pipeline Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {c.statTotal}
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {c.countSuffix(totalCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            {c.statNew}
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {c.countSuffix(newCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {c.statTrial}
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {c.countSuffix(trialCount)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            {c.statConversion}
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600">
            {conversionRate}%
          </p>
        </div>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="h-72 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = leads.filter((l) => l.status === col.status);
            return (
              <div
                key={col.status}
                className="flex min-h-[320px] flex-col overflow-hidden rounded-2xl border border-slate-200/75 bg-slate-100/70"
              >
                {/* Thin Top Accent Bar */}
                <div className={`h-[3px] bg-gradient-to-r ${col.topBar}`} />

                {/* Column Header */}
                <div className="flex items-center justify-between px-3.5 pb-2.5 pt-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="text-[13px] font-bold text-slate-800">
                      {c.statuses[col.status]}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 shadow-xs ring-1 ring-slate-200/70">
                    {items.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 space-y-2.5 px-2.5 pb-3">
                  {items.length === 0 ? (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-200/90 text-xs font-medium text-slate-400">
                      {c.emptyColumn}
                    </div>
                  ) : (
                    items.map((lead) => (
                      <div
                        key={lead.id}
                        className="group rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${col.avatar}`}
                            >
                              {getInitials(lead.full_name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-bold leading-snug text-slate-900">
                                {lead.full_name}
                              </p>
                              <a
                                href={`tel:${lead.phone_number}`}
                                className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 transition-colors hover:text-blue-600"
                              >
                                <Phone className="h-3 w-3 shrink-0" />
                                {lead.phone_number}
                              </a>
                            </div>
                          </div>

                          {canEdit && !lead.converted_student_id && (
                            <button
                              type="button"
                              onClick={() => handleDelete(lead.id)}
                              aria-label={c.deleteAria}
                              className="rounded-lg p-1 text-slate-400 opacity-70 transition-all hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <Badge variant="default">
                            {getSourceLabel(lead.source)}
                          </Badge>
                          {lead.course_title && (
                            <Badge variant="info">{lead.course_title}</Badge>
                          )}
                          {!activeBranchId && lead.branch_name && (
                            <Badge variant="default">{lead.branch_name}</Badge>
                          )}
                        </div>

                        {lead.note && (
                          <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-slate-600">
                            {lead.note}
                          </p>
                        )}

                        {canEdit && (
                          <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                            {lead.converted_student_id ? (
                              <Link
                                to={`/students/${lead.converted_student_id}`}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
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
                                  className="h-8 w-full rounded-lg border border-slate-200/90 bg-slate-50 px-2 text-xs font-semibold text-slate-700 outline-none transition-colors focus:border-blue-500"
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
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="w-full"
                                  onClick={() => setAiLead(lead)}
                                >
                                  <Sparkles className="text-theme h-3.5 w-3.5" />
                                  {c.aiMessageBtn}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="w-full"
                                  onClick={() => {
                                    setConvertingLead(lead);
                                    setConvertGroupId("");
                                    setConvertDiscount("0");
                                    setConvertStartDate(
                                      new Date().toISOString().slice(0, 10),
                                    );
                                  }}
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  {c.convertBtn}
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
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
            label={c.phoneLabel}
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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
                  {g.title} ({g.course_title})
                </option>
              ))}
            </select>
          </div>
          {convertGroupId && (
            <>
              <Input
                id="convert-discount"
                label={c.discountLabel}
                type="number"
                min="0"
                step="1000"
                value={convertDiscount}
                onChange={(e) => setConvertDiscount(e.target.value)}
              />
              <Input
                id="convert-date"
                label={c.startDateLabel}
                type="date"
                value={convertStartDate}
                onChange={(e) => setConvertStartDate(e.target.value)}
                required
              />
            </>
          )}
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

      {/* AI Lead Message Modal */}
      <AiMessageModal
        open={Boolean(aiLead)}
        onClose={() => setAiLead(null)}
        messageType="lead"
        recipientName={aiLead?.full_name ?? ""}
        contextText={
          aiLead
            ? c.aiContext(
                aiLead,
                c.statuses[aiLead.status],
                getSourceLabel(aiLead.source),
              )
            : ""
        }
      />
    </div>
  );
}
