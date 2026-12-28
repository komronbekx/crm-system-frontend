import { AxiosError } from "axios";
import {
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Headphones,
  Loader2,
  Lock,
  Phone,
  X,
} from "lucide-react";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { UserRole } from "@/types/auth";

const REMEMBERED_PHONE_KEY = "edulo_remembered_phone";
const SUPPORT_PHONE_DISPLAY = "+998 99 935 77 79";
const SUPPORT_PHONE_HREF = "tel:+998999357779";

const BARE_INPUT_STYLE: CSSProperties = {
  backgroundColor: "transparent",
  border: "none",
  boxShadow: "none",
  outline: "none",
  backdropFilter: "none",
  WebkitBackdropFilter: "none",
};

const COPY: Record<
  Lang,
  {
    welcomeTitle: string;
    welcomeDesc: string;
    phoneLabel: string;
    phoneInvalid: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    rememberMe: string;
    forgotPassword: string;
    forgotTitle: string;
    forgotDesc: string;
    forgotAction: string;
    close: string;
    submit: string;
    submitting: string;
    orDivider: string;
    supportBtn: string;
    aboutPrefix: string;
    homeLink: string;
    footerText: string;
    loginSuccess: (name: string) => string;
    tooManyRequests: string;
    invalidCreds: string;
  }
> = {
  uz: {
    welcomeTitle: "Xush kelibsiz",
    welcomeDesc: "O'quv markazingizni bir joydan boshqaring.",
    phoneLabel: "Telefon raqami",
    phoneInvalid: "Telefon raqami +998 90 123 45 67 formatida bo'lishi kerak",
    passwordLabel: "Parol",
    passwordPlaceholder: "••••••••",
    showPassword: "Parolni ko'rsatish",
    hidePassword: "Parolni yashirish",
    rememberMe: "Meni eslab qolish",
    forgotPassword: "Parolni unutdingizmi?",
    forgotTitle: "Parolni tiklash",
    forgotDesc:
      "Xavfsizlik uchun parolni markaz administratori yoki qo'llab-quvvatlash xizmati orqali yangilashingiz mumkin.",
    forgotAction: "Qo'llab-quvvatlashga qo'ng'iroq",
    close: "Yopish",
    submit: "Tizimga kirish",
    submitting: "Kirilmoqda...",
    orDivider: "yoki",
    supportBtn: `Qo'llab-quvvatlash (${SUPPORT_PHONE_DISPLAY})`,
    aboutPrefix: "Edulo haqida bilmoqchimisiz?",
    homeLink: "Bosh sahifa",
    footerText: "© 2026 Edulo · Boshqaruv tizimi",
    loginSuccess: (name) => `Xush kelibsiz, ${name}!`,
    tooManyRequests: "Juda ko'p urinish. Biroz kutib qayta urinib ko'ring.",
    invalidCreds: "Telefon raqami yoki parol noto'g'ri.",
  },
  ru: {
    welcomeTitle: "Добро пожаловать",
    welcomeDesc: "Управляйте учебным центром из одного места.",
    phoneLabel: "Номер телефона",
    phoneInvalid: "Номер телефона должен быть в формате +998 90 123 45 67",
    passwordLabel: "Пароль",
    passwordPlaceholder: "••••••••",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    rememberMe: "Запомнить меня",
    forgotPassword: "Забыли пароль?",
    forgotTitle: "Восстановление пароля",
    forgotDesc:
      "В целях безопасности сбросить пароль можно через администратора центра или службу поддержки.",
    forgotAction: "Позвонить в поддержку",
    close: "Закрыть",
    submit: "Войти",
    submitting: "Вход...",
    orDivider: "или",
    supportBtn: `Поддержка (${SUPPORT_PHONE_DISPLAY})`,
    aboutPrefix: "Хотите узнать больше об Edulo?",
    homeLink: "Главная",
    footerText: "© 2026 Edulo · Система управления",
    loginSuccess: (name) => `Добро пожаловать, ${name}!`,
    tooManyRequests: "Слишком много попыток. Попробуйте немного позже.",
    invalidCreds: "Неверный номер телефона или пароль.",
  },
  en: {
    welcomeTitle: "Welcome back",
    welcomeDesc: "Manage your education center from one place.",
    phoneLabel: "Phone number",
    phoneInvalid: "Phone number must be in +998 90 123 45 67 format",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••",
    showPassword: "Show password",
    hidePassword: "Hide password",
    rememberMe: "Keep me signed in",
    forgotPassword: "Forgot password?",
    forgotTitle: "Reset password",
    forgotDesc:
      "For security, passwords can be reset by your center administrator or our support team.",
    forgotAction: "Call support",
    close: "Close",
    submit: "Sign in",
    submitting: "Signing in...",
    orDivider: "or",
    supportBtn: `Support (${SUPPORT_PHONE_DISPLAY})`,
    aboutPrefix: "New to Edulo?",
    homeLink: "Home",
    footerText: "© 2026 Edulo · Management system",
    loginSuccess: (name) => `Welcome, ${name}!`,
    tooManyRequests: "Too many attempts. Please try again shortly.",
    invalidCreds: "Invalid phone number or password.",
  },
};

