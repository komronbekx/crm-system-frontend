import { AxiosError } from "axios";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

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
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">EduCRM</span>
            <p className="text-xs text-slate-400">
              O'quv markazlari boshqaruv tizimi
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
              Markazingizni tartibli va{" "}
              <span className="bg-gradient-to-r from-blue-400 to-sky-300 bg-clip-text text-transparent">
                real vaqtda
              </span>{" "}
              boshqaring
            </h1>
            <p className="max-w-md text-sm text-slate-400">
              Excel va daftarlardan voz keching. Lidlar, o'quvchilar, to'lovlar,
              xarajatlar va davomat yagona zamonaviy tizimda.
            </p>
          </div>

          <div className="space-y-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs transition-colors hover:bg-white/[0.08]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{f.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © 2026 EduCRM Platform
        </p>
      </div>

      <div className="flex items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] p-6 md:p-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 p-8 shadow-xl shadow-slate-200/60 backdrop-blur-xs">
          <div className="mb-8 space-y-2">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/25 lg:hidden">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Tizimga kirish
            </h2>
            <p className="text-sm text-slate-500">
              Telefon raqamingiz va parolingizni kiriting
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
            />

            <div className="relative">
              <Input
                id="password"
                label="Parol"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-[38px] text-slate-400 transition-colors hover:text-slate-700"
                aria-label="Parolni ko'rsatish"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={submitting}
            >
              Kirish
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
