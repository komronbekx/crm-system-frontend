import { AxiosError } from "axios";
import { Pencil, Plus, Search, UserPlus, Users } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            O'quvchilar
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            o'quvchilarni boshqarish va tezkor guruhga yozish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Ism yoki telefon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-600"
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

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <Users className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                O'quvchilar topilmadi.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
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
                    <tr key={student.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4">
                        <Link
                          to={`/students/${student.id}`}
                          className="font-semibold text-slate-900 transition-colors hover:text-blue-600 hover:underline"
                        >
                          {student.full_name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {student.phone_number}
                      </td>
                      <td className="px-6 py-4">
                        {student.branch_name ? (
                          <Badge variant="default">{student.branch_name}</Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {studentEnrollments.length === 0 ? (
                          <span className="text-xs text-slate-400">
                            {activeBranch ? "Bu filialda guruhsiz" : "Guruhsiz"}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {studentEnrollments.map((enr) => (
                              <div
                                key={enr.id}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                              >
                                <span className="font-medium text-slate-800">
                                  {enr.group_title}
                                  {!activeBranchId && enr.branch_name
                                    ? ` (${enr.branch_name})`
                                    : ""}
                                </span>
                                {canEdit ? (
                                  <select
                                    value={enr.status}
                                    onChange={(e) =>
                                      handleStatusChange(
                                        enr.id,
                                        e.target.value as EnrollmentStatus,
                                      )
                                    }
                                    className="cursor-pointer bg-transparent text-xs font-semibold text-blue-600 outline-none"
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
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                            >
                              <Pencil className="h-4 w-4" />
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
                className="block text-sm font-medium text-slate-700"
              >
                Filial
              </label>
              <select
                id="student-branch"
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
            <label className="block text-sm font-medium text-slate-700">
              Guruh
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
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
