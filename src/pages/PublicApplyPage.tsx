import { AxiosError } from "axios";
import { CheckCircle2, GraduationCap, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface PublicCourse {
  id: string;
  title: string;
  price: string;
}

interface PublicBranch {
  id: string;
  name: string;
}

interface PublicCenterInfo {
  center_name: string;
  courses: PublicCourse[];
  branches: PublicBranch[];
}

export function PublicApplyPage() {
  const { apiKey = "" } = useParams<{ apiKey: string }>();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [info, setInfo] = useState<PublicCenterInfo | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [courseId, setCourseId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!apiKey) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    apiClient
      .get<PublicCenterInfo>(`/leads/public/${apiKey}/`)
      .then((res) => {
        setInfo(res.data);
        if (res.data.branches.length === 1) {
          setBranchId(res.data.branches[0].id);
        }
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [apiKey]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      toast.error("Ismingiz va telefon raqamingizni kiriting.");
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post(`/leads/public/${apiKey}/`, {
        full_name: fullName.trim(),
        phone_number: phone.trim(),
        course_id: courseId || null,
        branch_id: branchId || null,
        note: note.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      toast.error(
        axiosErr.response?.data?.detail ||
          "Arizani yuborishda xatolik yuz berdi.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFullName("");
    setPhone("+998");
    setCourseId("");
    setNote("");
    setSubmitted(false);
  };

  return (
    <div className="app-canvas relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Subtle ambient glows */}
      <div className="bg-theme-gradient pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full opacity-12 blur-[110px]" />
      <div className="bg-theme-gradient pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full opacity-12 blur-[110px]" />

      <div className="page-fade-in relative z-10 w-full max-w-md space-y-5">
        {loading ? (
          <Card className="glass-card space-y-4 rounded-[28px] p-6 sm:p-7">
            <div className="mx-auto h-14 w-14 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/[0.08]" />
            <div className="mx-auto h-6 w-48 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/[0.08]" />
            <div className="h-11 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]" />
            <div className="h-11 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/[0.06]" />
          </Card>
        ) : notFound || !info ? (
          <Card className="glass-card rounded-[28px] p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/12 text-rose-600 ring-1 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-400">
              <GraduationCap className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Havola topilmadi
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Ushbu ro'yxatdan o'tish havolasi eskirgan yoki o'quv markazi
              vaqtincha nofaol.
            </p>
          </Card>
        ) : submitted ? (
          <Card className="glass-card rounded-[28px] p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Arizangiz qabul qilindi!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              <b className="font-semibold text-slate-800 dark:text-slate-200">
                {info.center_name}
              </b>{" "}
              administratorlari tez orada siz bilan bog'lanishadi.
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-6 w-full justify-center rounded-full"
              onClick={resetForm}
            >
              Yana ariza qoldirish
            </Button>
          </Card>
        ) : (
          <Card className="glass-card rounded-[28px] p-6 sm:p-8">
            <div className="mb-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-900/15 dark:bg-white dark:text-slate-950 dark:shadow-black/30">
                <GraduationCap className="h-6.5 w-6.5" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {info.center_name}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Kursga yozilish uchun ma'lumotlaringizni qoldiring
              </p>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <Input
                id="apply-name"
                label="Ism va familiya"
                placeholder="Masalan: Ali Valiyev"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <Input
                id="apply-phone"
                label="Telefon raqam"
                type="tel"
                placeholder="+998 90 123 45 67"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="tabular-nums"
                required
              />

              {info.branches.length > 1 && (
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                    Filial
                  </label>
                  <Select
                    value={branchId}
                    onChange={setBranchId}
                    placeholder="Filialni tanlang"
                    className="w-full"
                    options={[
                      { value: "", label: "Filialni tanlang" },
                      ...info.branches.map((b) => ({
                        value: b.id,
                        label: b.name,
                      })),
                    ]}
                  />
                </div>
              )}

              {info.courses.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                    Qiziqqan kurs
                  </label>
                  <Select
                    value={courseId}
                    onChange={setCourseId}
                    placeholder="Kursni tanlang"
                    className="w-full"
                    options={[
                      { value: "", label: "Kursni tanlang" },
                      ...info.courses.map((c) => ({
                        value: c.id,
                        label: c.title,
                      })),
                    ]}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="apply-note"
                  className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300"
                >
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  id="apply-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Masalan: Kechki guruhda o'qimoqchiman"
                  className="w-full resize-none rounded-2xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
                />
              </div>

              <Button
                type="submit"
                isLoading={submitting}
                className="mt-1 w-full justify-center rounded-full"
              >
                <Send className="h-4 w-4" />
                Ariza qoldirish
              </Button>
            </form>
          </Card>
        )}

        <p className="text-center text-xs font-medium text-slate-400 dark:text-slate-500">
          Powered by Edulo
        </p>
      </div>
    </div>
  );
}
