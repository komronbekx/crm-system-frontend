import { AxiosError } from "axios";
import {
  Building2,
  CheckCircle2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  XCircle,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { branchesApi } from "@/api/branches.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import type { Branch } from "@/types/branches";

const COPY: Record<
  Lang,
  {
    title: string;
    count: (n: number) => string;
    subtitle: string;
    addBtn: string;
    total: string;
    active: string;
    inactive: string;
    emptyTitle: string;
    emptyDesc: string;
    noAddress: string;
    noPhone: string;
    editTitle: string;
    createTitle: string;
    editDesc: string;
    createDesc: string;
    nameLabel: string;
    namePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    phoneLabel: string;
    activeCheckbox: string;
    nameRequired: string;
    updatedToast: string;
    createdToast: string;
    saveError: string;
  }
> = {
  uz: {
    title: "Filiallar",
    count: (n) => `${n} ta`,
    subtitle: "Markaz filiallarini qo'shish va boshqarish",
    addBtn: "Filial qo'shish",
    total: "Jami filiallar",
    active: "Faol",
    inactive: "Nofaol",
    emptyTitle: "Hozircha filiallar mavjud emas",
    emptyDesc:
      "Birinchi filialni qo'shib, guruhlar va o'quvchilarni filiallar bo'yicha boshqarishni boshlang.",
    noAddress: "Manzil ko'rsatilmagan",
    noPhone: "Telefon ko'rsatilmagan",
    editTitle: "Filialni tahrirlash",
    createTitle: "Yangi filial qo'shish",
    editDesc: "Filial nomi, manzili va holatini yangilang.",
    createDesc: "O'quv markazingizga yangi filial qo'shing.",
    nameLabel: "Filial nomi",
    namePlaceholder: "Masalan: Chilonzor filiali",
    addressLabel: "Manzil (ixtiyoriy)",
    addressPlaceholder: "Masalan: Chilonzor 9-mavze",
    phoneLabel: "Telefon (ixtiyoriy)",
    activeCheckbox: "Filial faol",
    nameRequired: "Filial nomini kiriting.",
    updatedToast: "Filial ma'lumotlari yangilandi!",
    createdToast: "Yangi filial yaratildi!",
    saveError: "Filialni saqlashda xatolik.",
  },
  ru: {
    title: "Филиалы",
    count: (n) => `${n} шт`,
    subtitle: "Добавление и управление филиалами центра",
    addBtn: "Добавить филиал",
    total: "Всего филиалов",
    active: "Активные",
    inactive: "Неактивные",
    emptyTitle: "Филиалов пока нет",
    emptyDesc:
      "Добавьте первый филиал, чтобы управлять группами и учениками по филиалам.",
    noAddress: "Адрес не указан",
    noPhone: "Телефон не указан",
    editTitle: "Редактировать филиал",
    createTitle: "Новый филиал",
    editDesc: "Обновите название, адрес и статус филиала.",
    createDesc: "Добавьте новый филиал для вашего учебного центра.",
    nameLabel: "Название филиала",
    namePlaceholder: "Например: Филиал Чиланзар",
    addressLabel: "Адрес (необязательно)",
    addressPlaceholder: "Например: Чиланзар, 9-й квартал",
    phoneLabel: "Телефон (необязательно)",
    activeCheckbox: "Филиал активен",
    nameRequired: "Введите название филиала.",
    updatedToast: "Данные филиала обновлены!",
    createdToast: "Новый филиал создан!",
    saveError: "Ошибка сохранения филиала.",
  },
  en: {
    title: "Branches",
    count: (n) => `${n}`,
    subtitle: "Add and manage center branches",
    addBtn: "Add branch",
    total: "Total branches",
    active: "Active",
    inactive: "Inactive",
    emptyTitle: "No branches yet",
    emptyDesc:
      "Add your first branch to start managing groups and students by location.",
    noAddress: "Address not provided",
    noPhone: "Phone not provided",
    editTitle: "Edit branch",
    createTitle: "Add new branch",
    editDesc: "Update branch name, address, and status.",
    createDesc: "Add a new branch to your education center.",
    nameLabel: "Branch name",
    namePlaceholder: "e.g. Chilanzar Branch",
    addressLabel: "Address (optional)",
    addressPlaceholder: "e.g. Chilanzar 9th block",
    phoneLabel: "Phone (optional)",
    activeCheckbox: "Branch is active",
    nameRequired: "Please enter a branch name.",
    updatedToast: "Branch updated successfully!",
    createdToast: "New branch created!",
    saveError: "Failed to save branch.",
  },
};

function extractErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<Record<string, string[] | string>>;
  const data = axiosErr.response?.data;
  if (data && typeof data === "object") {
    if ("detail" in data && typeof data.detail === "string") return data.detail;
    const [key, val] = Object.entries(data)[0] ?? [];
    if (key && val) {
      return `${key}: ${Array.isArray(val) ? String(val[0]) : String(val)}`;
    }
  }
  return fallback;
}

