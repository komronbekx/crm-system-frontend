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
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        {loading ? (
          <Card className="space-y-4 p-6">
            <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl bg-slate-100" />
            <div className="mx-auto h-6 w-48 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
          </Card>
        ) : notFound || !info ? (
          <Card className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600">
              <GraduationCap className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Havola topilmadi
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Ushbu ro'yxatdan o'tish havolasi eskirgan yoki o'quv markazi
              vaqtincha nofaol.
            </p>
          </Card>
        ) : submitted ? (
          <Card className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Arizangiz qabul qilindi!
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              <b>{info.center_name}</b> administratorlari tez orada siz bilan
              bog'lanishadi.
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-6 w-full justify-center"
              onClick={resetForm}
            >
              Yana ariza qoldirish
            </Button>
          </Card>
        ) : (
          <Card className="relative overflow-hidden p-6 sm:p-7">
            <div className="bg-theme-gradient absolute inset-x-0 top-0 h-[3px]" />

            <div className="mb-6 text-center">
              <div className="bg-theme-gradient-br shadow-theme mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
                {info.center_name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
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
                required
              />

              {info.branches.length > 1 && (
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-semibold text-slate-700">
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
                  <label className="block text-[13px] font-semibold text-slate-700">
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
                  className="block text-[13px] font-semibold text-slate-700"
                >
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  id="apply-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Masalan: Kechki guruhda o'qimoqchiman"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
                />
              </div>

              <Button
                type="submit"
                isLoading={submitting}
                className="w-full justify-center"
              >
                <Send className="h-4 w-4" />
                Ariza qoldirish
              </Button>
            </form>
          </Card>
        )}

        <p className="text-center text-xs font-medium text-slate-400">
          Powered by Edulo
        </p>
      </div>
    </div>
  );
}
