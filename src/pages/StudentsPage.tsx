import { AxiosError } from "axios";
import {
  Building2,
  Pencil,
  Phone,
  Plus,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import {
  ENROLLMENT_STATUS_LABELS,
  type Enrollment,
  type EnrollmentStatus,
  type Group,
  type Student,
} from "@/types/academics";

const STATUS_BADGE: Record<
  EnrollmentStatus,
  "success" | "warning" | "default"
> = {
  active: "success",
  frozen: "warning",
  left: "default",
};

const STATUS_DOT: Record<EnrollmentStatus, string> = {
  active: "bg-emerald-500",
  frozen: "bg-amber-500",
  left: "bg-slate-400",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function StudentsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [students, setStudents] = useState<Student[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Student modal state
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [branchId, setBranchId] = useState("");
  const [submittingStudent, setSubmittingStudent] = useState(false);

  // Enroll modal state
  const [enrollStudent, setEnrollStudent] = useState<Student | null>(null);
  const [groupId, setGroupId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [discountNote, setDiscountNote] = useState("");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [submittingEnroll, setSubmittingEnroll] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [studentsRes, enrollmentsRes, groupsRes] = await Promise.all([
        academicsApi.getStudents(search, 1, branchParam),
        academicsApi.getEnrollments({ branch_id: branchParam }),
        academicsApi.getGroups(1, branchParam),
      ]);
      setStudents(studentsRes.results);
      setEnrollments(enrollmentsRes.results);
      setGroups(groupsRes.results);
    } catch {
      toast.error("O'quvchilar ma'lumotini yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [search, activeBranchId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const openCreateStudent = () => {
    setEditingStudent(null);
    setFullName("");
    setPhone("+998");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setStudentModalOpen(true);
  };

  const openEditStudent = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.full_name);
    setPhone(student.phone_number);
    setBranchId(student.branch_id || activeBranchId || "");
    setStudentModalOpen(true);
  };

  const handleSaveStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\+998\d{9}$/.test(phone)) {
      toast.error("Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak.");
      return;
    }
    setSubmittingStudent(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        phone_number: phone,
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      };
      if (editingStudent) {
        await academicsApi.updateStudent(editingStudent.id, payload);
        toast.success("O'quvchi ma'lumotlari yangilandi!");
      } else {
        await academicsApi.createStudent(payload);
        toast.success("Yangi o'quvchi qo'shildi!");
      }
      setStudentModalOpen(false);
      await loadAll();
    } catch {
      toast.error("O'quvchini saqlashda xatolik yuz berdi.");
    } finally {
      setSubmittingStudent(false);
    }
  };

  const openEnrollModal = (student: Student) => {
    setEnrollStudent(student);
    setGroupId(groups[0]?.id ?? "");
    setDiscount("0");
    setDiscountNote("");
    setStartDate(new Date().toISOString().slice(0, 10));
  };

  const handleEnrollSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!enrollStudent || !groupId) return;
    setSubmittingEnroll(true);
    try {
      await academicsApi.createEnrollment({
        student_id: enrollStudent.id,
        group_id: groupId,
        discount: discount || "0",
        discount_note: discountNote.trim(),
        start_date: startDate,
      });
      toast.success(`${enrollStudent.full_name} guruhga yozildi!`);
      setEnrollStudent(null);
      await loadAll();
    } catch (err) {
      const axiosErr = err as AxiosError<
        Record<string, string[] | string> | string[]
      >;
      const data = axiosErr.response?.data;
      if (Array.isArray(data) && data.length > 0) {
        toast.error(String(data[0]));
      } else if (data && typeof data === "object") {
        const firstVal = Object.values(data)[0];
        toast.error(
          Array.isArray(firstVal) ? String(firstVal[0]) : String(firstVal),
        );
      } else {
        toast.error("Guruhga yozishda xatolik yuz berdi.");
      }
    } finally {
      setSubmittingEnroll(false);
    }
  };

  const handleStatusChange = async (
    enrollmentId: string,
    status: EnrollmentStatus,
  ) => {
    try {
      await academicsApi.updateEnrollment(enrollmentId, { status });
      toast.success("Holat yangilandi!");
      await loadAll();
    } catch {
      toast.error("Holatni o'zgartirishda xatolik.");
    }
  };

  const activeEnrollmentsCount = enrollments.filter(
    (e) => e.status === "active",
  ).length;
  const studentsWithoutGroup = students.filter(
    (s) => !enrollments.some((e) => e.student_id === s.id),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              O'quvchilar
            </h2>
            {!loading && <Badge variant="info">{students.length} ta</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            o'quvchilarni boshqarish va tezkor guruhga yozish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Ism yoki telefon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          {canEdit && (
            <Button onClick={openCreateStudent}>
              <Plus className="h-4 w-4" />
              O'quvchi qo'shish
            </Button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Jami o'quvchi
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {students.length} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Faol yozilish
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600">
            {activeEnrollmentsCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Guruhsiz
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-amber-600">
            {studentsWithoutGroup} ta
          </p>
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
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Users className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                O'quvchilar topilmadi
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">F.I.O</th>
                  <th className="px-6 py-3.5">Telefon</th>
                  <th className="px-6 py-3.5">Filial</th>
                  <th className="px-6 py-3.5">Guruhlari</th>
                  {canEdit && (
                    <th className="px-6 py-3.5 text-right">Amallar</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const studentEnrollments = enrollments.filter(
                    (e) => e.student_id === student.id,
                  );
                  return (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <Link
                          to={`/students/${student.id}`}
                          className="flex items-center gap-3"
                        >
                          <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                            {getInitials(student.full_name)}
                          </div>
                          <span className="font-semibold text-slate-900 transition-colors hover:text-blue-600">
                            {student.full_name}
                          </span>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={`tel:${student.phone_number}`}
                          className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-blue-600"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {student.phone_number}
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        {student.branch_name ? (
                          <Badge variant="default">
                            <Building2 className="h-3 w-3" />
                            {student.branch_name}
                          </Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {studentEnrollments.length === 0 ? (
                          <span className="text-xs font-medium text-slate-400">
                            {activeBranch ? "Bu filialda guruhsiz" : "Guruhsiz"}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {studentEnrollments.map((enr) => (
                              <div
                                key={enr.id}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-1 text-xs"
                              >
                                <span
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[enr.status]}`}
                                />
                                <Link
                                  to={`/groups/${enr.group_id}`}
                                  className="font-semibold text-slate-800 transition-colors hover:text-blue-600"
                                >
                                  {enr.group_title}
                                  {!activeBranchId && enr.branch_name
                                    ? ` (${enr.branch_name})`
                                    : ""}
                                </Link>
                                {canEdit ? (
                                  <select
                                    value={enr.status}
                                    onChange={(e) =>
                                      handleStatusChange(
                                        enr.id,
                                        e.target.value as EnrollmentStatus,
                                      )
                                    }
                                    className="cursor-pointer bg-transparent text-[11px] font-bold text-blue-600 outline-none"
                                  >
                                    <option value="active">Faol</option>
                                    <option value="frozen">Muzlatilgan</option>
                                    <option value="left">Ketgan</option>
                                  </select>
                                ) : (
                                  <Badge variant={STATUS_BADGE[enr.status]}>
                                    {ENROLLMENT_STATUS_LABELS[enr.status]}
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      {canEdit && (
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openEnrollModal(student)}
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Guruhga yozish
                            </Button>
                            <button
                              type="button"
                              onClick={() => openEditStudent(student)}
                              aria-label="O'quvchini tahrirlash"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Create / Edit Student Modal */}
      <Modal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        title={
          editingStudent ? "O'quvchini tahrirlash" : "Yangi o'quvchi qo'shish"
        }
        description="O'quvchining asosiy ma'lumotlarini kiriting"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <Input
            id="student-name"
            label="F.I.O"
            placeholder="Masalan: Ali Valiyev"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="student-phone"
            label="Telefon raqami"
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="student-branch"
                className="block text-[13px] font-semibold text-slate-700"
              >
                Filial
              </label>
              <select
                id="student-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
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
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStudentModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingStudent}>
              Saqlash
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Enroll Modal */}
      <Modal
        open={enrollStudent !== null}
        onClose={() => setEnrollStudent(null)}
        title="Guruhga yozish"
        description={
          enrollStudent ? `O'quvchi: ${enrollStudent.full_name}` : ""
        }
      >
        <form onSubmit={handleEnrollSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Guruh
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="">Guruhni tanlang</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.course_title})
                  {!activeBranchId && g.branch_name
                    ? ` — ${g.branch_name}`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="enroll-discount"
            label="Chegirma (so'm)"
            type="number"
            min="0"
            step="1000"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />

          <Input
            id="enroll-note"
            label="Chegirma izohi (ixtiyoriy)"
            placeholder="Masalan: A'lochi chegirmasi"
            value={discountNote}
            onChange={(e) => setDiscountNote(e.target.value)}
          />

          <Input
            id="enroll-date"
            label="Boshlanish sanasi"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEnrollStudent(null)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingEnroll}>
              Yozish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
