import { AxiosError } from "axios";
import {
  Building2,
  Download,
  FileSpreadsheet,
  Pencil,
  Phone,
  Plus,
  Search,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";

import { academicsApi, type StudentImportResult } from "@/api/academics.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type {
  Enrollment,
  EnrollmentStatus,
  Group,
  Student,
} from "@/types/academics";

const STATUS_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
};

const STATUS_DOT: Record<EnrollmentStatus, string> = {
  active: "bg-emerald-500",
  frozen: "bg-amber-500",
  left: "bg-slate-400",
};

interface StudentsCopy {
  title: string;
  countBadge: (n: number) => string;
  allBranches: string;
  subtitleSuffix: string;
  searchPlaceholder: string;
  addStudentBtn: string;
  exportBtn: string;
  importBtn: string;
  exportError: string;
  templateError: string;
  importModalTitle: string;
  importModalDesc: string;
  downloadTemplateBtn: string;
  chooseFileLabel: string;
  noFileSelected: string;
  importSubmitBtn: string;
  importFileRequired: string;
  importDone: (created: number, skipped: number) => string;
  importError: string;
  importCreatedLabel: string;
  importSkippedLabel: string;
  importErrorsTitle: string;
  importRowLabel: (row: number) => string;
  statTotal: string;
  statActiveEnrollments: string;
  statWithoutGroup: string;
  emptyStudents: string;
  loadError: string;
  phoneFormatError: string;
  studentUpdated: string;
  studentCreated: string;
  studentSaveError: string;
  enrolledSuccess: (name: string) => string;
  enrollError: string;
  statusUpdated: string;
  statusError: string;
  colFullName: string;
  colPhone: string;
  colBranch: string;
  colGroups: string;
  colActions: string;
  noGroupBranch: string;
  noGroup: string;
  enrollBtn: string;
  editStudentAria: string;
  editModalTitle: string;
  createModalTitle: string;
  studentModalDesc: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  branchLabel: string;
  selectBranch: string;
  enrollModalTitle: string;
  enrollModalDesc: (name: string) => string;
  groupLabel: string;
  selectGroup: string;
  discountLabel: string;
  discountNoteLabel: string;
  discountNotePlaceholder: string;
  startDateLabel: string;
  enrollSubmitBtn: string;
  statuses: Record<EnrollmentStatus, string>;
}

