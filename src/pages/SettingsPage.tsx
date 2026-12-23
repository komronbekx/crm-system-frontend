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
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { UserRole } from "@/types/auth";

interface CenterSettings {
  id: string;
  name: string;
  phone_number: string | null;
  address: string;
}

interface SettingsCopy {
  title: string;
  subtitle: string;
  profileTitle: string;
  fullNameLabel: string;
  phoneReadonlyLabel: string;
  passwordTitle: string;
  passwordSubtitle: string;
  oldPasswordLabel: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  updateBtn: string;
  centerTitle: string;
  centerSubtitle: string;
  centerNameLabel: string;
  centerPhoneLabel: string;
  centerAddressLabel: string;
  centerAddressPlaceholder: string;
  saveCenterBtn: string;
  loadCenterError: string;
  enterFullNameError: string;
  profileSaved: string;
  profileSaveError: string;
  passwordLengthError: string;
  passwordMismatchError: string;
  passwordChanged: string;
  passwordChangeError: string;
  enterCenterNameError: string;
  centerSaved: string;
  centerSaveError: string;
  roles: Record<UserRole, string>;
}

const COPY: Record<Lang, SettingsCopy> = {
  uz: {
    title: "Sozlamalar",
    subtitle:
      "Shaxsiy profil, parol xavfsizligi va markaz ma'lumotlarini boshqarish",
    profileTitle: "Mening profilim",
    fullNameLabel: "Ism-familiya",
    phoneReadonlyLabel: "Telefon raqami (o'zgartirib bo'lmaydi)",
    passwordTitle: "Parolni o'zgartirish",
    passwordSubtitle: "Xavfsizlik uchun kamida 8 ta belgi kiriting",
    oldPasswordLabel: "Joriy parol",
    newPasswordLabel: "Yangi parol",
    newPasswordPlaceholder: "Kamida 8 ta belgi",
    confirmPasswordLabel: "Yangi parolni tasdiqlang",
    confirmPasswordPlaceholder: "Yangi parolni qayta kiriting",
    updateBtn: "Yangilash",
    centerTitle: "O'quv markaz ma'lumotlari",
    centerSubtitle: "Faqat Direktor tahrirlashi mumkin",
    centerNameLabel: "Markaz nomi",
    centerPhoneLabel: "Markaz telefoni",
    centerAddressLabel: "Manzil",
    centerAddressPlaceholder: "Toshkent sh., ...",
    saveCenterBtn: "Markazni saqlash",
    loadCenterError: "Markaz ma'lumotlarini yuklashda xatolik.",
    enterFullNameError: "Ism-familiyani kiriting.",
    profileSaved:
      "Profil yangilandi! O'zgarish ko'rinishi uchun sahifani yangilang.",
    profileSaveError: "Profilni saqlashda xatolik.",
    passwordLengthError:
      "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.",
    passwordMismatchError: "Yangi parol va tasdiqlash bir xil emas.",
    passwordChanged: "Parol muvaffaqiyatli o'zgartirildi!",
    passwordChangeError: "Parolni o'zgartirishda xatolik.",
    enterCenterNameError: "Markaz nomini kiriting.",
    centerSaved: "O'quv markaz ma'lumotlari saqlandi!",
    centerSaveError: "Markaz sozlamalarini saqlashda xatolik.",
    roles: {
      director: "Direktor",
      admin: "Administrator",
      teacher: "O'qituvchi",
      accountant: "Buxgalter",
      student: "O'quvchi",
    },
  },
  ru: {
    title: "Настройки",
    subtitle:
      "Управление личным профилем, безопасностью пароля и данными центра",
    profileTitle: "Мой профиль",
    fullNameLabel: "Имя и фамилия",
    phoneReadonlyLabel: "Номер телефона (нельзя изменить)",
    passwordTitle: "Смена пароля",
    passwordSubtitle: "Для безопасности используйте минимум 8 символов",
    oldPasswordLabel: "Текущий пароль",
    newPasswordLabel: "Новый пароль",
    newPasswordPlaceholder: "Минимум 8 символов",
    confirmPasswordLabel: "Подтвердите новый пароль",
    confirmPasswordPlaceholder: "Повторите новый пароль",
    updateBtn: "Обновить",
    centerTitle: "Данные учебного центра",
    centerSubtitle: "Редактировать может только Директор",
    centerNameLabel: "Название центра",
    centerPhoneLabel: "Телефон центра",
    centerAddressLabel: "Адрес",
    centerAddressPlaceholder: "г. Ташкент, ...",
    saveCenterBtn: "Сохранить центр",
    loadCenterError: "Ошибка при загрузке данных центра.",
    enterFullNameError: "Введите имя и фамилию.",
    profileSaved:
      "Профиль обновлён! Обновите страницу, чтобы увидеть изменения.",
    profileSaveError: "Ошибка при сохранении профиля.",
    passwordLengthError: "Новый пароль должен содержать минимум 8 символов.",
    passwordMismatchError: "Новый пароль и подтверждение не совпадают.",
    passwordChanged: "Пароль успешно изменён!",
    passwordChangeError: "Ошибка при смене пароля.",
    enterCenterNameError: "Введите название центра.",
    centerSaved: "Данные учебного центра сохранены!",
    centerSaveError: "Ошибка при сохранении настроек центра.",
    roles: {
      director: "Директор",
      admin: "Администратор",
      teacher: "Преподаватель",
      accountant: "Бухгалтер",
      student: "Ученик",
    },
  },
  en: {
    title: "Settings",
    subtitle: "Manage your profile, password security, and center information",
    profileTitle: "My profile",
    fullNameLabel: "Full name",
    phoneReadonlyLabel: "Phone number (read-only)",
    passwordTitle: "Change password",
    passwordSubtitle: "Use at least 8 characters for better security",
    oldPasswordLabel: "Current password",
    newPasswordLabel: "New password",
    newPasswordPlaceholder: "At least 8 characters",
    confirmPasswordLabel: "Confirm new password",
    confirmPasswordPlaceholder: "Re-enter your new password",
    updateBtn: "Update",
    centerTitle: "Education center details",
    centerSubtitle: "Only the Director can edit these details",
    centerNameLabel: "Center name",
    centerPhoneLabel: "Center phone",
    centerAddressLabel: "Address",
    centerAddressPlaceholder: "Tashkent, ...",
    saveCenterBtn: "Save center",
    loadCenterError: "Failed to load center details.",
    enterFullNameError: "Please enter your full name.",
    profileSaved: "Profile updated! Refresh the page to see the change.",
    profileSaveError: "Failed to save profile.",
    passwordLengthError: "New password must be at least 8 characters long.",
    passwordMismatchError: "New password and confirmation do not match.",
    passwordChanged: "Password changed successfully!",
    passwordChangeError: "Failed to change password.",
    enterCenterNameError: "Please enter the center name.",
    centerSaved: "Education center details saved!",
    centerSaveError: "Failed to save center settings.",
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
  const { lang, t } = useLanguage();
  const c = COPY[lang];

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
        toast.error(c.loadCenterError);
      })
      .finally(() => setLoadingCenter(false));
  }, [isDirector, c.loadCenterError]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error(c.enterFullNameError);
      return;
    }
    setSavingProfile(true);
    try {
      await apiClient.patch("/users/me/update/", {
        full_name: fullName.trim(),
      });
      toast.success(c.profileSaved);
    } catch (err) {
      toast.error(extractError(err, c.profileSaveError));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error(c.passwordLengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(c.passwordMismatchError);
      return;
    }
    setSavingPassword(true);
    try {
      await apiClient.post("/users/me/change-password/", {
        old_password: oldPassword,
        new_password: newPassword,
      });
      toast.success(c.passwordChanged);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(extractError(err, c.passwordChangeError));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveCenter = async (e: FormEvent) => {
    e.preventDefault();
    if (!centerName.trim()) {
      toast.error(c.enterCenterNameError);
      return;
    }
    setSavingCenter(true);
    try {
      await apiClient.patch("/center/settings/", {
        name: centerName.trim(),
        phone_number: centerPhone.trim() || null,
        address: centerAddress.trim(),
      });
      toast.success(c.centerSaved);
    } catch (err) {
      toast.error(extractError(err, c.centerSaveError));
    } finally {
      setSavingCenter(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {c.title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{c.subtitle}</p>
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
                  {c.profileTitle}
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {user.phone_number}
                </p>
              </div>
            </div>
            <Badge variant="info" dot>
              {c.roles[user.role]}
            </Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              id="settings-fullname"
              label={c.fullNameLabel}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              id="settings-phone"
              label={c.phoneReadonlyLabel}
              value={user.phone_number}
              disabled
            />
            <div className="flex justify-end pt-1">
              <Button type="submit" isLoading={savingProfile}>
                <Save className="h-4 w-4" />
                {t.common.save}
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
                {c.passwordTitle}
              </h3>
              <p className="text-xs text-slate-500">{c.passwordSubtitle}</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              id="old-password"
              label={c.oldPasswordLabel}
              type="password"
              placeholder="••••••••"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
            <Input
              id="new-password"
              label={c.newPasswordLabel}
              type="password"
              placeholder={c.newPasswordPlaceholder}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="confirm-password"
              label={c.confirmPasswordLabel}
              type="password"
              placeholder={c.confirmPasswordPlaceholder}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <div className="flex justify-end pt-1">
              <Button type="submit" isLoading={savingPassword}>
                <KeyRound className="h-4 w-4" />
                {c.updateBtn}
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
                {c.centerTitle}
              </h3>
              <p className="text-xs text-slate-500">{c.centerSubtitle}</p>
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
                label={c.centerNameLabel}
                value={centerName}
                onChange={(e) => setCenterName(e.target.value)}
                required
              />
              <Input
                id="center-phone"
                label={c.centerPhoneLabel}
                placeholder="+998901234567"
                value={centerPhone}
                onChange={(e) => setCenterPhone(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  id="center-address"
                  label={c.centerAddressLabel}
                  placeholder={c.centerAddressPlaceholder}
                  value={centerAddress}
                  onChange={(e) => setCenterAddress(e.target.value)}
                />
              </div>
              <div className="flex justify-end pt-1 sm:col-span-2">
                <Button type="submit" isLoading={savingCenter}>
                  <Save className="h-4 w-4" />
                  {c.saveCenterBtn}
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}
    </div>
  );
}
