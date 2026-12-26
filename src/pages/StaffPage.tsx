import { AxiosError } from "axios";
import { Building2, Phone, Plus, Search, UserCog } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { usersApi } from "@/api/users.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { StaffCreatePayload } from "@/types/academics";
import type { UserProfile, UserRole } from "@/types/auth";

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
  director: "bg-amber-50 text-amber-600 ring-amber-200/60",
  admin: "bg-blue-50 text-blue-600 ring-blue-200/60",
  teacher: "bg-emerald-50 text-emerald-600 ring-emerald-200/70",
  accountant: "bg-violet-50 text-violet-600 ring-violet-200/60",
  student: "bg-slate-100 text-slate-600 ring-slate-200/70",
};

interface StaffCopy {
  title: string;
  countBadge: (n: number) => string;
  allBranches: string;
  subtitleSuffix: string;
  searchPlaceholder: string;
  addStaffBtn: string;
  statTeachers: string;
  statManagement: string;
  statAccountants: string;
  emptySearch: string;
  emptyStaff: string;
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
    statTeachers: "O'qituvchilar",
    statManagement: "Rahbariyat",
    statAccountants: "Buxgalterlar",
    emptySearch: "Qidiruv bo'yicha xodim topilmadi",
    emptyStaff: "Hozircha xodimlar yo'q",
    loadError: "Xodimlar ro'yxatini yuklashda xatolik yuz berdi.",
    phoneFormatError:
      "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak.",
    staffCreated: "Yangi xodim qo'shildi!",
    staffCreateError: "Xodim qo'shishda xatolik yuz berdi.",
    colFullName: "F.I.O",
    colPhone: "Telefon raqami",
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
    statTeachers: "Преподаватели",
    statManagement: "Руководство",
    statAccountants: "Бухгалтеры",
    emptySearch: "По вашему запросу сотрудники не найдены",
    emptyStaff: "Пока нет сотрудников",
    loadError: "Ошибка при загрузке списка сотрудников.",
    phoneFormatError: "Номер телефона должен быть в формате +998 90 123 45 67.",
    staffCreated: "Новый сотрудник добавлен!",
    staffCreateError: "Ошибка при добавлении сотрудника.",
    colFullName: "Ф.И.О",
    colPhone: "Номер телефона",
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
    statTeachers: "Teachers",
    statManagement: "Management",
    statAccountants: "Accountants",
    emptySearch: "No staff members match your search",
    emptyStaff: "No staff members yet",
    loadError: "Failed to load staff list.",
    phoneFormatError: "Phone number must match +998 90 123 45 67 format.",
    staffCreated: "New staff member added!",
    staffCreateError: "Failed to add staff member.",
    colFullName: "Full name",
    colPhone: "Phone number",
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

  const normalizedQuery = search.trim().toLowerCase();
  const filteredStaff = normalizedQuery
    ? staff.filter(
        (item) =>
          item.full_name.toLowerCase().includes(normalizedQuery) ||
          item.phone_number.toLowerCase().includes(normalizedQuery) ||
          formatUzPhone(item.phone_number)
            .toLowerCase()
            .includes(normalizedQuery) ||
          c.roles[item.role].toLowerCase().includes(normalizedQuery) ||
          (item.branch_name ?? "").toLowerCase().includes(normalizedQuery),
      )
    : staff;

  const teacherCount = staff.filter((s) => s.role === "teacher").length;
  const adminCount = staff.filter(
    (s) => s.role === "admin" || s.role === "director",
  ).length;
  const accountantCount = staff.filter((s) => s.role === "accountant").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {c.title}
            </h2>
            {!loading && (
              <Badge variant="info">{c.countBadge(staff.length)}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          <Button onClick={openCreateModal} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            {c.addStaffBtn}
          </Button>
        </div>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white px-3 py-3 shadow-xs sm:px-4">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            {c.statTeachers}
          </p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-emerald-600 sm:text-xl">
            {c.countBadge(teacherCount)}
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white px-3 py-3 shadow-xs sm:px-4">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            {c.statManagement}
          </p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-blue-600 sm:text-xl">
            {c.countBadge(adminCount)}
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white px-3 py-3 shadow-xs sm:px-4">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px]">
            {c.statAccountants}
          </p>
          <p className="mt-1 text-lg font-extrabold tabular-nums text-violet-600 sm:text-xl">
            {c.countBadge(accountantCount)}
          </p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <UserCog className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {normalizedQuery ? c.emptySearch : c.emptyStaff}
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colFullName}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colPhone}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colBranch}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">{c.colRole}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ring-1 ring-inset ${ROLE_AVATAR_CLASS[item.role]}`}
                        >
                          {getInitials(item.full_name)}
                        </div>
                        <span className="font-semibold text-slate-900">
                          {item.full_name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <a
                        href={`tel:${item.phone_number}`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-600 transition-colors hover:text-blue-600 tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {formatUzPhone(item.phone_number)}
                      </a>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {item.branch_name ?? c.allBranches}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge variant={ROLE_BADGE_VARIANT[item.role]} dot>
                        {c.roles[item.role]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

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
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.roleLabel}
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as StaffCreatePayload["role"])
              }
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              {roleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {isDirector && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                {c.branchLabel}
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">{c.allBranches}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={submitting}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