function getHomePath(role: UserRole): string {
  if (role === "teacher") return "/groups";
  if (role === "student") return "/my-profile";
  return "/dashboard";
}

function getInitialPhone(): string {
  try {
    const saved = localStorage.getItem(REMEMBERED_PHONE_KEY);
    if (saved && saved.startsWith("+998")) {
      return formatUzPhone(saved);
    }
  } catch {
    // ignore storage errors
  }
  return "+998 ";
}

function getInitialRemember(): boolean {
  try {
    return Boolean(localStorage.getItem(REMEMBERED_PHONE_KEY));
  } catch {
    return false;
  }
}

export function LoginPage() {
  const { user, login } = useAuth();
  const { lang } = useLanguage();
  const copy = COPY[lang];
  const navigate = useNavigate();

  const [phone, setPhone] = useState<string>(getInitialPhone);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState<boolean>(getInitialRemember);
  const [phoneError, setPhoneError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!forgotOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setForgotOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [forgotOpen]);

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
      const normalized = normalizeUzPhone(phone);
      const profile = await login(normalized, password);

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_PHONE_KEY, phone);
        } else {
          localStorage.removeItem(REMEMBERED_PHONE_KEY);
        }
      } catch {
        // ignore storage errors
      }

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
    <div className="app-canvas relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
      <style>{`
        .edulo-pill-input:-webkit-autofill,
        .edulo-pill-input:-webkit-autofill:hover,
        .edulo-pill-input:-webkit-autofill:focus,
        .edulo-pill-input:-webkit-autofill:active {
          -webkit-text-fill-color: #0f172a !important;
          -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
          box-shadow: 0 0 0 1000px transparent inset !important;
          background-color: transparent !important;
          caret-color: #0f172a !important;
          transition: background-color 999999s ease-in-out 0s !important;
        }
        [data-mode="dark"] .edulo-pill-input:-webkit-autofill,
        [data-mode="dark"] .edulo-pill-input:-webkit-autofill:hover,
        [data-mode="dark"] .edulo-pill-input:-webkit-autofill:focus,
        [data-mode="dark"] .edulo-pill-input:-webkit-autofill:active {
          -webkit-text-fill-color: #f8fafc !important;
          -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
          box-shadow: 0 0 0 1000px transparent inset !important;
          background-color: transparent !important;
          caret-color: #f8fafc !important;
          transition: background-color 999999s ease-in-out 0s !important;
        }
      `}</style>

      {/* Top-left brand mark */}
      <Link
        to="/"
        className="fixed left-5 top-5 z-20 flex items-center gap-2.5 sm:left-7 sm:top-6"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
          <GraduationCap className="h-5 w-5" />
        </div>
        <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-white">
          Edulo
        </span>
      </Link>

      {/* Top-right switchers */}
      <div className="fixed right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-6">
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>

      {/* Main frosted milk-glass card */}
      <div className="page-fade-in relative z-10 w-full max-w-[430px] overflow-hidden rounded-[30px] border border-white/85 bg-white/70 p-8 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:p-10 dark:border-white/[0.1] dark:bg-slate-900/65 dark:shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
        {/* Soft warm inner glow */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-amber-200/35 blur-3xl dark:bg-indigo-500/15" />

        <div className="relative z-10">
          <h1 className="text-[30px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
            {copy.welcomeTitle}
          </h1>
          <p className="mt-1.5 text-[14px] text-slate-500 dark:text-slate-400">
            {copy.welcomeDesc}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {/* Phone field */}
            <div>
              <label
                htmlFor="login-phone"
                className="mb-1.5 block text-[13px] font-medium text-slate-600 dark:text-slate-300"
              >
                {copy.phoneLabel}
              </label>
              <div
                className={`flex h-12 items-center gap-3 rounded-full border bg-white/85 px-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all dark:bg-white/[0.06] ${
                  phoneError
                    ? "border-rose-400 ring-2 ring-rose-400/20 dark:border-rose-500/70"
                    : "border-slate-200/90 focus-within:border-slate-400/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/5 dark:border-white/[0.12] dark:focus-within:border-white/30 dark:focus-within:bg-white/[0.09] dark:focus-within:ring-white/10"
                }`}
              >
                <Phone className="h-[17px] w-[17px] shrink-0 text-slate-400 dark:text-slate-500" />
                <input
                  id="login-phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => {
                    const formatted = formatUzPhone(e.target.value);
                    setPhone(formatted);
                    if (phoneError) setPhoneError("");
                  }}
                  placeholder="+998 90 123 45 67"
                  style={BARE_INPUT_STYLE}
                  className="edulo-pill-input font-num h-full w-full text-[15px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
              {phoneError && (
                <p className="mt-1.5 pl-3 text-[12px] font-medium text-rose-500 dark:text-rose-400">
                  {phoneError}
                </p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[13px] font-medium text-slate-600 dark:text-slate-300"
              >
                {copy.passwordLabel}
              </label>
              <div className="flex h-12 items-center gap-3 rounded-full border border-slate-200/90 bg-white/85 pl-4 pr-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-within:border-slate-400/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/5 dark:border-white/[0.12] dark:bg-white/[0.06] dark:focus-within:border-white/30 dark:focus-within:bg-white/[0.09] dark:focus-within:ring-white/10">
                <Lock className="h-[17px] w-[17px] shrink-0 text-slate-400 dark:text-slate-500" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  style={BARE_INPUT_STYLE}
                  className="edulo-pill-input h-full w-full text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? copy.hidePassword : copy.showPassword
                  }
                  title={showPassword ? copy.hidePassword : copy.showPassword}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-[17px] w-[17px]" />
                  ) : (
                    <Eye className="h-[17px] w-[17px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me & forgot password */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                role="checkbox"
                aria-checked={rememberMe}
                onClick={() => setRememberMe((prev) => !prev)}
                className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <span
                  className={`flex h-4.5 w-4.5 items-center justify-center rounded-md border transition-all ${
                    rememberMe
                      ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                      : "border-slate-300 bg-white/80 dark:border-white/20 dark:bg-white/[0.06]"
                  }`}
                >
                  {rememberMe && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span>{copy.rememberMe}</span>
              </button>

              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="cursor-pointer text-[13px] font-semibold text-slate-900 transition-opacity hover:opacity-70 dark:text-white"
              >
                {copy.forgotPassword}
              </button>
            </div>

            {/* Primary obsidian submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-slate-900 text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(15,23,42,0.18)] transition-all hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:shadow-[0_10px_24px_rgba(0,0,0,0.35)] dark:hover:bg-slate-100"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{copy.submitting}</span>
                </>
              ) : (
                copy.submit
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.08]" />
            <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500">
              {copy.orDivider}
            </span>
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.08]" />
          </div>

          {/* Support pill button */}
          <a
            href={SUPPORT_PHONE_HREF}
            className="font-num flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/90 bg-white/80 text-[14px] font-semibold text-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all hover:bg-white active:scale-[0.99] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.1]"
          >
            <Headphones className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <span>{copy.supportBtn}</span>
          </a>

          {/* Home link */}
          <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
            {copy.aboutPrefix}{" "}
            <Link
              to="/"
              className="font-semibold text-slate-900 transition-opacity hover:opacity-70 dark:text-white"
            >
              {copy.homeLink}
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom-left footer */}
      <footer className="fixed bottom-5 left-5 z-10 text-[12px] text-slate-500 sm:left-7 dark:text-slate-400">
        {copy.footerText}
      </footer>

      {/* Forgot password modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          onClick={() => setForgotOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-password-title"
            className="relative w-full max-w-sm rounded-[26px] border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/[0.12] dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              aria-label={copy.close}
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h2
              id="forgot-password-title"
              className="text-[18px] font-bold text-slate-900 dark:text-white"
            >
              {copy.forgotTitle}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
              {copy.forgotDesc}
            </p>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={SUPPORT_PHONE_HREF}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-slate-900 text-[14px] font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                <Headphones className="h-4 w-4" />
                <span>{copy.forgotAction}</span>
              </a>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="h-10 w-full cursor-pointer rounded-full text-[13px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
