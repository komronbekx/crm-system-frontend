import { AxiosError } from "axios";
import {
  Building2,
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Users,
  Webhook,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { formatUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { UserRole } from "@/types/auth";

interface UsageLimit {
  used: number;
  limit: number | null;
}

interface CenterSettings {
  id: string;
  name: string;
  phone_number: string | null;
  address: string;
  is_demo: boolean;
  plan: string;
  plan_display: string;
  subscription_ends_at: string | null;
  is_subscription_expired: boolean;
  lead_api_key: string;
  limits: {
    branches: UsageLimit;
    students: UsageLimit;
    staff: UsageLimit;
    ai_requests: UsageLimit;
  };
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
  planTitle: string;
  planSubtitle: string;
  planActive: string;
  planExpired: string;
  planDemo: string;
  expiresPrefix: string;
  noExpiry: string;
  unlimited: string;
  branchesLabel: string;
  studentsLabel: string;
  staffLabel: string;
  aiRequestsLabel: string;
  planHint: string;
  webhookTitle: string;
  webhookSubtitle: string;
  webhookEndpointLabel: string;
  webhookKeyLabel: string;
  webhookExampleLabel: string;
  webhookSourcesHint: string;
  copyBtn: string;
  copiedMsg: string;
  copyError: string;
  showKeyAria: string;
  hideKeyAria: string;
  regenerateBtn: string;
  regenerateSuccess: string;
  regenerateError: string;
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
      "Shaxsiy profil, parol xavfsizligi, tarif limitlari va integratsiyalarni boshqarish",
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
    planTitle: "Tarif va limitlar",
    planSubtitle:
      "Markazingizning joriy obuna rejasi va band qilingan resurslar",
    planActive: "Faol",
    planExpired: "Muddati tugagan",
    planDemo: "Demo rejim",
    expiresPrefix: "Amal qilish muddati:",
    noExpiry: "Cheklanmagan muddat",
    unlimited: "Cheksiz",
    branchesLabel: "Filiallar",
    studentsLabel: "O'quvchilar",
    staffLabel: "Xodimlar",
    aiRequestsLabel: "AI so'rovlar (oylik)",
    planHint:
      "Tarifni oshirish yoki limitlarni kengaytirish uchun administrator bilan bog'laning.",
    webhookTitle: "Lid webhook integratsiyasi",
    webhookSubtitle:
      "Telegram bot, sayt formasi, Taplink yoki Google Forms'dan lid qabul qilish",
    webhookEndpointLabel: "Webhook manzili (POST)",
    webhookKeyLabel: "X-API-Key (maxfiy kalit)",
    webhookExampleLabel: "Namuna so'rov (cURL)",
    webhookSourcesHint:
      "Qo'llab-quvvatlanadigan manbalar (source): telegram, instagram, website, call, walk_in, referral.",
    copyBtn: "Nusxa olish",
    copiedMsg: "Nusxalandi!",
    copyError: "Nusxa olishda xatolik.",
    showKeyAria: "Kalitni ko'rsatish",
    hideKeyAria: "Kalitni yashirish",
    regenerateBtn: "Kalitni yangilash",
    regenerateSuccess: "Yangi API kalit yaratildi!",
    regenerateError: "API kalitni yangilashda xatolik.",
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
      "Управление профилем, безопасностью пароля, тарифом и интеграциями",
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
    planTitle: "Тариф и лимиты",
    planSubtitle: "Текущий план подписки и использование ресурсов центра",
    planActive: "Активен",
    planExpired: "Истёк",
    planDemo: "Демо режим",
    expiresPrefix: "Действует до:",
    noExpiry: "Без ограничения срока",
    unlimited: "Безлимит",
    branchesLabel: "Филиалы",
    studentsLabel: "Ученики",
    staffLabel: "Сотрудники",
    aiRequestsLabel: "AI запросы (в месяц)",
    planHint:
      "Чтобы повысить тариф или расширить лимиты, свяжитесь с администратором.",
    webhookTitle: "Интеграция лидов (Webhook)",
    webhookSubtitle:
      "Приём заявок из Telegram-бота, сайта, Taplink или Google Forms",
    webhookEndpointLabel: "Адрес Webhook (POST)",
    webhookKeyLabel: "X-API-Key (секретный ключ)",
    webhookExampleLabel: "Пример запроса (cURL)",
    webhookSourcesHint:
      "Поддерживаемые источники (source): telegram, instagram, website, call, walk_in, referral.",
    copyBtn: "Копировать",
    copiedMsg: "Скопировано!",
    copyError: "Не удалось скопировать.",
    showKeyAria: "Показать ключ",
    hideKeyAria: "Скрыть ключ",
    regenerateBtn: "Обновить ключ",
    regenerateSuccess: "Новый API-ключ создан!",
    regenerateError: "Ошибка при обновлении API-ключа.",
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
    subtitle:
      "Manage your profile, password security, subscription limits, and integrations",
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
    planTitle: "Plan & limits",
    planSubtitle: "Your current subscription tier and resource usage",
    planActive: "Active",
    planExpired: "Expired",
    planDemo: "Demo mode",
    expiresPrefix: "Valid until:",
    noExpiry: "No expiry date",
    unlimited: "Unlimited",
    branchesLabel: "Branches",
    studentsLabel: "Students",
    staffLabel: "Staff",
    aiRequestsLabel: "AI requests (monthly)",
    planHint: "Contact your administrator to upgrade your plan or limits.",
    webhookTitle: "Lead webhook integration",
    webhookSubtitle:
      "Receive leads from Telegram bot, website forms, Taplink, or Google Forms",
    webhookEndpointLabel: "Webhook endpoint (POST)",
    webhookKeyLabel: "X-API-Key (secret key)",
    webhookExampleLabel: "Sample request (cURL)",
    webhookSourcesHint:
      "Supported sources (source): telegram, instagram, website, call, walk_in, referral.",
    copyBtn: "Copy",
    copiedMsg: "Copied!",
    copyError: "Failed to copy.",
    showKeyAria: "Show key",
    hideKeyAria: "Hide key",
    regenerateBtn: "Regenerate key",
    regenerateSuccess: "New API key generated!",
    regenerateError: "Failed to regenerate API key.",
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

function getUsageBarColor(used: number, limit: number | null): string {
  if (limit === null || limit <= 0) return "bg-emerald-500";
  const pct = (used / limit) * 100;
  if (pct >= 100) return "bg-rose-500";
  if (pct >= 75) return "bg-amber-500";
  return "bg-emerald-500";
}

function getUsagePercent(used: number, limit: number | null): number {
  if (limit === null || limit <= 0) return 100;
  return Math.min(100, Math.round((used / limit) * 100));
}

function buildWebhookEndpoint(): string {
  const base = (apiClient.defaults.baseURL ?? "").replace(/\/+$/, "");
  if (base.startsWith("http://") || base.startsWith("https://")) {
    return `${base}/public/leads/`;
  }
  const normalizedBase = base || "/api/v1";
  return `${window.location.origin}${normalizedBase}/public/leads/`;
}

export function SettingsPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const isDirector = user?.role === "director";
  const canViewWebhook = user?.role === "director" || user?.role === "admin";

  // Profile state
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Center state
  const [centerInfo, setCenterInfo] = useState<CenterSettings | null>(null);
  const [centerName, setCenterName] = useState("");
  const [centerPhone, setCenterPhone] = useState("");
  const [centerAddress, setCenterAddress] = useState("");
  const [loadingCenter, setLoadingCenter] = useState(false);
  const [savingCenter, setSavingCenter] = useState(false);

  // Webhook state
  const [showApiKey, setShowApiKey] = useState(false);
  const [rotatingKey, setRotatingKey] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user?.full_name ?? "");
  }, [user?.full_name]);

  useEffect(() => {
    if (!canViewWebhook) return;
    setLoadingCenter(true);
    apiClient
      .get<CenterSettings>("/center/settings/")
      .then((res) => {
        setCenterInfo(res.data);
        setCenterName(res.data.name);
        setCenterPhone(
          res.data.phone_number ? formatUzPhone(res.data.phone_number) : "",
        );
        setCenterAddress(res.data.address ?? "");
      })
      .catch(() => {
        toast.error(c.loadCenterError);
      })
      .finally(() => setLoadingCenter(false));
  }, [canViewWebhook, c.loadCenterError]);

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
      const res = await apiClient.patch<CenterSettings>("/center/settings/", {
        name: centerName.trim(),
        phone_number: normalizeUzPhone(centerPhone) || null,
        address: centerAddress.trim(),
      });
      setCenterInfo(res.data);
      toast.success(c.centerSaved);
    } catch (err) {
      toast.error(extractError(err, c.centerSaveError));
    } finally {
      setSavingCenter(false);
    }
  };

  const handleCopy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(c.copiedMsg);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      toast.error(c.copyError);
    }
  };

  const handleRegenerateKey = async () => {
    setRotatingKey(true);
    try {
      const res = await apiClient.post<{ lead_api_key: string }>(
        "/center/settings/regenerate-lead-key/",
      );
      setCenterInfo((prev) =>
        prev ? { ...prev, lead_api_key: res.data.lead_api_key } : prev,
      );
      setShowApiKey(true);
      toast.success(c.regenerateSuccess);
    } catch (err) {
      toast.error(extractError(err, c.regenerateError));
    } finally {
      setRotatingKey(false);
    }
  };

  if (!user) return null;

  const webhookUrl = buildWebhookEndpoint();
  const leadApiKey = centerInfo?.lead_api_key ?? "";
  const maskedApiKey = showApiKey ? leadApiKey : "edu_••••••••••••••••";
  const curlCopy = `curl -X POST "${webhookUrl}" \\\n  -H "Content-Type: application/json" \\\n  -H "X-API-Key: ${leadApiKey || "edu_..."}" \\\n  -d '{"full_name":"Ali Valiyev","phone_number":"+998901112233","source":"telegram","note":"IELTS"}'`;
  const curlPreview = `curl -X POST "${webhookUrl}" \\\n  -H "Content-Type: application/json" \\\n  -H "X-API-Key: ${maskedApiKey || "edu_..."}" \\\n  -d '{"full_name":"Ali Valiyev","phone_number":"+998901112233","source":"telegram","note":"IELTS"}'`;

  const usageItems = centerInfo
    ? [
        {
          key: "branches",
          label: c.branchesLabel,
          icon: Building2,
          usage: centerInfo.limits.branches,
        },
        {
          key: "students",
          label: c.studentsLabel,
          icon: GraduationCap,
          usage: centerInfo.limits.students,
        },
        {
          key: "staff",
          label: c.staffLabel,
          icon: Users,
          usage: centerInfo.limits.staff,
        },
        {
          key: "ai_requests",
          label: c.aiRequestsLabel,
          icon: Sparkles,
          usage: centerInfo.limits.ai_requests,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {c.title}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {c.subtitle}
        </p>
      </div>

      {/* Subscription & Limits (Director only) */}
      {isDirector && (
        <Card className="glass-card rounded-[26px] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  centerInfo?.is_subscription_expired
                    ? "bg-rose-500/12 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-400"
                    : "bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400"
                }`}
              >
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {c.planTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.planSubtitle}
                </p>
              </div>
            </div>

            {centerInfo && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="info" dot>
                  {centerInfo.plan_display}
                </Badge>
                {centerInfo.is_demo && (
                  <Badge variant="warning">{c.planDemo}</Badge>
                )}
                <Badge
                  variant={
                    centerInfo.is_subscription_expired ? "danger" : "success"
                  }
                  dot
                >
                  {centerInfo.is_subscription_expired
                    ? c.planExpired
                    : c.planActive}
                </Badge>
              </div>
            )}
          </div>

          {loadingCenter || !centerInfo ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-[20px] bg-slate-200/70 dark:bg-white/[0.06]"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {usageItems.map(({ key, label, icon: Icon, usage }) => {
                  const pct = getUsagePercent(usage.used, usage.limit);
                  const barColor = getUsageBarColor(usage.used, usage.limit);
                  return (
                    <div
                      key={key}
                      className="rounded-[20px] border border-white/80 bg-white/60 p-4 shadow-xs dark:border-white/[0.08] dark:bg-white/[0.04]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                          <Icon className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                          {label}
                        </span>
                        <span className="font-num shrink-0 text-xs font-bold text-slate-900 dark:text-white">
                          {usage.used} /{" "}
                          {usage.limit === null ? c.unlimited : usage.limit}
                        </span>
                      </div>

                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.1]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {centerInfo.subscription_ends_at
                    ? `${c.expiresPrefix} ${centerInfo.subscription_ends_at}`
                    : c.noExpiry}
                </span>
                <span>{c.planHint}</span>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Card */}
        <Card className="glass-card rounded-[26px] p-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-900/[0.06] pb-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-extrabold text-white shadow-md dark:bg-white dark:text-slate-950">
                {getInitials(user.full_name)}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {c.profileTitle}
                </h3>
                <p className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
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
              className="tabular-nums"
              disabled
            />
            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                isLoading={savingProfile}
                className="rounded-full"
              >
                <Save className="h-4 w-4" />
                {t.common.save}
              </Button>
            </div>
          </form>
        </Card>

        {/* Password Card */}
        <Card className="glass-card rounded-[26px] p-6">
          <div className="mb-5 flex items-center gap-3.5 border-b border-slate-900/[0.06] pb-4 dark:border-white/[0.08]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500/12 text-amber-600 ring-1 ring-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {c.passwordTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {c.passwordSubtitle}
              </p>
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
              <Button
                type="submit"
                isLoading={savingPassword}
                className="rounded-full"
              >
                <KeyRound className="h-4 w-4" />
                {c.updateBtn}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Lead Webhook Integration (Director & Admin) */}
      {canViewWebhook && (
        <Card className="glass-card rounded-[26px] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/[0.06] pb-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-500/12 text-cyan-600 ring-1 ring-cyan-500/20 dark:bg-cyan-500/20 dark:text-cyan-400">
                <Webhook className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {c.webhookTitle}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.webhookSubtitle}
                </p>
              </div>
            </div>

            {isDirector && (
              <Button
                type="button"
                variant="secondary"
                className="rounded-full"
                isLoading={rotatingKey}
                onClick={() => void handleRegenerateKey()}
              >
                <RefreshCw className="h-4 w-4" />
                {c.regenerateBtn}
              </Button>
            )}
          </div>

          {loadingCenter || !centerInfo ? (
            <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]" />
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="min-w-0 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {c.webhookEndpointLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <Input
                        value={webhookUrl}
                        readOnly
                        className="w-full font-mono text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={c.copyBtn}
                      title={c.copyBtn}
                      onClick={() => void handleCopy("url", webhookUrl)}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-600 shadow-xs transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
                    >
                      {copiedField === "url" ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {c.webhookKeyLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <Input
                        type={showApiKey ? "text" : "password"}
                        value={leadApiKey}
                        readOnly
                        className="w-full font-mono text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={showApiKey ? c.hideKeyAria : c.showKeyAria}
                      title={showApiKey ? c.hideKeyAria : c.showKeyAria}
                      onClick={() => setShowApiKey((prev) => !prev)}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-600 shadow-xs transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
                    >
                      {showApiKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={c.copyBtn}
                      title={c.copyBtn}
                      onClick={() => void handleCopy("key", leadApiKey)}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-600 shadow-xs transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
                    >
                      {copiedField === "key" ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {c.webhookExampleLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleCopy("curl", curlCopy)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700 transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
                  >
                    {copiedField === "curl" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedField === "curl" ? c.copiedMsg : c.copyBtn}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-slate-950/92 p-4 font-mono text-xs leading-relaxed text-slate-200 shadow-inner">
                  {curlPreview}
                </pre>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.webhookSourcesHint}
                </p>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Center Settings (Director only) */}
      {isDirector && (
        <Card className="glass-card rounded-[26px] p-6">
          <div className="mb-5 flex items-center gap-3.5 border-b border-slate-900/[0.06] pb-4 dark:border-white/[0.08]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-500/12 text-violet-600 ring-1 ring-violet-500/20 dark:bg-violet-500/20 dark:text-violet-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {c.centerTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {c.centerSubtitle}
              </p>
            </div>
          </div>

          {loadingCenter ? (
            <div className="h-28 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]" />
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
                type="tel"
                inputMode="numeric"
                label={c.centerPhoneLabel}
                placeholder="+998 90 123 45 67"
                maxLength={17}
                value={centerPhone}
                onChange={(e) => setCenterPhone(formatUzPhone(e.target.value))}
                className="tabular-nums"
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
                <Button
                  type="submit"
                  isLoading={savingCenter}
                  className="rounded-full"
                >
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
