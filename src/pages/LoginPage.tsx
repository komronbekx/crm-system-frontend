import { AxiosError } from "axios";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { UserRole } from "@/types/auth";

const COPY: Record<
  Lang,
  {
    brandSubtitle: string;
    badge: string;
    heroTitle: string;
    heroDesc: string;
    features: { title: string; desc: string }[];
    welcomeTitle: string;
    welcomeDesc: string;
    phoneLabel: string;
    phoneInvalid: string;
    passwordLabel: string;
    showPassword: string;
    submit: string;
    footerHint: string;
    loginSuccess: (name: string) => string;
    tooManyRequests: string;
    invalidCreds: string;
  }
> = {
  uz: {
    brandSubtitle: "O'quv markazlari boshqaruv tizimi",
    badge: "Yagona SaaS platforma",
    heroTitle: "Markazingizni tartibli va real vaqtda boshqaring",
    heroDesc:
      "Excel va daftarlardan voz keching. Lidlar, o'quvchilar, to'lovlar, xarajatlar va davomat bitta zamonaviy tizimda.",
    features: [
      {
        title: "Real-vaqt moliya va sof foyda",
        desc: "To'lovlar, xarajatlar, chegirmalar va qarzdorlar bitta tizimda.",
      },
      {
        title: "Aqlli davomat va avto jadval",
        desc: "Haftalik jadval, 1-klikli yo'qlama va o'quvchi portali.",
      },
      {
        title: "Ko'p filial va rol nazorati",
        desc: "Direktor, admin, buxgalter, o'qituvchi va o'quvchi kabinetlari.",
      },
    ],
    welcomeTitle: "Xush kelibsiz",
    welcomeDesc: "Davom etish uchun telefon raqami va parolingizni kiriting",
    phoneLabel: "Telefon raqami",
    phoneInvalid: "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak",
    passwordLabel: "Parol",
    showPassword: "Parolni ko'rsatish",
    submit: "Tizimga kirish",
    footerHint:
      "Kirish ma'lumotlari bo'lmasa, markaz ma'muriyatiga murojaat qiling",
    loginSuccess: (name) => `Xush kelibsiz, ${name}!`,
    tooManyRequests: "Juda ko'p urinish. Biroz kutib qayta urinib ko'ring.",
    invalidCreds: "Telefon raqami yoki parol noto'g'ri.",
  },
  ru: {
    brandSubtitle: "Система управления учебными центрами",
    badge: "Единая SaaS платформа",
    heroTitle: "Управляйте центром чётко и в реальном времени",
    heroDesc:
      "Откажитесь от Excel и тетрадей. Лиды, ученики, оплаты, расходы и посещаемость в одной современной системе.",
    features: [
      {
        title: "Финансы и чистая прибыль в реальном времени",
        desc: "Платежи, расходы, скидки и должники в одном месте.",
      },
      {
        title: "Умная посещаемость и расписание",
        desc: "Недельное расписание, отметка в 1 клик и портал ученика.",
      },
      {
        title: "Мультифилиальность и роли",
        desc: "Кабинеты директора, админа, бухгалтера, преподавателя и ученика.",
      },
    ],
    welcomeTitle: "Добро пожаловать",
    welcomeDesc: "Введите номер телефона и пароль для входа",
    phoneLabel: "Номер телефона",
    phoneInvalid: "Номер телефона должен быть в формате +998 90 123 45 67",
    passwordLabel: "Пароль",
    showPassword: "Показать пароль",
    submit: "Войти",
    footerHint:
      "Если у вас нет данных для входа, обратитесь к администрации центра",
    loginSuccess: (name) => `Добро пожаловать, ${name}!`,
    tooManyRequests: "Слишком много попыток. Попробуйте немного позже.",
    invalidCreds: "Неверный номер телефона или пароль.",
  },
  en: {
    brandSubtitle: "Education center management system",
    badge: "All-in-one SaaS platform",
    heroTitle: "Manage your center clearly in real time",
    heroDesc:
      "Leave spreadsheets and notebooks behind. Leads, students, payments, expenses, and attendance in one modern system.",
    features: [
      {
        title: "Real-time finance & net profit",
        desc: "Payments, expenses, discounts, and debtors in one place.",
      },
      {
        title: "Smart attendance & auto schedule",
        desc: "Weekly schedule, 1-click roll call, and student portal.",
      },
      {
        title: "Multi-branch & role control",
        desc: "Dedicated views for director, admin, accountant, teacher, and student.",
      },
    ],
    welcomeTitle: "Welcome back",
    welcomeDesc: "Enter your phone number and password to continue",
    phoneLabel: "Phone number",
    phoneInvalid: "Phone number must be in +998 90 123 45 67 format",
    passwordLabel: "Password",
    showPassword: "Show password",
    submit: "Sign in",
    footerHint:
      "If you don't have login credentials, contact your center administrator",
    loginSuccess: (name) => `Welcome, ${name}!`,
    tooManyRequests: "Too many attempts. Please try again shortly.",
    invalidCreds: "Invalid phone number or password.",
  },
};

