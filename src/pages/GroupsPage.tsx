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
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { Course, Group } from "@/types/academics";
import type { UserProfile } from "@/types/auth";

interface GroupsCopy {
  title: string;
  countBadge: (n: number) => string;
  allBranches: string;
  subtitleSuffix: string;
  searchPlaceholder: string;
  addGroupBtn: string;
  emptySearch: string;
  emptySearchHint: string;
  emptyGroups: string;
  emptyGroupsHint: string;
  loadError: string;
  selectCourseTeacherError: string;
  groupUpdated: string;
  groupCreated: string;
  groupSaveError: string;
  colGroupName: string;
  colBranch: string;
  colCourse: string;
  colTeacher: string;
  colAction: string;
  viewBtn: string;
  editGroupAria: string;
  editModalTitle: string;
  createModalTitle: string;
  modalDesc: string;
  groupNameLabel: string;
  groupNamePlaceholder: string;
  branchLabel: string;
  selectBranch: string;
  courseLabel: string;
  selectCourse: string;
  teacherLabel: string;
  selectTeacher: string;
}

const COPY: Record<Lang, GroupsCopy> = {
  uz: {
    title: "Guruhlar",
    countBadge: (n) => `${n} ta`,
    allBranches: "Barcha filiallar",
    subtitleSuffix: "o'quv guruhlari, kurslar va biriktirilgan o'qituvchilar",
    searchPlaceholder: "Guruh, kurs yoki o'qituvchi...",
    addGroupBtn: "Guruh qo'shish",
    emptySearch: "Qidiruv bo'yicha guruh topilmadi",
    emptySearchHint: "Boshqa kalit so'z bilan urinib ko'ring",
    emptyGroups: "Hozircha guruhlar mavjud emas",
    emptyGroupsHint: "Yangi guruh ochish uchun yuqoridagi tugmani bosing",
    loadError: "Guruhlarni yuklashda xatolik yuz berdi.",
    selectCourseTeacherError: "Kurs va o'qituvchini tanlang.",
    groupUpdated: "Guruh yangilandi!",
    groupCreated: "Yangi guruh yaratildi!",
    groupSaveError: "Guruhni saqlashda xatolik yuz berdi.",
    colGroupName: "Guruh nomi",
    colBranch: "Filial",
    colCourse: "Kurs",
    colTeacher: "O'qituvchi",
    colAction: "Amal",
    viewBtn: "Ko'rish",
    editGroupAria: "Guruhni tahrirlash",
    editModalTitle: "Guruhni tahrirlash",
    createModalTitle: "Yangi guruh yaratish",
    modalDesc: "Guruh nomi, filial, kurs va o'qituvchini belgilang",
    groupNameLabel: "Guruh nomi",
    groupNamePlaceholder: "Masalan: Python-01",
    branchLabel: "Filial",
    selectBranch: "Filialni tanlang",
    courseLabel: "Kurs",
    selectCourse: "Kursni tanlang",
    teacherLabel: "O'qituvchi",
    selectTeacher: "O'qituvchini tanlang",
  },
  ru: {
    title: "Группы",
    countBadge: (n) => `${n}`,
    allBranches: "Все филиалы",
    subtitleSuffix: "учебные группы, курсы и закреплённые преподаватели",
    searchPlaceholder: "Группа, курс или преподаватель...",
    addGroupBtn: "Добавить группу",
    emptySearch: "По вашему запросу группы не найдены",
    emptySearchHint: "Попробуйте другое ключевое слово",
    emptyGroups: "Пока нет групп",
    emptyGroupsHint: "Нажмите кнопку выше, чтобы создать новую группу",
    loadError: "Ошибка при загрузке групп.",
    selectCourseTeacherError: "Выберите курс и преподавателя.",
    groupUpdated: "Группа обновлена!",
    groupCreated: "Новая группа создана!",
    groupSaveError: "Ошибка при сохранении группы.",
    colGroupName: "Название группы",
    colBranch: "Филиал",
    colCourse: "Курс",
    colTeacher: "Преподаватель",
    colAction: "Действие",
    viewBtn: "Открыть",
    editGroupAria: "Редактировать группу",
    editModalTitle: "Редактировать группу",
    createModalTitle: "Создать новую группу",
    modalDesc: "Укажите название, филиал, курс и преподавателя",
    groupNameLabel: "Название группы",
    groupNamePlaceholder: "Например: Python-01",
    branchLabel: "Филиал",
    selectBranch: "Выберите филиал",
    courseLabel: "Курс",
    selectCourse: "Выберите курс",
    teacherLabel: "Преподаватель",
    selectTeacher: "Выберите преподавателя",
  },
  en: {
    title: "Groups",
    countBadge: (n) => `${n}`,
    allBranches: "All branches",
    subtitleSuffix: "study groups, courses, and assigned teachers",
    searchPlaceholder: "Group, course, or teacher...",
    addGroupBtn: "Add group",
    emptySearch: "No groups match your search",
    emptySearchHint: "Try a different keyword",
    emptyGroups: "No groups yet",
    emptyGroupsHint: "Click the button above to create a new group",
    loadError: "Failed to load groups.",
    selectCourseTeacherError: "Please select a course and teacher.",
    groupUpdated: "Group updated!",
    groupCreated: "New group created!",
    groupSaveError: "Failed to save group.",
    colGroupName: "Group name",
    colBranch: "Branch",
    colCourse: "Course",
    colTeacher: "Teacher",
    colAction: "Action",
    viewBtn: "View",
    editGroupAria: "Edit group",
    editModalTitle: "Edit group",
    createModalTitle: "Create new group",
    modalDesc: "Set the group name, branch, course, and teacher",
    groupNameLabel: "Group name",
    groupNamePlaceholder: "e.g. Python-01",
    branchLabel: "Branch",
    selectBranch: "Select branch",
    courseLabel: "Course",
    selectCourse: "Select course",
    teacherLabel: "Teacher",
    selectTeacher: "Select teacher",
  },
};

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
  const { lang, t } = useLanguage();
  const c = COPY[lang];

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
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [canEdit, activeBranchId, c.loadError]);

  useEffect(() => {
    void loadData();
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
      toast.error(c.selectCourseTeacherError);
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
        toast.success(c.groupUpdated);
      } else {
        await academicsApi.createGroup(payload);
        toast.success(c.groupCreated);
      }
      setModalOpen(false);
      await loadData();
    } catch {
      toast.error(c.groupSaveError);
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
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
              {c.title}
            </h2>
            {!loading && (
              <span className="font-num inline-flex items-center rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                {c.countBadge(groups.length)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-full border border-white/80 bg-white/70 pl-10 pr-4 text-sm text-slate-900 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] outline-none backdrop-blur-xl transition-all placeholder:text-slate-400 focus:border-slate-900/35 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
            />
          </div>
          {canEdit && (
            <Button
              onClick={openCreate}
              className="w-full shrink-0 justify-center sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              {c.addGroupBtn}
            </Button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.05]"
                />
              ))}
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
                <GraduationCap className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                {normalizedQuery ? c.emptySearch : c.emptyGroups}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {normalizedQuery ? c.emptySearchHint : c.emptyGroupsHint}
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                  <th className="whitespace-nowrap px-6 py-4">
                    {c.colGroupName}
                  </th>
                  <th className="whitespace-nowrap px-6 py-4">{c.colBranch}</th>
                  <th className="whitespace-nowrap px-6 py-4">{c.colCourse}</th>
                  <th className="whitespace-nowrap px-6 py-4">
                    {c.colTeacher}
                  </th>
                  <th className="whitespace-nowrap px-6 py-4 text-right">
                    {c.colAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {filteredGroups.map((group) => (
                  <tr
                    key={group.id}
                    className="group transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <Link
                        to={`/groups/${group.id}`}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white shadow-xs dark:bg-white dark:text-slate-950">
                          {group.title.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 transition-opacity group-hover:opacity-70 dark:text-white">
                          {group.title}
                        </span>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {group.branch_name ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                          {group.branch_name}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">
                          —
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <Badge variant="default" dot>
                        {group.course_title}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.07] text-[10px] font-bold text-slate-700 dark:bg-white/[0.1] dark:text-slate-200">
                          {getInitials(group.teacher_name)}
                        </div>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {group.teacher_name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          to={`/groups/${group.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-slate-900/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-900 hover:text-white dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white dark:hover:text-slate-950"
                        >
                          {c.viewBtn}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEdit(group)}
                            aria-label={c.editGroupAria}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950"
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

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? c.editModalTitle : c.createModalTitle}
        description={c.modalDesc}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="group-title"
            label={c.groupNameLabel}
            placeholder={c.groupNamePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.branchLabel}
            </label>
            <Select
              value={branchId}
              onChange={setBranchId}
              placeholder={c.selectBranch}
              className="w-full"
              options={[
                { value: "", label: c.selectBranch },
                ...branches.map((b) => ({
                  value: b.id,
                  label: b.name,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.courseLabel}
            </label>
            <Select
              value={courseId}
              onChange={setCourseId}
              placeholder={c.selectCourse}
              className="w-full"
              options={[
                { value: "", label: c.selectCourse },
                ...courses.map((course) => ({
                  value: course.id,
                  label: course.title,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.teacherLabel}
            </label>
            <Select
              value={teacherId}
              onChange={setTeacherId}
              placeholder={c.selectTeacher}
              className="w-full"
              options={[
                { value: "", label: c.selectTeacher },
                ...teachers.map((teacher) => ({
                  value: teacher.id,
                  label: teacher.full_name,
                })),
              ]}
            />
          </div>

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
