import { AxiosError } from "axios";
import { Building2, MapPin, Pencil, Phone, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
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
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Filiallar
          </h2>
          <p className="text-sm text-slate-500">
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

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : branches.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <Building2 className="h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">
            Hozircha filiallar mavjud emas.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <Card key={branch.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {branch.name}
                    </h3>
                    <Badge variant={branch.is_active ? "success" : "default"}>
                      {branch.is_active ? "Faol" : "Nofaol"}
                    </Badge>
                  </div>
                </div>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEdit(branch)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{branch.address || "Manzil ko'rsatilmagan"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{branch.phone_number || "Telefon ko'rsatilmagan"}</span>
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
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Filial faol
            </label>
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
