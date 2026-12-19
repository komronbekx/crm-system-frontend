import { BookOpen, Pencil, Plus } from "lucide-react";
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
import type { Course } from "@/types/academics";
import { formatUZS } from "@/utils/format";

export function CoursesPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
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
      toast.error("Kurslarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [activeBranchId]);

  useEffect(() => {
    loadCourses();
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
        toast.success("Kurs yangilandi!");
      } else {
        await academicsApi.createCourse(payload);
        toast.success("Yangi kurs yaratildi!");
      }
      setModalOpen(false);
      await loadCourses();
    } catch {
      toast.error("Kursni saqlashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Kurslar
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch
              ? `${activeBranch.name} filiali kurslari va narxlari`
              : "O'quv markazidagi barcha kurslar va narxlari"}
          </p>
        </div>
        {canEdit && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Kurs qo'shish
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-6">
              <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="mt-4 h-6 w-28 animate-pulse rounded bg-slate-200" />
            </Card>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <BookOpen className="h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">
            Hozircha kurslar qo'shilmagan.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-slate-900">
                      {course.title}
                    </h3>
                    {course.branch_name && (
                      <Badge variant="default">{course.branch_name}</Badge>
                    )}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(course)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                  {course.description || "Tavsif kiritilmagan"}
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">Oylik narx</p>
                <p className="text-lg font-bold text-blue-600">
                  {formatUZS(course.price)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Kursni tahrirlash" : "Yangi kurs qo'shish"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="course-title"
            label="Kurs nomi"
            placeholder="Masalan: Python Backend"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="course-branch"
                className="block text-sm font-medium text-slate-700"
              >
                Filial
              </label>
              <select
                id="course-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
                required
              >
                <option value="">Filialni tanlang</option>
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
              className="block text-sm font-medium text-slate-700"
            >
              Tavsif (ixtiyoriy)
            </label>
            <textarea
              id="course-desc"
              rows={3}
              placeholder="Kurs haqida qisqacha ma'lumot"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none focus:border-blue-600"
            />
          </div>
          <Input
            id="course-price"
            label="Narxi (so'm)"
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
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submitting}>
              Saqlash
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
