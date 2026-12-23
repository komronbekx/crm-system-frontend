import { BookOpen, Building2, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";
import type { Course } from "@/types/academics";
import { formatUZS } from "@/utils/format";

const CARD_ACCENTS = [
  {
    bar: "from-blue-600 to-indigo-500",
    icon: "bg-blue-50 text-blue-600 ring-blue-200/60",
  },
  {
    bar: "from-emerald-500 to-teal-500",
    icon: "bg-emerald-50 text-emerald-600 ring-emerald-200/70",
  },
  {
    bar: "from-violet-600 to-purple-500",
    icon: "bg-violet-50 text-violet-600 ring-violet-200/60",
  },
  {
    bar: "from-amber-400 to-orange-500",
    icon: "bg-amber-50 text-amber-600 ring-amber-200/60",
  },
  {
    bar: "from-sky-500 to-cyan-500",
    icon: "bg-blue-50 text-blue-600 ring-blue-200/60",
  },
];

const COPY: Record<
  Lang,
  {
    title: string;
    branchSubtitle: (name: string) => string;
    allSubtitle: string;
    addBtn: string;
    emptyTitle: string;
    emptyHint: string;
    noDesc: string;
    monthlyFee: string;
    perMonth: string;
    editAria: string;
    editTitle: string;
    createTitle: string;
    modalDesc: string;
    nameLabel: string;
    namePlaceholder: string;
    branchLabel: string;
    selectBranch: string;
    descLabel: string;
    descPlaceholder: string;
    priceLabel: string;
    loadError: string;
    updatedToast: string;
    createdToast: string;
    saveError: string;
  }
> = {
  uz: {
    title: "Kurslar",
    branchSubtitle: (name) => `${name} filiali kurslari va narxlari`,
    allSubtitle: "O'quv markazidagi barcha kurslar va narxlari",
    addBtn: "Kurs qo'shish",
    emptyTitle: "Hozircha kurslar qo'shilmagan",
    emptyHint: "Yangi kurs yaratish uchun yuqoridagi tugmani bosing",
    noDesc: "Ushbu kurs uchun tavsif kiritilmagan.",
    monthlyFee: "Oylik to'lov",
    perMonth: "/ oy",
    editAria: "Kursni tahrirlash",
    editTitle: "Kursni tahrirlash",
    createTitle: "Yangi kurs qo'shish",
    modalDesc: "Kurs nomi, filial va oylik narxini kiriting",
    nameLabel: "Kurs nomi",
    namePlaceholder: "Masalan: Python Backend",
    branchLabel: "Filial",
    selectBranch: "Filialni tanlang",
    descLabel: "Tavsif (ixtiyoriy)",
    descPlaceholder: "Kurs haqida qisqacha ma'lumot",
    priceLabel: "Narxi (so'm)",
    loadError: "Kurslarni yuklashda xatolik yuz berdi.",
    updatedToast: "Kurs yangilandi!",
    createdToast: "Yangi kurs yaratildi!",
    saveError: "Kursni saqlashda xatolik yuz berdi.",
  },
  ru: {
    title: "Курсы",
    branchSubtitle: (name) => `Курсы и цены филиала ${name}`,
    allSubtitle: "Все курсы и цены учебного центра",
    addBtn: "Добавить курс",
    emptyTitle: "Курсы пока не добавлены",
    emptyHint: "Нажмите кнопку выше, чтобы создать новый курс",
    noDesc: "Описание для этого курса не добавлено.",
    monthlyFee: "Ежемесячная оплата",
    perMonth: "/ мес",
    editAria: "Редактировать курс",
    editTitle: "Редактировать курс",
    createTitle: "Добавить новый курс",
    modalDesc: "Укажите название курса, филиал и ежемесячную цену",
    nameLabel: "Название курса",
    namePlaceholder: "Например: Python Backend",
    branchLabel: "Филиал",
    selectBranch: "Выберите филиал",
    descLabel: "Описание (необязательно)",
    descPlaceholder: "Краткая информация о курсе",
    priceLabel: "Цена (сум)",
    loadError: "Ошибка загрузки курсов.",
    updatedToast: "Курс обновлён!",
    createdToast: "Новый курс создан!",
    saveError: "Ошибка при сохранении курса.",
  },
  en: {
    title: "Courses",
    branchSubtitle: (name) => `Courses and pricing for ${name}`,
    allSubtitle: "All courses and pricing across your center",
    addBtn: "Add course",
    emptyTitle: "No courses yet",
    emptyHint: "Click the button above to create a new course",
    noDesc: "No description provided for this course.",
    monthlyFee: "Monthly fee",
    perMonth: "/ mo",
    editAria: "Edit course",
    editTitle: "Edit course",
    createTitle: "Add new course",
    modalDesc: "Enter course title, branch, and monthly price",
    nameLabel: "Course title",
    namePlaceholder: "e.g. Python Backend",
    branchLabel: "Branch",
    selectBranch: "Select branch",
    descLabel: "Description (optional)",
    descPlaceholder: "Brief overview of the course",
    priceLabel: "Price (UZS)",
    loadError: "Failed to load courses.",
    updatedToast: "Course updated!",
    createdToast: "New course created!",
    saveError: "Failed to save course.",
  },
};

export function CoursesPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const copy = COPY[lang];
  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [branchId, setBranchId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await academicsApi.getCourses(
        1,
        activeBranchId ?? undefined,
      );
      setCourses(data.results);
    } catch {
      toast.error(copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, copy.loadError]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setPrice("");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setTitle(course.title);
    setDescription(course.description);
    setPrice(course.price);
    setBranchId(course.branch_id || activeBranchId || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price,
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      };
      if (editing) {
        await academicsApi.updateCourse(editing.id, payload);
        toast.success(copy.updatedToast);
      } else {
        await academicsApi.createCourse(payload);
        toast.success(copy.createdToast);
      }
      setModalOpen(false);
      await loadCourses();
    } catch {
      toast.error(copy.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {copy.title}
            </h2>
            {!loading && (
              <Badge variant="info">
                {courses.length} {t.common.pcs}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch
              ? copy.branchSubtitle(activeBranch.name)
              : copy.allSubtitle}
          </p>
        </div>
        {canEdit && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {copy.addBtn}
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="overflow-hidden p-6">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-200" />
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="mt-4 h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="mt-6 h-6 w-28 animate-pulse rounded bg-slate-200" />
            </Card>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen className="h-7 w-7" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {copy.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500">{copy.emptyHint}</p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            return (
              <Card
                key={course.id}
                className="group relative flex flex-col justify-between overflow-hidden p-6 hover:-translate-y-0.5"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accent.bar}`}
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${accent.icon}`}
                      >
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-[17px] font-bold tracking-tight text-slate-900">
                          {course.title}
                        </h3>
                        {course.branch_name && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Building2 className="h-3 w-3 shrink-0" />
                            {course.branch_name}
                          </p>
                        )}
                      </div>
                    </div>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        aria-label={copy.editAria}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-400 transition-all hover:border-slate-200 hover:bg-slate-100 hover:text-blue-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-2 min-h-[40px] text-[13.5px] leading-relaxed text-slate-500">
                    {course.description || copy.noDesc}
                  </p>
                </div>

                <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {copy.monthlyFee}
                    </p>
                    <p className="text-theme mt-0.5 text-xl font-extrabold tracking-tight tabular-nums">
                      {formatUZS(course.price)}
                    </p>
                  </div>
                  <Badge variant="default">{copy.perMonth}</Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? copy.editTitle : copy.createTitle}
        description={copy.modalDesc}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="course-title"
            label={copy.nameLabel}
            placeholder={copy.namePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="course-branch"
                className="block text-[13px] font-semibold text-slate-700"
              >
                {copy.branchLabel}
              </label>
              <select
                id="course-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
                required
              >
                <option value="">{copy.selectBranch}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label
              htmlFor="course-desc"
              className="block text-[13px] font-semibold text-slate-700"
            >
              {copy.descLabel}
            </label>
            <textarea
              id="course-desc"
              rows={3}
              placeholder={copy.descPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            />
          </div>
          <Input
            id="course-price"
            label={copy.priceLabel}
            type="number"
            min="0"
            step="1000"
            placeholder="800000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={submitting}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
