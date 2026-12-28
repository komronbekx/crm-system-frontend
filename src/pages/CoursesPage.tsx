import { BookOpen, Building2, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";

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
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              {copy.title}
            </h2>
            {!loading && (
              <span className="font-num inline-flex items-center rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                {courses.length} {t.common.pcs}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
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

      {/* Courses Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-[26px] bg-slate-900/[0.05] dark:bg-white/[0.05]"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
            {copy.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {copy.emptyHint}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            return (
              <Card
                key={course.id}
                className="group flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${accent.icon}`}
                      >
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
                          {course.title}
                        </h3>
                        {course.branch_name && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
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
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-2 min-h-[40px] text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {course.description || copy.noDesc}
                  </p>
                </div>

                <div className="mt-5 flex items-end justify-between rounded-[20px] border border-slate-900/[0.05] bg-white/55 px-4 py-3 backdrop-blur-md dark:border-white/[0.07] dark:bg-white/[0.04]">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
                      {copy.monthlyFee}
                    </p>
                    <p className="font-num mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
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

      {/* Modal */}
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
                className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200"
              >
                {copy.branchLabel}
              </label>
              <Select
                value={branchId}
                onChange={setBranchId}
                placeholder={copy.selectBranch}
                className="w-full"
                options={[
                  { value: "", label: copy.selectBranch },
                  ...branches.map((b) => ({ value: b.id, label: b.name })),
                ]}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label
              htmlFor="course-desc"
              className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200"
            >
              {copy.descLabel}
            </label>
            <textarea
              id="course-desc"
              rows={3}
              placeholder={copy.descPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-slate-900/[0.08] bg-white/75 p-3.5 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-150 placeholder:text-slate-400 hover:bg-white focus:border-slate-900/40 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:hover:bg-white/[0.08] dark:focus:border-white/30 dark:focus:bg-white/[0.08] dark:focus:ring-white/[0.08]"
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
          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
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
