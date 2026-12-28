import { AxiosError } from "axios";
import {
  Building2,
  Check,
  Copy,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";

import { usersApi } from "@/api/users.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { StaffCreatePayload } from "@/types/academics";
import type { UserProfile, UserRole } from "@/types/auth";

type RoleFilter = "all" | "teacher" | "management" | "accountant";

const ROLE_BADGE_VARIANT: Record<
  UserRole,
  "default" | "info" | "success" | "warning"
> = {
  director: "warning",
  admin: "info",
  teacher: "success",
  accountant: "default",
  student: "default",
};

const ROLE_AVATAR_CLASS: Record<UserRole, string> = {
  director:
    "bg-amber-500/12 text-amber-700 ring-amber-500/20 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-400/25",
  admin:
    "bg-blue-500/12 text-blue-700 ring-blue-500/20 dark:bg-blue-500/20 dark:text-blue-300 dark:ring-blue-400/25",
  teacher:
    "bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/25",
  accountant:
    "bg-violet-500/12 text-violet-700 ring-violet-500/20 dark:bg-violet-500/20 dark:text-violet-300 dark:ring-violet-400/25",
  student:
    "bg-slate-500/12 text-slate-700 ring-slate-500/20 dark:bg-white/[0.1] dark:text-slate-300 dark:ring-white/15",
};

interface StaffCopy {
  title: string;
  countBadge: (n: number) => string;
  allBranches: string;
  subtitleSuffix: string;
  searchPlaceholder: string;
  addStaffBtn: string;
  tabAll: string;
  statTotal: string;
  statTeachers: string;
  statManagement: string;
  statAccountants: string;
  emptySearch: string;
  emptyStaff: string;
  closeAria: string;
  actionCall: string;
  actionCopy: string;
  actionCopied: string;
  phoneCopiedToast: string;
  summaryTitle: string;
  accessNotes: Record<UserRole, string>;
  loadError: string;
  phoneFormatError: string;
  staffCreated: string;
  staffCreateError: string;
  colFullName: string;
  colPhone: string;
  colBranch: string;
  colRole: string;
  modalTitle: string;
  modalDesc: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  passwordLabel: string;
  roleLabel: string;
  branchLabel: string;
  roles: Record<UserRole, string>;
}

const COPY: Record<Lang, StaffCopy> = {
  uz: {
    title: "Xodimlar",
    countBadge: (n) => `${n} ta`,
    allBranches: "Barcha filiallar",
    subtitleSuffix: "markaz xodimlari ro'yxati va yangi xodim qo'shish",
    searchPlaceholder: "Ism, telefon yoki rol...",
    addStaffBtn: "Xodim qo'shish",
    tabAll: "Barchasi",
    statTotal: "Jami xodimlar",
    statTeachers: "O'qituvchilar",
    statManagement: "Rahbariyat",
    statAccountants: "Buxgalterlar",
    emptySearch: "Qidiruv bo'yicha xodim topilmadi",
    emptyStaff: "Hozircha xodimlar yo'q",
    closeAria: "Panelni yopish",
    actionCall: "Qo'ng'iroq",
    actionCopy: "Raqam",
    actionCopied: "Nusxa olindi",
    phoneCopiedToast: "Telefon raqam nusxalandi",
    summaryTitle: "Huquqlar darajasi",
    accessNotes: {
      director:
        "Barcha filiallar, moliya, sozlamalar va xodimlar ustidan to'liq nazorat.",
      admin:
        "Lidlar, o'quvchilar, guruhlar, davomat va kunlik to'lovlarni boshqarish.",
      teacher:
        "O'z guruhlari, dars jadvali, davomat va o'quvchilarga ball berish.",
      accountant:
        "To'lovlar, xarajatlar, qarzdorlik va maoshlar bo'yicha to'liq kirish.",
      student: "Faqat shaxsiy o'quvchi kabineti.",
    },
    loadError: "Xodimlar ro'yxatini yuklashda xatolik yuz berdi.",
    phoneFormatError:
      "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak.",
    staffCreated: "Yangi xodim qo'shildi!",
    staffCreateError: "Xodim qo'shishda xatolik yuz berdi.",
    colFullName: "Xodim",
    colPhone: "Telefon",
    colBranch: "Filial",
    colRole: "Lavozim",
    modalTitle: "Yangi xodim qo'shish",
    modalDesc: "Yangi xodim avtomatik sizning markazingizga biriktiriladi",
    nameLabel: "F.I.O",
    namePlaceholder: "Masalan: Sardor Karimov",
    phoneLabel: "Telefon raqami",
    passwordLabel: "Parol (kamida 8 belgi)",
    roleLabel: "Lavozim",
    branchLabel: "Filial (bo'sh qoldirilsa barcha filiallarga kiradi)",
    roles: {
      director: "Direktor",
      admin: "Administrator",
      teacher: "O'qituvchi",
      accountant: "Buxgalter",
      student: "O'quvchi",
    },
  },
  ru: {
    title: "Сотрудники",
    countBadge: (n) => `${n}`,
    allBranches: "Все филиалы",
    subtitleSuffix: "список сотрудников центра и добавление новых",
    searchPlaceholder: "Имя, телефон или роль...",
    addStaffBtn: "Добавить сотрудника",
    tabAll: "Все",
    statTotal: "Всего сотрудников",
    statTeachers: "Преподаватели",
    statManagement: "Руководство",
    statAccountants: "Бухгалтеры",
    emptySearch: "По вашему запросу сотрудники не найдены",
    emptyStaff: "Пока нет сотрудников",
    closeAria: "Закрыть панель",
    actionCall: "Позвонить",
    actionCopy: "Номер",
    actionCopied: "Скопировано",
    phoneCopiedToast: "Номер телефона скопирован",
    summaryTitle: "Уровень доступа",
    accessNotes: {
      director:
        "Полный доступ ко всем филиалам, финансам, настройкам и сотрудникам.",
      admin:
        "Управление лидами, учениками, группами, посещаемостью и оплатами.",
      teacher:
        "Свои группы, расписание, посещаемость и начисление баллов ученикам.",
      accountant: "Доступ к оплатам, расходам, долгам и зарплатам.",
      student: "Только личный кабинет ученика.",
    },
    loadError: "Ошибка при загрузке списка сотрудников.",
    phoneFormatError: "Номер телефона должен быть в формате +998 90 123 45 67.",
    staffCreated: "Новый сотрудник добавлен!",
    staffCreateError: "Ошибка при добавлении сотрудника.",
    colFullName: "Сотрудник",
    colPhone: "Телефон",
    colBranch: "Филиал",
    colRole: "Должность",
    modalTitle: "Добавить сотрудника",
    modalDesc: "Новый сотрудник автоматически прикрепляется к вашему центру",
    nameLabel: "Ф.И.О",
    namePlaceholder: "Например: Сардор Каримов",
    phoneLabel: "Номер телефона",
    passwordLabel: "Пароль (минимум 8 символов)",
    roleLabel: "Должность",
    branchLabel: "Филиал (если пусто — доступ ко всем филиалам)",
    roles: {
      director: "Директор",
      admin: "Администратор",
      teacher: "Преподаватель",
      accountant: "Бухгалтер",
      student: "Ученик",
    },
  },
  en: {
    title: "Staff",
    countBadge: (n) => `${n}`,
    allBranches: "All branches",
    subtitleSuffix: "center staff directory and adding new members",
    searchPlaceholder: "Name, phone, or role...",
    addStaffBtn: "Add staff",
    tabAll: "All",
    statTotal: "Total staff",
    statTeachers: "Teachers",
    statManagement: "Management",
    statAccountants: "Accountants",
    emptySearch: "No staff members match your search",
    emptyStaff: "No staff members yet",
    closeAria: "Close panel",
    actionCall: "Call",
    actionCopy: "Copy",
    actionCopied: "Copied",
    phoneCopiedToast: "Phone number copied",
    summaryTitle: "Access level",
    accessNotes: {
      director:
        "Full access across all branches, finance, settings, and staff.",
      admin: "Manage leads, students, groups, attendance, and daily payments.",
      teacher: "Own groups, schedules, attendance, and student point awards.",
      accountant: "Full access to payments, expenses, debt, and salaries.",
      student: "Student portal only.",
    },
    loadError: "Failed to load staff list.",
    phoneFormatError: "Phone number must match +998 90 123 45 67 format.",
    staffCreated: "New staff member added!",
    staffCreateError: "Failed to add staff member.",
    colFullName: "Member",
    colPhone: "Phone",
    colBranch: "Branch",
    colRole: "Role",
    modalTitle: "Add staff member",
    modalDesc: "The new member will be automatically assigned to your center",
    nameLabel: "Full name",
    namePlaceholder: "e.g. Sardor Karimov",
    phoneLabel: "Phone number",
    passwordLabel: "Password (at least 8 characters)",
    roleLabel: "Role",
    branchLabel: "Branch (leave empty for access to all branches)",
    roles: {
      director: "Director",
      admin: "Administrator",
      teacher: "Teacher",
      accountant: "Accountant",
      student: "Student",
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

export function StaffPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const isDirector = user?.role === "director";

  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffCreatePayload["role"]>("TEACHER");
  const [branchId, setBranchId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const data = await usersApi.getStaff(1, activeBranchId);
      setStaff(data.results);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, c.loadError]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const openCreateModal = () => {
    setFullName("");
    setPhone("+998 ");
    setPassword("");
    setRole("TEACHER");
    setBranchId(activeBranchId ?? user?.branch_id ?? "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidUzPhone(phone)) {
      toast.error(c.phoneFormatError);
      return;
    }
    setSubmitting(true);
    try {
      await usersApi.createStaff({
        full_name: fullName.trim(),
        phone_number: normalizeUzPhone(phone),
        password,
        role,
        branch_id: isDirector ? branchId || null : (user?.branch_id ?? null),
      });
      toast.success(c.staffCreated);
      setModalOpen(false);
      await loadStaff();
    } catch (err) {
      const axiosErr = err as AxiosError<Record<string, string[] | string>>;
      const detail = axiosErr.response?.data;
      if (detail && typeof detail === "object") {
        const firstVal = Object.values(detail)[0];
        toast.error(Array.isArray(firstVal) ? firstVal[0] : String(firstVal));
      } else {
        toast.error(c.staffCreateError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPhone = async (member: UserProfile) => {
    try {
      await navigator.clipboard.writeText(formatUzPhone(member.phone_number));
      setCopiedId(member.id);
      toast.success(c.phoneCopiedToast);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const roleOptions: Array<{
    value: StaffCreatePayload["role"];
    label: string;
  }> = isDirector
    ? [
        { value: "TEACHER", label: c.roles.teacher },
        { value: "ADMIN", label: c.roles.admin },
        { value: "ACCOUNTANT", label: c.roles.accountant },
      ]
    : [
        { value: "TEACHER", label: c.roles.teacher },
        { value: "ACCOUNTANT", label: c.roles.accountant },
      ];

  const teacherCount = useMemo(
    () => staff.filter((s) => s.role === "teacher").length,
    [staff],
  );
  const adminCount = useMemo(
    () =>
      staff.filter((s) => s.role === "admin" || s.role === "director").length,
    [staff],
  );
  const accountantCount = useMemo(
    () => staff.filter((s) => s.role === "accountant").length,
    [staff],
  );

  const teacherPct =
    staff.length > 0 ? Math.round((teacherCount / staff.length) * 100) : 0;
  const adminPct =
    staff.length > 0 ? Math.round((adminCount / staff.length) * 100) : 0;
  const accountantPct =
    staff.length > 0 ? Math.round((accountantCount / staff.length) * 100) : 0;

  const filteredStaff = useMemo(() => {
    const normalizedQuery = search.trim().toLowerCase();
    return staff.filter((item) => {
      if (roleFilter === "teacher" && item.role !== "teacher") return false;
      if (
        roleFilter === "management" &&
        item.role !== "admin" &&
        item.role !== "director"
      ) {
        return false;
      }
      if (roleFilter === "accountant" && item.role !== "accountant") {
        return false;
      }

      if (!normalizedQuery) return true;
      return (
        item.full_name.toLowerCase().includes(normalizedQuery) ||
        item.phone_number.toLowerCase().includes(normalizedQuery) ||
        formatUzPhone(item.phone_number)
          .toLowerCase()
          .includes(normalizedQuery) ||
        c.roles[item.role].toLowerCase().includes(normalizedQuery) ||
        (item.branch_name ?? "").toLowerCase().includes(normalizedQuery)
      );
    });
  }, [staff, roleFilter, search, c.roles]);

  // Clear selection if the selected member is no longer in the filtered list
  useEffect(() => {
    if (selectedId && !filteredStaff.some((s) => s.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filteredStaff, selectedId]);

  const selectedMember = useMemo(
    () =>
      selectedId
        ? (filteredStaff.find((s) => s.id === selectedId) ?? null)
        : null,
    [filteredStaff, selectedId],
  );

  const filterTabs: Array<{ key: RoleFilter; label: string; count: number }> = [
    { key: "all", label: c.tabAll, count: staff.length },
    { key: "teacher", label: c.statTeachers, count: teacherCount },
    { key: "management", label: c.statManagement, count: adminCount },
    { key: "accountant", label: c.statAccountants, count: accountantCount },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              {c.title}
            </h2>
            {!loading && (
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {c.countBadge(staff.length)} ·{" "}
                {activeBranch ? activeBranch.name : c.allBranches}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-full border border-white/80 bg-white/75 pl-10 pr-4 text-sm text-slate-900 shadow-xs backdrop-blur-md outline-none transition-all placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/65 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>
          <Button
            onClick={openCreateModal}
            className="w-full shrink-0 rounded-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            {c.addStaffBtn}
          </Button>
        </div>
      </div>

      {/* Role Filter Pill Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.05]">
          {filterTabs.map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {tab.label}
                <span
                  className={`font-num text-[10.5px] ${
                    active
                      ? "text-slate-500 dark:text-slate-600"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Compact KPI Bento Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 truncate text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{c.statTotal}</span>
            </span>
          </div>
          <p className="font-num mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {staff.length}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-slate-900 dark:bg-white"
              style={{ width: staff.length > 0 ? "100%" : "0%" }}
            />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              {c.statTeachers}
            </span>
            <span className="delta-pill-up px-2 py-0.5 text-[10.5px] font-bold">
              {teacherPct}%
            </span>
          </div>
          <p className="font-num mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {teacherCount}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${teacherPct}%` }}
            />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              {c.statManagement}
            </span>
            <span className="rounded-full bg-blue-500/12 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              {adminPct}%
            </span>
          </div>
          <p className="font-num mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {adminCount}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{ width: `${adminPct}%` }}
            />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              {c.statAccountants}
            </span>
            <span className="rounded-full bg-violet-500/12 px-2 py-0.5 text-[10.5px] font-bold text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
              {accountantPct}%
            </span>
          </div>
          <p className="font-num mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {accountantCount}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-violet-500 transition-all duration-500"
              style={{ width: `${accountantPct}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Table + Optional Right Detail Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card
          className={`overflow-hidden rounded-[26px] ${
            selectedMember ? "lg:col-span-8" : "lg:col-span-12"
          }`}
        >
          <div className="overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]"
                  />
                ))}
              </div>
            ) : filteredStaff.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.07] dark:text-slate-500">
                  <UserCog className="h-7 w-7" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {search.trim() || roleFilter !== "all"
                    ? c.emptySearch
                    : c.emptyStaff}
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[580px] border-separate border-spacing-y-1 px-2 py-2 text-left text-sm">
                <thead>
                  <tr className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    <th className="whitespace-nowrap px-4 py-2.5">
                      {c.colFullName}
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5">
                      {c.colPhone}
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5">
                      {c.colBranch}
                    </th>
                    <th className="whitespace-nowrap px-4 py-2.5">
                      {c.colRole}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.map((item) => {
                    const isSelected = selectedMember?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() =>
                          setSelectedId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        className={`cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? "glass-row-active"
                            : "rounded-2xl hover:bg-white/55 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        <td className="whitespace-nowrap rounded-l-2xl px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ring-inset ${ROLE_AVATAR_CLASS[item.role]}`}
                            >
                              {getInitials(item.full_name)}
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {item.full_name}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                          {formatUzPhone(item.phone_number)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            {item.branch_name ?? c.allBranches}
                          </span>
                        </td>
                        <td className="whitespace-nowrap rounded-r-2xl px-4 py-3">
                          <Badge variant={ROLE_BADGE_VARIANT[item.role]} dot>
                            {c.roles[item.role]}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>

        {selectedMember && (
          <Card className="page-fade-in flex flex-col p-6 lg:col-span-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-extrabold ring-2 ring-inset ${ROLE_AVATAR_CLASS[selectedMember.role]}`}
                >
                  {getInitials(selectedMember.full_name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {selectedMember.full_name}
                  </h3>
                  <div className="mt-1">
                    <Badge
                      variant={ROLE_BADGE_VARIANT[selectedMember.role]}
                      dot
                    >
                      {c.roles[selectedMember.role]}
                    </Badge>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={c.closeAria}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-900/[0.06] bg-white/70 text-slate-500 transition-colors hover:bg-slate-900 hover:text-white dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 dark:hover:bg-white dark:hover:text-slate-950"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Quick Action Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${selectedMember.phone_number}`}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-900/[0.06] bg-white/70 py-3 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-900 hover:text-white dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white dark:hover:text-slate-950"
              >
                <Phone className="h-4 w-4" />
                {c.actionCall}
              </a>
              <button
                type="button"
                onClick={() => void handleCopyPhone(selectedMember)}
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-900/[0.06] bg-white/70 py-3 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-900 hover:text-white dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white dark:hover:text-slate-950"
              >
                {copiedId === selectedMember.id ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copiedId === selectedMember.id ? c.actionCopied : c.actionCopy}
              </button>
            </div>

            {/* Key-Value Details */}
            <div className="mt-5 space-y-3 border-t border-slate-900/[0.06] pt-4 text-[13px] dark:border-white/[0.08]">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                  {c.colPhone}
                </span>
                <span className="font-num font-semibold text-slate-900 dark:text-white">
                  {formatUzPhone(selectedMember.phone_number)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Building2 className="h-3.5 w-3.5" />
                  {c.colBranch}
                </span>
                <span className="truncate font-semibold text-slate-900 dark:text-white">
                  {selectedMember.branch_name ?? c.allBranches}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {c.colRole}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {c.roles[selectedMember.role]}
                </span>
              </div>
            </div>

            {/* Access Summary Card */}
            <div className="mt-auto pt-5">
              <div className="rounded-2xl border border-slate-900/[0.05] bg-white/60 p-4 dark:border-white/[0.07] dark:bg-white/[0.04]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {c.summaryTitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {c.accessNotes[selectedMember.role]}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={c.modalTitle}
        description={c.modalDesc}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="staff-name"
            label={c.nameLabel}
            placeholder={c.namePlaceholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="staff-phone"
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
          <Input
            id="staff-password"
            label={c.passwordLabel}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.roleLabel}
            </label>
            <Select
              value={role}
              onChange={(val) => setRole(val as StaffCreatePayload["role"])}
              className="w-full"
              options={roleOptions}
            />
          </div>

          {isDirector && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.branchLabel}
              </label>
              <Select
                value={branchId}
                onChange={setBranchId}
                placeholder={c.allBranches}
                className="w-full"
                options={[
                  { value: "", label: c.allBranches },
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
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              className="rounded-full"
            >
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
