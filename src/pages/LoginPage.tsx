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

import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types/auth";

const FEATURES = [
  {
    icon: TrendingUp,
    title: "Real-vaqt moliya va sof foyda",
    desc: "To'lovlar, xarajatlar, chegirmalar va qarzdorlar bitta tizimda.",
  },
  {
    icon: CheckCircle2,
    title: "Aqlli davomat va avto jadval",
    desc: "Haftalik jadval, 1-klikli yo'qlama va o'quvchi portali.",
  },
  {
    icon: ShieldCheck,
    title: "Ko'p filial va rol nazorati",
    desc: "Direktor, admin, buxgalter, o'qituvchi va o'quvchi kabinetlari.",
  },
];

function getHomePath(role: UserRole): string {
  if (role === "teacher") return "/groups";
  if (role === "student") return "/my-profile";
  return "/";
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState("+998");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\+998\d{9}$/.test(phone)) {
      setPhoneError("Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak");
      return;
    }
    setPhoneError("");
    setSubmitting(true);

    try {
      const profile = await login(phone, password);
      toast.success(`Xush kelibsiz, ${profile.full_name}!`);
      navigate(getHomePath(profile.role), { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError;
      if (axiosErr.response?.status === 429) {
        toast.error("Juda ko'p urinish. Biroz kutib qayta urinib ko'ring.");
      } else {
        toast.error("Telefon raqami yoki parol noto'g'ri.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-canvas relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6 lg:p-10">
      {/* Yumshoq fon nurlari */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-theme-gradient opacity-15 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full bg-theme-gradient opacity-15 blur-3xl" />

      {/* Yuqori o'ng burchakda mavzu almashtirgich */}
      <div className="fixed right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeSwitcher />
      </div>

      {/* Asosiy markaziy karta */}
      <div className="page-fade-in relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-300/40 lg:grid-cols-12">
        {/* Chap panel: Brand + imkoniyatlar */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-theme-gradient-br p-10 text-white lg:col-span-6 lg:flex">
          {/* Dekorativ naqsh */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:22px_22px] opacity-40" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-black/15 blur-2xl" />

          {/* Logo */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg backdrop-blur-md">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">EduCRM</span>
              <p className="text-xs text-white/75">
                O'quv markazlari boshqaruv tizimi
              </p>
            </div>
          </div>

          {/* Sarlavha va imkoniyatlar */}
          <div className="relative z-10 my-10 space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Yagona SaaS platforma
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
                Markazingizni tartibli va real vaqtda boshqaring
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-white/80">
                Excel va daftarlardan voz keching. Lidlar, o'quvchilar,
                to'lovlar, xarajatlar va davomat bitta zamonaviy tizimda.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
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
            © 2026 EduCRM Platform
          </p>
        </div>

        {/* O'ng panel: Kirish formasi */}
        <div className="flex flex-col justify-center bg-white p-7 sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mx-auto w-full max-w-sm">
            {/* Mobil logo */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-theme-gradient text-white shadow-theme">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  EduCRM
                </span>
                <p className="text-xs text-slate-500">
                  O'quv markazlari boshqaruv tizimi
                </p>
              </div>
            </div>

            <div className="mb-8 space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Xush kelibsiz
              </h2>
              <p className="text-sm text-slate-500">
                Davom etish uchun telefon raqami va parolingizni kiriting
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="phone"
                label="Telefon raqami"
                placeholder="+998901234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={phoneError}
                className="tabular-nums"
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Parol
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
                    aria-label="Parolni ko'rsatish"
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
                Tizimga kirish
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">
              Kirish ma'lumotlari bo'lmasa, markaz ma'muriyatiga murojaat qiling
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