export function BranchesPage() {
  const { user } = useAuth();
  const { branches, loading, refreshBranches } = useBranch();
  const { lang, t } = useLanguage();
  const copy = COPY[lang];
  const canEdit = user?.role === "director";

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const stats = useMemo(() => {
    const active = branches.filter((b) => b.is_active).length;
    return {
      total: branches.length,
      active,
      inactive: branches.length - active,
    };
  }, [branches]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setAddress("");
    setPhone("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (branch: Branch) => {
    setEditing(branch);
    setName(branch.name);
    setAddress(branch.address);
    setPhone(branch.phone_number);
    setIsActive(branch.is_active);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(copy.nameRequired);
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        await branchesApi.updateBranch(editing.id, {
          name: name.trim(),
          address: address.trim(),
          phone_number: phone.trim(),
          is_active: isActive,
        });
        toast.success(copy.updatedToast);
      } else {
        await branchesApi.createBranch({
          name: name.trim(),
          address: address.trim(),
          phone_number: phone.trim(),
        });
        toast.success(copy.createdToast);
      }
      setModalOpen(false);
      await refreshBranches();
    } catch (err) {
      toast.error(extractErrorMessage(err, copy.saveError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              {copy.title}
            </h2>
            {!loading && (
              <span className="font-num inline-flex items-center rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                {copy.count(stats.total)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>

        {canEdit && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {copy.addBtn}
          </Button>
        )}
      </div>

      {/* Bento KPI Strip */}
      {!loading && branches.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {copy.total}
                </p>
                <p className="font-num mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {stats.total}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
                <Building2 className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {copy.active}
                </p>
                <p className="font-num mt-2 text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  {stats.active}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%`,
                }}
              />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {copy.inactive}
                </p>
                <p className="font-num mt-2 text-3xl font-bold tracking-tight text-slate-700 dark:text-slate-200">
                  {stats.inactive}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-500 ring-1 ring-inset ring-slate-900/[0.06] dark:bg-white/[0.08] dark:text-slate-400 dark:ring-white/10">
                <XCircle className="h-5 w-5" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Branches Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-[26px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
            />
          ))}
        </div>
      ) : branches.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
            <Building2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            {copy.emptyTitle}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {copy.emptyDesc}
          </p>
          {canEdit && (
            <Button onClick={openCreate} className="mt-5">
              <Plus className="h-4 w-4" />
              {copy.addBtn}
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <Card
              key={branch.id}
              className="group flex flex-col p-5 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 ${
                      branch.is_active
                        ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                        : "bg-slate-900/[0.06] text-slate-400 dark:bg-white/[0.08] dark:text-slate-500"
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-bold text-slate-900 dark:text-white">
                      {branch.name}
                    </h3>
                    <div className="mt-1">
                      <Badge
                        variant={branch.is_active ? "success" : "default"}
                        dot
                      >
                        {branch.is_active ? copy.active : copy.inactive}
                      </Badge>
                    </div>
                  </div>
                </div>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEdit(branch)}
                    title={t.common.edit}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-2.5 rounded-[20px] border border-slate-900/[0.05] bg-white/55 p-3.5 text-xs backdrop-blur-md dark:border-white/[0.07] dark:bg-white/[0.04]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span
                    className={
                      branch.address
                        ? "leading-relaxed text-slate-700 dark:text-slate-200"
                        : "italic text-slate-400 dark:text-slate-500"
                    }
                  >
                    {branch.address || copy.noAddress}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  {branch.phone_number ? (
                    <a
                      href={`tel:${branch.phone_number}`}
                      className="font-num font-semibold text-slate-800 transition-opacity hover:opacity-70 dark:text-slate-100"
                    >
                      {branch.phone_number}
                    </a>
                  ) : (
                    <span className="italic text-slate-400 dark:text-slate-500">
                      {copy.noPhone}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? copy.editTitle : copy.createTitle}
        description={editing ? copy.editDesc : copy.createDesc}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="branch-name"
            label={copy.nameLabel}
            placeholder={copy.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            id="branch-address"
            label={copy.addressLabel}
            placeholder={copy.addressPlaceholder}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Input
            id="branch-phone"
            label={copy.phoneLabel}
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          {editing && (
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-900/[0.08] bg-white/65 px-4 py-3 text-sm transition-colors hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.08]">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {copy.activeCheckbox}
              </span>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-slate-900 dark:accent-white"
              />
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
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
