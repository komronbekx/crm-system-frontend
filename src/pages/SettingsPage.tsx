import { AxiosError } from "axios";
import { Building2, KeyRound, Save, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

interface CenterSettings {
  id: string;
  name: string;
  phone_number: string | null;
  address: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function extractError(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<Record<string, string[] | string>>;
  const data = axiosErr.response?.data;
  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    const [, firstVal] = Object.entries(data)[0] ?? [];
    if (Array.isArray(firstVal) && firstVal[0]) return String(firstVal[0]);
    if (typeof firstVal === "string") return firstVal;
  }
  return fallback;
}

export function SettingsPage() {
  const { user } = useAuth();
  const isDirector = user?.role === "director";

  // Profile state
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Center state
  const [centerName, setCenterName] = useState("");
  const [centerPhone, setCenterPhone] = useState("");
  const [centerAddress, setCenterAddress] = useState("");
  const [loadingCenter, setLoadingCenter] = useState(false);
  const [savingCenter, setSavingCenter] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name ?? "");
  }, [user?.full_name]);

  useEffect(() => {
    if (!isDirector) return;
    setLoadingCenter(true);
    apiClient
      .get<CenterSettings>("/center/settings/")
      .then((res) => {
        setCenterName(res.data.name);
        setCenterPhone(res.data.phone_number ?? "");
        setCenterAddress(res.data.address ?? "");
      })
      .catch(() => {
        toast.error("Markaz ma'lumotlarini yuklashda xatolik.");
      })
      .finally(() => setLoadingCenter(false));
  }, [isDirector]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Ism-familiyani kiriting.");
      return;
    }
    setSavingProfile(true);
    try {
      await apiClient.patch("/users/me/update/", {
        full_name: fullName.trim(),
      });
      toast.success(
        "Profil yangilandi! O'zgarish ko'rinishi uchun sahifani yangilang.",
      );
    } catch (err) {
      toast.error(extractError(err, "Profilni saqlashda xatolik."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Yangi parol va tasdiqlash bir xil emas.");
      return;
    }
    setSavingPassword(true);
    try {
      await apiClient.post("/users/me/change-password/", {
        old_password: oldPassword,
        new_password: newPassword,
      });
      toast.success("Parol muvaffaqiyatli o'zgartirildi!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(extractError(err, "Parolni o'zgartirishda xatolik."));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveCenter = async (e: FormEvent) => {
    e.preventDefault();
    if (!centerName.trim()) {
      toast.error("Markaz nomini kiriting.");
      return;
    }
    setSavingCenter(true);
    try {
      await apiClient.patch("/center/settings/", {
        name: centerName.trim(),
        phone_number: centerPhone.trim() || null,
        address: centerAddress.trim(),
      });
      toast.success("O'quv markaz ma'lumotlari saqlandi!");
    } catch (err) {
      toast.error(extractError(err, "Markaz sozlamalarini saqlashda xatolik."));
    } finally {
      setSavingCenter(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Sozlamalar
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Shaxsiy profil, parol xavfsizligi va markaz ma'lumotlarini boshqarish
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Card */}
        <Card className="relative overflow-hidden p-6">
          <div className="bg-theme-gradient absolute inset-x-0 top-0 h-[3px]" />
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="bg-theme-gradient-br shadow-theme flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white">
                {getInitials(user.full_name)}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Mening profilim
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {user.phone_number}
                </p>
              </div>
            </div>
            <Badge variant="info" dot>
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              id="settings-fullname"
              label="Ism-familiya"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              id="settings-phone"
              label="Telefon raqami (o'zgartirib bo'lmaydi)"
              value={user.phone_number}
              disabled
            />
            <div className="flex justify-end pt-1">
              <Button type="submit" isLoading={savingProfile}>
                <Save className="h-4 w-4" />
                Saqlash
              </Button>
            </div>
          </form>
        </Card>

        {/* Password Card */}
        <Card className="relative overflow-hidden p-6">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 to-orange-500" />
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200/60">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Parolni o'zgartirish
              </h3>
              <p className="text-xs text-slate-500">
                Xavfsizlik uchun kamida 8 ta belgi kiriting
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              id="old-password"
              label="Joriy parol"
              type="password"
              placeholder="••••••••"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
            <Input
              id="new-password"
              label="Yangi parol"
              type="password"
              placeholder="Kamida 8 ta belgi"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="confirm-password"
              label="Yangi parolni tasdiqlang"
              type="password"
              placeholder="Yangi parolni qayta kiriting"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <div className="flex justify-end pt-1">
              <Button type="submit" isLoading={savingPassword}>
                <KeyRound className="h-4 w-4" />
                Yangilash
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Center Settings (Director only) */}
      {isDirector && (
        <Card className="relative overflow-hidden p-6">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-600 to-purple-500" />
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-200/60">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                O'quv markaz ma'lumotlari
              </h3>
              <p className="text-xs text-slate-500">
                Faqat Direktor tahrirlashi mumkin
              </p>
            </div>
          </div>

          {loadingCenter ? (
            <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <form
              onSubmit={handleSaveCenter}
              className="grid gap-4 sm:grid-cols-2"
            >
              <Input
                id="center-name"
                label="Markaz nomi"
                value={centerName}
                onChange={(e) => setCenterName(e.target.value)}
                required
              />
              <Input
                id="center-phone"
                label="Markaz telefoni"
                placeholder="+998901234567"
                value={centerPhone}
                onChange={(e) => setCenterPhone(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  id="center-address"
                  label="Manzil"
                  placeholder="Toshkent sh., ..."
                  value={centerAddress}
                  onChange={(e) => setCenterAddress(e.target.value)}
                />
              </div>
              <div className="flex justify-end pt-1 sm:col-span-2">
                <Button type="submit" isLoading={savingCenter}>
                  <Save className="h-4 w-4" />
                  Markazni saqlash
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}
    </div>
  );
}
