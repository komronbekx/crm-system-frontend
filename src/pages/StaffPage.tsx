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
import type { StaffCreatePayload } from "@/types/academics";
import { ROLE_LABELS, type UserProfile, type UserRole } from "@/types/auth";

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
  const isDirector = user?.role === "director";

  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998");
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
      toast.error("Xodimlar ro'yxatini yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [activeBranchId]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const openCreateModal = () => {
    setFullName("");
    setPhone("+998");
    setPassword("");
    setRole("TEACHER");
    setBranchId(activeBranchId ?? user?.branch_id ?? "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\+998\d{9}$/.test(phone)) {
      toast.error("Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak.");
      return;
    }
    setSubmitting(true);
    try {
      await usersApi.createStaff({
        full_name: fullName.trim(),
        phone_number: phone,
        password,
        role,
        branch_id: isDirector ? branchId || null : (user?.branch_id ?? null),
      });
      toast.success("Yangi xodim qo'shildi!");
      setModalOpen(false);
      await loadStaff();
    } catch (err) {
      const axiosErr = err as AxiosError<Record<string, string[] | string>>;
      const detail = axiosErr.response?.data;
      if (detail && typeof detail === "object") {
        const firstVal = Object.values(detail)[0];
        toast.error(Array.isArray(firstVal) ? firstVal[0] : String(firstVal));
      } else {
        toast.error("Xodim qo'shishda xatolik yuz berdi.");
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
        { value: "TEACHER", label: "O'qituvchi" },
        { value: "ADMIN", label: "Administrator" },
        { value: "ACCOUNTANT", label: "Buxgalter" },
      ]
    : [
        { value: "TEACHER", label: "O'qituvchi" },
        { value: "ACCOUNTANT", label: "Buxgalter" },
      ];

  const normalizedQuery = search.trim().toLowerCase();
  const filteredStaff = normalizedQuery
    ? staff.filter(
        (item) =>
          item.full_name.toLowerCase().includes(normalizedQuery) ||
          item.phone_number.toLowerCase().includes(normalizedQuery) ||
          ROLE_LABELS[item.role].toLowerCase().includes(normalizedQuery) ||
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
              Xodimlar
            </h2>
            {!loading && <Badge variant="info">{staff.length} ta</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            markaz xodimlari ro'yxati va yangi xodim qo'shish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Ism, telefon yoki rol..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Xodim qo'shish
          </Button>
        </div>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            O'qituvchilar
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600">
            {teacherCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Rahbariyat
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-blue-600">
            {adminCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Buxgalterlar
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-violet-600">
            {accountantCount} ta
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
                {normalizedQuery
                  ? "Qidiruv bo'yicha xodim topilmadi"
                  : "Hozircha xodimlar yo'q"}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">F.I.O</th>
                  <th className="px-6 py-3.5">Telefon raqami</th>
                  <th className="px-6 py-3.5">Filial</th>
                  <th className="px-6 py-3.5">Lavozim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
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
                    <td className="px-6 py-4">
                      <a
                        href={`tel:${item.phone_number}`}
                        className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-blue-600"
                      >
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {item.phone_number}
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {item.branch_name ?? "Barcha filiallar"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={ROLE_BADGE_VARIANT[item.role]} dot>
                        {ROLE_LABELS[item.role]}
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
        title="Yangi xodim qo'shish"
        description="Yangi xodim avtomatik sizning markazingizga biriktiriladi"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="staff-name"
            label="F.I.O"
            placeholder="Masalan: Sardor Karimov"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="staff-phone"
            label="Telefon raqami"
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            id="staff-password"
            label="Parol (kamida 8 belgi)"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Lavozim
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
                Filial (bo'sh qoldirilsa barcha filiallarga kiradi)
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">Barcha filiallar</option>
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
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submitting}>
              Saqlash
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
