import { AxiosError } from "axios";
import { Plus, UserCog } from "lucide-react";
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
import { ROLE_LABELS, type UserProfile } from "@/types/auth";

export function StaffPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const isDirector = user?.role === "director";

  const [staff, setStaff] = useState<UserProfile[]>([]);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Xodimlar
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            markaz xodimlari ro'yxati va yangi xodim qo'shish
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Xodim qo'shish
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : staff.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <UserCog className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                Hozircha xodimlar yo'q.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3.5">F.I.O</th>
                  <th className="px-6 py-3.5">Telefon raqami</th>
                  <th className="px-6 py-3.5">Filial</th>
                  <th className="px-6 py-3.5">Lavozim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {item.full_name}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.phone_number}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.branch_name ?? "Barcha filiallar"}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="info">{ROLE_LABELS[item.role]}</Badge>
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
            <label className="block text-sm font-medium text-slate-700">
              Lavozim
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as StaffCreatePayload["role"])
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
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
              <label className="block text-sm font-medium text-slate-700">
                Filial (bo'sh qoldirilsa barcha filiallarga kiradi)
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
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