const COPY: Record<Lang, StudentsCopy> = {
  uz: {
    title: "O'quvchilar",
    countBadge: (n) => `${n} ta`,
    allBranches: "Barcha filiallar",
    subtitleSuffix: "o'quvchilarni boshqarish va tezkor guruhga yozish",
    searchPlaceholder: "Ism yoki telefon...",
    addStudentBtn: "O'quvchi qo'shish",
    exportBtn: "Export",
    importBtn: "Import",
    exportError: "Excel faylni yuklab olishda xatolik.",
    templateError: "Namuna faylni yuklab olishda xatolik.",
    importModalTitle: "O'quvchilarni Excel'dan import qilish",
    importModalDesc:
      "Namuna fayl (.xlsx) ustunlari: full_name, phone_number, branch (ixtiyoriy)",
    downloadTemplateBtn: "Namuna (.xlsx) yuklab olish",
    chooseFileLabel: "Excel faylni tanlang (.xlsx)",
    noFileSelected: "Fayl tanlanmagan",
    importSubmitBtn: "Import qilish",
    importFileRequired: "Avval .xlsx faylni tanlang.",
    importDone: (created, skipped) =>
      `${created} ta qo'shildi, ${skipped} ta dublikat o'tkazib yuborildi.`,
    importError: "Import qilishda xatolik yuz berdi.",
    importCreatedLabel: "Qo'shildi",
    importSkippedLabel: "Dublikat",
    importErrorsTitle: "Xatoliklar",
    importRowLabel: (row) => `${row}-qator`,
    statTotal: "Jami o'quvchi",
    statActiveEnrollments: "Faol yozilish",
    statWithoutGroup: "Guruhsiz",
    emptyStudents: "O'quvchilar topilmadi",
    loadError: "O'quvchilar ma'lumotini yuklashda xatolik yuz berdi.",
    phoneFormatError:
      "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak.",
    studentUpdated: "O'quvchi ma'lumotlari yangilandi!",
    studentCreated: "Yangi o'quvchi qo'shildi!",
    studentSaveError: "O'quvchini saqlashda xatolik yuz berdi.",
    enrolledSuccess: (name) => `${name} guruhga yozildi!`,
    enrollError: "Guruhga yozishda xatolik yuz berdi.",
    statusUpdated: "Holat yangilandi!",
    statusError: "Holatni o'zgartirishda xatolik.",
    colFullName: "F.I.O",
    colPhone: "Telefon",
    colBranch: "Filial",
    colGroups: "Guruhlari",
    colActions: "Amallar",
    noGroupBranch: "Bu filialda guruhsiz",
    noGroup: "Guruhsiz",
    enrollBtn: "Guruhga yozish",
    editStudentAria: "O'quvchini tahrirlash",
    editModalTitle: "O'quvchini tahrirlash",
    createModalTitle: "Yangi o'quvchi qo'shish",
    studentModalDesc: "O'quvchining asosiy ma'lumotlarini kiriting",
    nameLabel: "F.I.O",
    namePlaceholder: "Masalan: Ali Valiyev",
    phoneLabel: "Telefon raqami",
    branchLabel: "Filial",
    selectBranch: "Filialni tanlang",
    enrollModalTitle: "Guruhga yozish",
    enrollModalDesc: (name) => `O'quvchi: ${name}`,
    groupLabel: "Guruh",
    selectGroup: "Guruhni tanlang",
    discountLabel: "Chegirma (so'm)",
    discountNoteLabel: "Chegirma izohi (ixtiyoriy)",
    discountNotePlaceholder: "Masalan: A'lochi chegirmasi",
    startDateLabel: "Boshlanish sanasi",
    enrollSubmitBtn: "Yozish",
    statuses: {
      active: "Faol",
      frozen: "Muzlatilgan",
      left: "Ketgan",
    },
  },
  ru: {
    title: "Ученики",
    countBadge: (n) => `${n}`,
    allBranches: "Все филиалы",
    subtitleSuffix: "управление учениками и быстрая запись в группы",
    searchPlaceholder: "Имя или телефон...",
    addStudentBtn: "Добавить ученика",
    exportBtn: "Экспорт",
    importBtn: "Импорт",
    exportError: "Ошибка при скачивании Excel-файла.",
    templateError: "Ошибка при скачивании шаблона.",
    importModalTitle: "Импорт учеников из Excel",
    importModalDesc:
      "Колонки шаблона (.xlsx): full_name, phone_number, branch (необязательно)",
    downloadTemplateBtn: "Скачать шаблон (.xlsx)",
    chooseFileLabel: "Выберите Excel-файл (.xlsx)",
    noFileSelected: "Файл не выбран",
    importSubmitBtn: "Импортировать",
    importFileRequired: "Сначала выберите .xlsx файл.",
    importDone: (created, skipped) =>
      `Добавлено: ${created}, пропущено дубликатов: ${skipped}.`,
    importError: "Ошибка при импорте.",
    importCreatedLabel: "Добавлено",
    importSkippedLabel: "Дубликаты",
    importErrorsTitle: "Ошибки",
    importRowLabel: (row) => `Строка ${row}`,
    statTotal: "Всего учеников",
    statActiveEnrollments: "Активные записи",
    statWithoutGroup: "Без группы",
    emptyStudents: "Ученики не найдены",
    loadError: "Ошибка при загрузке списка учеников.",
    phoneFormatError: "Номер телефона должен быть в формате +998 90 123 45 67.",
    studentUpdated: "Данные ученика обновлены!",
    studentCreated: "Новый ученик добавлен!",
    studentSaveError: "Ошибка при сохранении ученика.",
    enrolledSuccess: (name) => `${name} записан(а) в группу!`,
    enrollError: "Ошибка при записи в группу.",
    statusUpdated: "Статус обновлён!",
    statusError: "Ошибка при изменении статуса.",
    colFullName: "Ф.И.О",
    colPhone: "Телефон",
    colBranch: "Филиал",
    colGroups: "Группы",
    colActions: "Действия",
    noGroupBranch: "В этом филиале без группы",
    noGroup: "Без группы",
    enrollBtn: "Записать в группу",
    editStudentAria: "Редактировать ученика",
    editModalTitle: "Редактировать ученика",
    createModalTitle: "Добавить нового ученика",
    studentModalDesc: "Введите основные данные ученика",
    nameLabel: "Ф.И.О",
    namePlaceholder: "Например: Али Валиев",
    phoneLabel: "Номер телефона",
    branchLabel: "Филиал",
    selectBranch: "Выберите филиал",
    enrollModalTitle: "Записать в группу",
    enrollModalDesc: (name) => `Ученик: ${name}`,
    groupLabel: "Группа",
    selectGroup: "Выберите группу",
    discountLabel: "Скидка (сум)",
    discountNoteLabel: "Примечание к скидке (необязательно)",
    discountNotePlaceholder: "Например: Скидка отличнику",
    startDateLabel: "Дата начала",
    enrollSubmitBtn: "Записать",
    statuses: {
      active: "Активный",
      frozen: "Заморожен",
      left: "Выбыл",
    },
  },
  en: {
    title: "Students",
    countBadge: (n) => `${n}`,
    allBranches: "All branches",
    subtitleSuffix: "manage students and quick group enrollment",
    searchPlaceholder: "Name or phone...",
    addStudentBtn: "Add student",
    exportBtn: "Export",
    importBtn: "Import",
    exportError: "Failed to download Excel file.",
    templateError: "Failed to download template.",
    importModalTitle: "Import students from Excel",
    importModalDesc:
      "Template (.xlsx) columns: full_name, phone_number, branch (optional)",
    downloadTemplateBtn: "Download template (.xlsx)",
    chooseFileLabel: "Choose Excel file (.xlsx)",
    noFileSelected: "No file selected",
    importSubmitBtn: "Import",
    importFileRequired: "Please choose an .xlsx file first.",
    importDone: (created, skipped) =>
      `Added ${created}, skipped ${skipped} duplicates.`,
    importError: "Failed to import students.",
    importCreatedLabel: "Created",
    importSkippedLabel: "Duplicates",
    importErrorsTitle: "Errors",
    importRowLabel: (row) => `Row ${row}`,
    statTotal: "Total students",
    statActiveEnrollments: "Active enrollments",
    statWithoutGroup: "Unassigned",
    emptyStudents: "No students found",
    loadError: "Failed to load students.",
    phoneFormatError: "Phone number must match +998 90 123 45 67 format.",
    studentUpdated: "Student details updated!",
    studentCreated: "New student added!",
    studentSaveError: "Failed to save student.",
    enrolledSuccess: (name) => `${name} enrolled in the group!`,
    enrollError: "Failed to enroll student.",
    statusUpdated: "Status updated!",
    statusError: "Failed to update status.",
    colFullName: "Full name",
    colPhone: "Phone",
    colBranch: "Branch",
    colGroups: "Groups",
    colActions: "Actions",
    noGroupBranch: "No group in this branch",
    noGroup: "No group",
    enrollBtn: "Enroll",
    editStudentAria: "Edit student",
    editModalTitle: "Edit student",
    createModalTitle: "Add new student",
    studentModalDesc: "Enter the student's basic information",
    nameLabel: "Full name",
    namePlaceholder: "e.g. Ali Valiyev",
    phoneLabel: "Phone number",
    branchLabel: "Branch",
    selectBranch: "Select branch",
    enrollModalTitle: "Enroll in group",
    enrollModalDesc: (name) => `Student: ${name}`,
    groupLabel: "Group",
    selectGroup: "Select group",
    discountLabel: "Discount (UZS)",
    discountNoteLabel: "Discount note (optional)",
    discountNotePlaceholder: "e.g. Merit discount",
    startDateLabel: "Start date",
    enrollSubmitBtn: "Enroll",
    statuses: {
      active: "Active",
      frozen: "Frozen",
      left: "Left",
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

export function StudentsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [students, setStudents] = useState<Student[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  // Student modal state
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [branchId, setBranchId] = useState("");
  const [submittingStudent, setSubmittingStudent] = useState(false);

  // Excel import/export state
  const [exporting, setExporting] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importBranchId, setImportBranchId] = useState("");
  const [importing, setImporting] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [importResult, setImportResult] = useState<StudentImportResult | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Enroll modal state
  const [enrollStudent, setEnrollStudent] = useState<Student | null>(null);
  const [groupId, setGroupId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [discountNote, setDiscountNote] = useState("");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [submittingEnroll, setSubmittingEnroll] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [activeBranchId, search]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [studentsRes, enrollmentsRes, groupsRes] = await Promise.all([
        academicsApi.getStudents(search, page, branchParam),
        academicsApi.getEnrollments({ branch_id: branchParam }),
        academicsApi.getGroups(1, branchParam),
      ]);
      setStudents(studentsRes.results);
      setTotalCount(studentsRes.count);
      setHasNext(Boolean(studentsRes.next));
      setHasPrev(Boolean(studentsRes.previous));
      setEnrollments(enrollmentsRes.results);
      setGroups(groupsRes.results);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [search, page, activeBranchId, c.loadError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await academicsApi.exportStudents(search, activeBranchId);
    } catch {
      toast.error(c.exportError);
    } finally {
      setExporting(false);
    }
  };

  const openImportModal = () => {
    setImportFile(null);
    setImportResult(null);
    setImportBranchId(activeBranchId || branches[0]?.id || "");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setImportModalOpen(true);
  };

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await academicsApi.downloadStudentsTemplate();
    } catch {
      toast.error(c.templateError);
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleImportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!importFile) {
      toast.error(c.importFileRequired);
      return;
    }
    setImporting(true);
    try {
      const result = await academicsApi.importStudents(
        importFile,
        isDirector && importBranchId ? importBranchId : activeBranchId,
      );
      setImportResult(result);
      toast.success(
        c.importDone(result.created_count, result.skipped_duplicates),
      );
      if (result.created_count > 0) {
        setPage(1);
        await loadAll();
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string } | string[]>;
      const data = axiosErr.response?.data;
      if (Array.isArray(data) && data.length > 0) {
        toast.error(String(data[0]));
      } else if (
        data &&
        typeof data === "object" &&
        "detail" in data &&
        data.detail
      ) {
        toast.error(data.detail);
      } else {
        toast.error(c.importError);
      }
    } finally {
      setImporting(false);
    }
  };

  const openCreateStudent = () => {
    setEditingStudent(null);
    setFullName("");
    setPhone("+998 ");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setStudentModalOpen(true);
  };

  const openEditStudent = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.full_name);
    setPhone(formatUzPhone(student.phone_number));
    setBranchId(student.branch_id || activeBranchId || "");
    setStudentModalOpen(true);
  };

  const handleSaveStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidUzPhone(phone)) {
      toast.error(c.phoneFormatError);
      return;
    }
    setSubmittingStudent(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        phone_number: normalizeUzPhone(phone),
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      };
      if (editingStudent) {
        await academicsApi.updateStudent(editingStudent.id, payload);
        toast.success(c.studentUpdated);
      } else {
        await academicsApi.createStudent(payload);
        toast.success(c.studentCreated);
      }
      setStudentModalOpen(false);
      await loadAll();
    } catch {
      toast.error(c.studentSaveError);
    } finally {
      setSubmittingStudent(false);
    }
  };

  const openEnrollModal = (student: Student) => {
    setEnrollStudent(student);
    setGroupId(groups[0]?.id ?? "");
    setDiscount("0");
    setDiscountNote("");
    setStartDate(new Date().toISOString().slice(0, 10));
  };

  const handleEnrollSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!enrollStudent || !groupId) return;
    setSubmittingEnroll(true);
    try {
      await academicsApi.createEnrollment({
        student_id: enrollStudent.id,
        group_id: groupId,
        discount: discount || "0",
        discount_note: discountNote.trim(),
        start_date: startDate,
      });
      toast.success(c.enrolledSuccess(enrollStudent.full_name));
      setEnrollStudent(null);
      await loadAll();
    } catch (err) {
      const axiosErr = err as AxiosError<
        Record<string, string[] | string> | string[]
      >;
      const data = axiosErr.response?.data;
      if (Array.isArray(data) && data.length > 0) {
        toast.error(String(data[0]));
      } else if (data && typeof data === "object") {
        const firstVal = Object.values(data)[0];
        toast.error(
          Array.isArray(firstVal) ? String(firstVal[0]) : String(firstVal),
        );
      } else {
        toast.error(c.enrollError);
      }
    } finally {
      setSubmittingEnroll(false);
    }
  };

  const handleStatusChange = async (
    enrollmentId: string,
    status: EnrollmentStatus,
  ) => {
    try {
      await academicsApi.updateEnrollment(enrollmentId, { status });
      toast.success(c.statusUpdated);
      await loadAll();
    } catch {
      toast.error(c.statusError);
    }
  };

  const activeEnrollmentsCount = enrollments.filter(
    (e) => e.status === "active",
  ).length;
  const studentsWithoutGroup = students.filter(
    (s) => !enrollments.some((e) => e.student_id === s.id),
  ).length;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {c.title}
            </h2>
            {!loading && (
              <Badge variant="info">{c.countBadge(totalCount)}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-full border border-white/80 bg-white/75 pl-10 pr-4 text-sm text-slate-900 shadow-xs backdrop-blur-md outline-none transition-all placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/65 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>
          {canEdit && (
            <>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                <Button
                  variant="secondary"
                  onClick={() => void handleExport()}
                  isLoading={exporting}
                  className="justify-center rounded-full"
                >
                  <Download className="h-4 w-4" />
                  {c.exportBtn}
                </Button>
                <Button
                  variant="secondary"
                  onClick={openImportModal}
                  className="justify-center rounded-full"
                >
                  <Upload className="h-4 w-4" />
                  {c.importBtn}
                </Button>
              </div>
              <Button
                onClick={openCreateStudent}
                className="w-full shrink-0 justify-center rounded-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                {c.addStudentBtn}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Summary Bento Strip */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="glass-card flex min-w-0 flex-col justify-between rounded-[24px] px-4 py-4">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px] dark:text-slate-400">
            {c.statTotal}
          </p>
          <p className="font-num mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {c.countBadge(totalCount)}
          </p>
        </div>
        <div className="glass-card flex min-w-0 flex-col justify-between rounded-[24px] px-4 py-4">
          <p className="flex items-center gap-1.5 truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px] dark:text-slate-400">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            <span className="truncate">{c.statActiveEnrollments}</span>
          </p>
          <p className="font-num mt-1.5 text-xl font-extrabold tracking-tight text-emerald-600 sm:text-2xl dark:text-emerald-400">
            {c.countBadge(activeEnrollmentsCount)}
          </p>
        </div>
        <div className="glass-card flex min-w-0 flex-col justify-between rounded-[24px] px-4 py-4">
          <p className="flex items-center gap-1.5 truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px] dark:text-slate-400">
            <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
            <span className="truncate">{c.statWithoutGroup}</span>
          </p>
          <p className="font-num mt-1.5 text-xl font-extrabold tracking-tight text-amber-600 sm:text-2xl dark:text-amber-400">
            {c.countBadge(studentsWithoutGroup)}
          </p>
        </div>
      </div>

      <Card className="glass-card overflow-hidden rounded-[26px]">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]"
                />
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.07] dark:text-slate-500">
                <Users className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                {c.emptyStudents}
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] bg-white/40 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colFullName}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colPhone}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colBranch}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colGroups}
                  </th>
                  {canEdit && (
                    <th className="whitespace-nowrap px-6 py-3.5 text-right">
                      {c.colActions}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {students.map((student) => {
                  const studentEnrollments = enrollments.filter(
                    (e) => e.student_id === student.id,
                  );
                  return (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-white/60 dark:hover:bg-white/[0.03]"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <Link
                          to={`/students/${student.id}`}
                          className="group flex items-center gap-3"
                        >
                          <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                            {getInitials(student.full_name)}
                          </div>
                          <span className="font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                            {student.full_name}
                          </span>
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <a
                          href={`tel:${student.phone_number}`}
                          className="inline-flex items-center gap-1.5 tabular-nums text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                        >
                          <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          {formatUzPhone(student.phone_number)}
                        </a>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        {student.branch_name ? (
                          <Badge variant="default">
                            <Building2 className="h-3 w-3" />
                            {student.branch_name}
                          </Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {studentEnrollments.length === 0 ? (
                          <span className="whitespace-nowrap text-xs font-medium text-slate-400 dark:text-slate-500">
                            {activeBranch ? c.noGroupBranch : c.noGroup}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {studentEnrollments.map((enr) => (
                              <div
                                key={enr.id}
                                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/80 bg-white/70 py-1 pl-3 pr-1.5 text-xs shadow-xs dark:border-white/[0.1] dark:bg-white/[0.05]"
                              >
                                <span
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[enr.status]}`}
                                />
                                <Link
                                  to={`/groups/${enr.group_id}`}
                                  className="font-semibold text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
                                >
                                  {enr.group_title}
                                  {!activeBranchId && enr.branch_name
                                    ? ` (${enr.branch_name})`
                                    : ""}
                                </Link>
                                {canEdit ? (
                                  <Select
                                    value={enr.status}
                                    onChange={(val) =>
                                      handleStatusChange(
                                        enr.id,
                                        val as EnrollmentStatus,
                                      )
                                    }
                                    className="w-28"
                                    options={[
                                      {
                                        value: "active",
                                        label: c.statuses.active,
                                      },
                                      {
                                        value: "frozen",
                                        label: c.statuses.frozen,
                                      },
                                      { value: "left", label: c.statuses.left },
                                    ]}
                                  />
                                ) : (
                                  <Badge variant={STATUS_BADGE[enr.status]}>
                                    {c.statuses[enr.status]}
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      {canEdit && (
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              className="rounded-full"
                              onClick={() => openEnrollModal(student)}
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              {c.enrollBtn}
                            </Button>
                            <button
                              type="button"
                              onClick={() => openEditStudent(student)}
                              aria-label={c.editStudentAria}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/70 bg-white/75 text-slate-500 shadow-xs transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.12] dark:hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {!loading && (
          <Pagination
            page={page}
            totalCount={totalCount}
            hasNext={hasNext}
            hasPrev={hasPrev}
            onPageChange={setPage}
          />
        )}
      </Card>

      {/* Excel Import Modal */}
      <Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title={c.importModalTitle}
        description={c.importModalDesc}
      >
        <form onSubmit={handleImportSubmit} className="space-y-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => void handleDownloadTemplate()}
            isLoading={downloadingTemplate}
            className="w-full justify-center rounded-full"
          >
            <FileSpreadsheet className="h-4 w-4" />
            {c.downloadTemplateBtn}
          </Button>

          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="import-branch"
                className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300"
              >
                {c.branchLabel}
              </label>
              <Select
                value={importBranchId}
                onChange={setImportBranchId}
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
            <label
              htmlFor="students-excel-file"
              className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300"
            >
              {c.chooseFileLabel}
            </label>
            <input
              ref={fileInputRef}
              id="students-excel-file"
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => {
                setImportFile(e.target.files?.[0] ?? null);
                setImportResult(null);
              }}
              className="block w-full cursor-pointer rounded-2xl border border-slate-200/80 bg-white/70 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-slate-900 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800 dark:border-white/[0.1] dark:bg-slate-900/60 dark:text-slate-200 dark:file:bg-white dark:file:text-slate-950 dark:hover:file:bg-slate-100"
            />
            {!importFile && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {c.noFileSelected}
              </p>
            )}
          </div>

          {importResult && (
            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3.5 text-sm dark:border-white/[0.08] dark:bg-white/[0.04]">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/85 px-3.5 py-2.5 dark:bg-white/[0.05]">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {c.importCreatedLabel}
                  </p>
                  <p className="font-num text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    {importResult.created_count}
                  </p>
                </div>
                <div className="rounded-xl bg-white/85 px-3.5 py-2.5 dark:bg-white/[0.05]">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {c.importSkippedLabel}
                  </p>
                  <p className="font-num text-lg font-extrabold text-amber-600 dark:text-amber-400">
                    {importResult.skipped_duplicates}
                  </p>
                </div>
              </div>

              {importResult.errors.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    {c.importErrorsTitle} ({importResult.errors.length})
                  </p>
                  <ul className="max-h-36 space-y-1 overflow-y-auto pr-1 text-xs text-slate-600 dark:text-slate-300">
                    {importResult.errors.map((err, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl bg-white/85 px-3 py-1.5 dark:bg-white/[0.05]"
                      >
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          {c.importRowLabel(err.row)}:
                        </span>{" "}
                        {err.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setImportModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={importing}
              className="rounded-full"
            >
              <Upload className="h-4 w-4" />
              {c.importSubmitBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create / Edit Student Modal */}
      <Modal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        title={editingStudent ? c.editModalTitle : c.createModalTitle}
        description={c.studentModalDesc}
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <Input
            id="student-name"
            label={c.nameLabel}
            placeholder={c.namePlaceholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="student-phone"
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
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="student-branch"
                className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300"
              >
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
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setStudentModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={submittingStudent}
              className="rounded-full"
            >
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Enroll Modal */}
      <Modal
        open={enrollStudent !== null}
        onClose={() => setEnrollStudent(null)}
        title={c.enrollModalTitle}
        description={
          enrollStudent ? c.enrollModalDesc(enrollStudent.full_name) : ""
        }
      >
        <form onSubmit={handleEnrollSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.groupLabel}
            </label>
            <Select
              value={groupId}
              onChange={setGroupId}
              placeholder={c.selectGroup}
              className="w-full"
              options={[
                { value: "", label: c.selectGroup },
                ...groups.map((g) => ({
                  value: g.id,
                  label: `${g.title} (${g.course_title})${
                    !activeBranchId && g.branch_name
                      ? ` — ${g.branch_name}`
                      : ""
                  }`,
                })),
              ]}
            />
          </div>

          <Input
            id="enroll-discount"
            label={c.discountLabel}
            type="number"
            min="0"
            step="1000"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="tabular-nums"
          />

          <Input
            id="enroll-note"
            label={c.discountNoteLabel}
            placeholder={c.discountNotePlaceholder}
            value={discountNote}
            onChange={(e) => setDiscountNote(e.target.value)}
          />

          <Input
            id="enroll-date"
            label={c.startDateLabel}
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setEnrollStudent(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={submittingEnroll}
              className="rounded-full"
            >
              {c.enrollSubmitBtn}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