const FEATURE_ICONS = [TrendingUp, CheckCircle2, ShieldCheck];

function getHomePath(role: UserRole): string {
  if (role === "teacher") return "/groups";
  if (role === "student") return "/my-profile";
  return "/dashboard";
}

export function LoginPage() {
  const { user, login } = useAuth();
  const { lang } = useLanguage();
  const copy = COPY[lang];
  const navigate = useNavigate();

  const [phone, setPhone] = useState("+998 ");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidUzPhone(phone)) {
      setPhoneError(copy.phoneInvalid);
      return;
    }
    setPhoneError("");
    setSubmitting(true);

    try {
      const profile = await login(normalizeUzPhone(phone), password);
      toast.success(copy.loginSuccess(profile.full_name));
      navigate(getHomePath(profile.role), { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError;
      if (axiosErr.response?.status === 429) {
        toast.error(copy.tooManyRequests);
      } else {
        toast.error(copy.invalidCreds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-canvas relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6 lg:p-10">
      {/* Soft background glows */}
      <div className="bg-theme-gradient pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full opacity-15 blur-3xl" />
      <div className="bg-theme-gradient pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full opacity-15 blur-3xl" />

      {/* Top-right language & theme switchers */}
      <div className="fixed right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-6">
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>

      {/* Main bento card */}
      <div className="page-fade-in relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-300/40 lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="bg-theme-gradient-br relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-6 lg:flex">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:22px_22px] opacity-40" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-black/15 blur-2xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg backdrop-blur-md">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">Edulo</span>
              <p className="text-xs text-white/75">{copy.brandSubtitle}</p>
            </div>
          </div>

          <div className="relative z-10 my-10 space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              {copy.badge}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
                {copy.heroTitle}
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-white/80">
                {copy.heroDesc}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              {copy.features.map((f, idx) => {
                const Icon = FEATURE_ICONS[idx] ?? Sparkles;
                return (
                  <div
                    key={f.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md transition-colors hover:bg-white/15"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {f.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/75">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/65">
            © 2026 Edulo Platform
          </p>
        </div>

        {/* Right login form */}
        <div className="flex flex-col justify-center bg-white p-7 sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="bg-theme-gradient shadow-theme flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  Edulo
                </span>
                <p className="text-xs text-slate-500">{copy.brandSubtitle}</p>
              </div>
            </div>

            <div className="mb-8 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {copy.welcomeTitle}
              </h2>
              <p className="text-sm text-slate-500">{copy.welcomeDesc}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                label={copy.phoneLabel}
                placeholder="+998 90 123 45 67"
                maxLength={17}
                value={phone}
                onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                error={phoneError}
                className="tabular-nums"
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  {copy.passwordLabel}
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 transition-colors hover:text-slate-700"
                    aria-label={copy.showPassword}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={submitting}
              >
                {copy.submit}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">
              {copy.footerHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
