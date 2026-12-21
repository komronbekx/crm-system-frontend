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
import type { Branch } from "@/types/branches";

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
      toast.error("Filial nomini kiriting.");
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
        toast.success("Filial ma'lumotlari yangilandi!");
      } else {
        await branchesApi.createBranch({
          name: name.trim(),
          address: address.trim(),
          phone_number: phone.trim(),
        });
        toast.success("Yangi filial yaratildi!");
      }
      setModalOpen(false);
      await refreshBranches();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Filialni saqlashda xatolik."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Filiallar
            </h2>
            {!loading && (
              <span className="inline-flex items-center rounded-full bg-theme-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-theme">
                {stats.total} ta
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Markaz filiallarini qo'shish va boshqarish
          </p>
        </div>

        {canEdit && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Filial qo'shish
          </Button>
        )}
      </div>

      {!loading && branches.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="relative overflow-hidden p-4">
            <div className="absolute inset-x-0 top-0 h-1 bg-theme-gradient" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Jami filiallar
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                  {stats.total}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-theme-soft text-theme">
                <Building2 className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-4">
            <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Faol</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600">
                  {stats.active}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-4">
            <div className="absolute inset-x-0 top-0 h-1 bg-slate-300" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Nofaol</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-700">
                  {stats.inactive}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <XCircle className="h-5 w-5" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : branches.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-theme-soft text-theme">
            <Building2 className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Hozircha filiallar mavjud emas
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Birinchi filialni qo'shib, guruhlar va o'quvchilarni filiallar
            bo'yicha boshqarishni boshlang.
          </p>
          {canEdit && (
            <Button onClick={openCreate} className="mt-5">
              <Plus className="h-4 w-4" />
              Filial qo'shish
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <Card
              key={branch.id}
              className="group relative flex flex-col overflow-hidden p-5 transition-all duration-200"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 ${
                  branch.is_active ? "bg-theme-gradient" : "bg-slate-300"
                }`}
              />

              <div className="flex items-start justify-between gap-3 pt-1">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                      branch.is_active
                        ? "bg-theme-soft text-theme"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {branch.name}
                    </h3>
                    <div className="mt-1">
                      <Badge
                        variant={branch.is_active ? "success" : "default"}
                        dot
                      >
                        {branch.is_active ? "Faol" : "Nofaol"}
                      </Badge>
                    </div>
                  </div>
                </div>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEdit(branch)}
                    title="Tahrirlash"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-theme"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span
                    className={
                      branch.address
                        ? "leading-relaxed text-slate-600"
                        : "italic text-slate-400"
                    }
                  >
                    {branch.address || "Manzil ko'rsatilmagan"}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  {branch.phone_number ? (
                    <a
                      href={`tel:${branch.phone_number}`}
                      className="font-medium tabular-nums text-slate-700 transition-colors hover:text-theme"
                    >
                      {branch.phone_number}
                    </a>
                  ) : (
                    <span className="italic text-slate-400">
                      Telefon ko'rsatilmagan
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Filialni tahrirlash" : "Yangi filial qo'shish"}
        description={
          editing
            ? "Filial nomi, manzili va holatini yangilang."
            : "O'quv markazingizga yangi filial qo'shing."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="branch-name"
            label="Filial nomi"
            placeholder="Masalan: Chilonzor filiali"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            id="branch-address"
            label="Manzil (ixtiyoriy)"
            placeholder="Masalan: Chilonzor 9-mavze"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Input
            id="branch-phone"
            label="Telefon (ixtiyoriy)"
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          {editing && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm transition-colors hover:bg-slate-100">
              <span className="font-medium text-slate-700">Filial faol</span>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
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
