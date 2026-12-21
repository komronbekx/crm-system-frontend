import {
  ArrowRight,
  Building2,
  GraduationCap,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { usersApi } from "@/api/users.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import type { Course, Group } from "@/types/academics";
import type { UserProfile } from "@/types/auth";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function GroupsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const canEdit = user?.role === "director" || user?.role === "admin";

  const [groups, setGroups] = useState<Group[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Group | null>(null);
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const groupsRes = await academicsApi.getGroups(1, activeBranchId);
      setGroups(groupsRes.results);

      if (canEdit) {
        const [coursesRes, staffRes] = await Promise.all([
          academicsApi.getCourses(1, activeBranchId),
          usersApi.getStaff(),
        ]);
        setCourses(coursesRes.results);
        setTeachers(staffRes.results.filter((s) => s.role === "teacher"));
      }
    } catch {
      toast.error("Guruhlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [canEdit, activeBranchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCourseId(courses[0]?.id ?? "");
    setTeacherId(teachers[0]?.id ?? "");
    setBranchId(activeBranchId ?? branches[0]?.id ?? "");
    setModalOpen(true);
  };

  const openEdit = (group: Group) => {
    setEditing(group);
    setTitle(group.title);
    setCourseId(group.course_id);
    setTeacherId(group.teacher_id);
    setBranchId(group.branch_id ?? activeBranchId ?? "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!courseId || !teacherId) {
      toast.error("Kurs va o'qituvchini tanlang.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        course_id: courseId,
        teacher_id: teacherId,
        branch_id: branchId || null,
      };
      if (editing) {
        await academicsApi.updateGroup(editing.id, payload);
        toast.success("Guruh yangilandi!");
      } else {
        await academicsApi.createGroup(payload);
        toast.success("Yangi guruh yaratildi!");
      }
      setModalOpen(false);
      await loadData();
    } catch {
      toast.error("Guruhni saqlashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const normalizedQuery = search.trim().toLowerCase();
  const filteredGroups = normalizedQuery
    ? groups.filter(
        (g) =>
          g.title.toLowerCase().includes(normalizedQuery) ||
          g.course_title.toLowerCase().includes(normalizedQuery) ||
          g.teacher_name.toLowerCase().includes(normalizedQuery) ||
          (g.branch_name ?? "").toLowerCase().includes(normalizedQuery),
      )
    : groups;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Guruhlar
            </h2>
            {!loading && <Badge variant="info">{groups.length} ta</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            o'quv guruhlari, kurslar va biriktirilgan o'qituvchilar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Guruh, kurs yoki o'qituvchi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          {canEdit && (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Guruh qo'shish
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <GraduationCap className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {normalizedQuery
                  ? "Qidiruv bo'yicha guruh topilmadi"
                  : "Hozircha guruhlar mavjud emas"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {normalizedQuery
                  ? "Boshqa kalit so'z bilan urinib ko'ring"
                  : "Yangi guruh ochish uchun yuqoridagi tugmani bosing"}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Guruh nomi</th>
                  <th className="px-6 py-3.5">Filial</th>
                  <th className="px-6 py-3.5">Kurs</th>
                  <th className="px-6 py-3.5">O'qituvchi</th>
                  <th className="px-6 py-3.5 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGroups.map((group) => (
                  <tr
                    key={group.id}
                    className="group transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/groups/${group.id}`}
                        className="flex items-center gap-3"
                      >
                        <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                          {group.title.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                          {group.title}
                        </span>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      {group.branch_name ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-600">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          {group.branch_name}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="info" dot>
                        {group.course_title}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                          {getInitials(group.teacher_name)}
                        </div>
                        <span className="font-medium text-slate-700">
                          {group.teacher_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          to={`/groups/${group.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-600"
                        >
                          Ko'rish
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEdit(group)}
                            aria-label="Guruhni tahrirlash"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Guruhni tahrirlash" : "Yangi guruh yaratish"}
        description="Guruh nomi, filial, kurs va o'qituvchini belgilang"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="group-title"
            label="Guruh nomi"
            placeholder="Masalan: Python-01"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Filial
            </label>
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">Filialni tanlang</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Kurs
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="">Kursni tanlang</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              O'qituvchi
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="">O'qituvchini tanlang</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </div>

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
