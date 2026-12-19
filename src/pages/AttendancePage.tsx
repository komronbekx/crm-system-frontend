import { AxiosError } from "axios";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Save,
  Users,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { attendanceApi } from "@/api/attendance.api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import type { Enrollment, Group } from "@/types/academics";
import type { AttendanceStatus, Lesson } from "@/types/attendance";

function getLocalToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function extractErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<unknown>;
  const data = axiosErr.response?.data;

  const format = (val: unknown): string => {
    if (typeof val === "string") return val;
    if (Array.isArray(val) && val.length > 0) return format(val[0]);
    if (val && typeof val === "object") {
      const [k, v] = Object.entries(val as Record<string, unknown>)[0] ?? [];
      if (k && v !== undefined) return `${k}: ${format(v)}`;
    }
    return fallback;
  };

  return data ? format(data) : fallback;
}

export function AttendancePage() {
  const { user } = useAuth();
  const { activeBranchId, activeBranch } = useBranch();
  const canEdit =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "teacher";
  const isTeacher = user?.role === "teacher";

  const [groups, setGroups] = useState<Group[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [groupFilter, setGroupFilter] = useState("");
  const [loadingLessons, setLoadingLessons] = useState(true);

  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    {},
  );
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Create lesson modal
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonGroupId, setLessonGroupId] = useState("");
  const [lessonDate, setLessonDate] = useState(getLocalToday);
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [submittingLesson, setSubmittingLesson] = useState(false);

  const todayStr = getLocalToday();
  const isLockedForTeacher =
    isTeacher &&
    selectedLesson !== null &&
    selectedLesson.lesson_date !== todayStr;
  const canEditSelectedLesson = canEdit && !isLockedForTeacher;

  // Filial o'zgarganda guruh filtrini tozalash
  useEffect(() => {
    setGroupFilter("");
  }, [activeBranchId]);

  const loadLessons = useCallback(async () => {
    setLoadingLessons(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [groupsRes, lessonsRes] = await Promise.all([
        academicsApi.getGroups(1, branchParam),
        attendanceApi.getLessons(groupFilter || undefined, 1, branchParam),
      ]);
      setGroups(groupsRes.results);
      setLessons(lessonsRes.results);
      if (lessonsRes.results.length > 0) {
        setSelectedLesson((prev) =>
          prev && lessonsRes.results.some((l) => l.id === prev.id)
            ? prev
            : lessonsRes.results[0],
        );
      } else {
        setSelectedLesson(null);
      }
    } catch {
      toast.error("Darslar ro'yxatini yuklashda xatolik yuz berdi.");
    } finally {
      setLoadingLessons(false);
    }
  }, [groupFilter, activeBranchId]);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  const loadAttendanceForLesson = useCallback(async (lesson: Lesson) => {
    setLoadingAttendance(true);
    try {
      const [enrollmentsRes, records] = await Promise.all([
        academicsApi.getEnrollments({
          group_id: lesson.group_id,
          status: "active",
        }),
        attendanceApi.getLessonAttendance(lesson.id),
      ]);
      setEnrollments(enrollmentsRes.results);

      const initialMap: Record<string, AttendanceStatus> = {};
      for (const enr of enrollmentsRes.results) {
        initialMap[enr.student_id] = "present";
      }
      for (const rec of records) {
        initialMap[rec.student_id] = rec.status;
      }
      setStatusMap(initialMap);
    } catch {
      toast.error("Davomat ma'lumotlarini yuklashda xatolik.");
    } finally {
      setLoadingAttendance(false);
    }
  }, []);

  useEffect(() => {
    if (selectedLesson) {
      loadAttendanceForLesson(selectedLesson);
    } else {
      setEnrollments([]);
      setStatusMap({});
    }
  }, [selectedLesson, loadAttendanceForLesson]);

  const openLessonModal = () => {
    setLessonGroupId(groupFilter || groups[0]?.id || "");
    setLessonDate(getLocalToday());
    setStartTime("14:00");
    setEndTime("16:00");
    setLessonModalOpen(true);
  };

  const handleCreateLesson = async (e: FormEvent) => {
    e.preventDefault();
    if (!lessonGroupId || !lessonDate || !startTime || !endTime) {
      toast.error("Barcha maydonlarni to'ldiring.");
      return;
    }
    setSubmittingLesson(true);
    try {
      const created = await attendanceApi.createLesson({
        group_id: lessonGroupId,
        lesson_date: lessonDate,
        start_time: startTime,
        end_time: endTime,
      });
      toast.success("Yangi dars yaratildi!");
      setLessonModalOpen(false);
      await loadLessons();
      setSelectedLesson(created);
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "Dars yaratishda xatolik yuz berdi."),
      );
    } finally {
      setSubmittingLesson(false);
    }
  };

  const handleSaveAttendance = async () => {
    if (!selectedLesson || enrollments.length === 0 || !canEditSelectedLesson) {
      return;
    }
    setSavingAttendance(true);
    try {
      const items = enrollments.map((enr) => ({
        student_id: enr.student_id,
        status: statusMap[enr.student_id] ?? "present",
      }));
      await attendanceApi.saveLessonAttendance(selectedLesson.id, { items });
      toast.success("Davomat muvaffaqiyatli saqlandi!");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Davomatni saqlashda xatolik."));
    } finally {
      setSavingAttendance(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Davomat
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch
              ? `${activeBranch.name} filiali bo'yicha darslar va davomat`
              : "Darslarni yaratish va o'quvchilar davomatini belgilash"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-600"
          >
            <option value="">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          {canEdit && (
            <Button onClick={openLessonModal}>
              <Plus className="h-4 w-4" />
              Yangi dars
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Lessons List */}
        <Card className="p-4 lg:col-span-4">
          <h3 className="mb-3 px-2 text-sm font-semibold text-slate-700">
            Darslar ({lessons.length})
          </h3>
          {loadingLessons ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : lessons.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Calendar className="h-9 w-9 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                Hozircha darslar yo'q.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {lessons.map((lesson) => {
                const isSelected = selectedLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLesson(lesson)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/70"
                        : "border-slate-100 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        {lesson.group_title}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {lesson.lesson_date}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {lesson.start_time.slice(0, 5)} –{" "}
                      {lesson.end_time.slice(0, 5)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Attendance Sheet */}
        <Card className="overflow-hidden lg:col-span-8">
          {!selectedLesson ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Users className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                Davomat belgilash uchun chapdan darsni tanlang yoki yangi dars
                yarating.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {selectedLesson.group_title} — {selectedLesson.lesson_date}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Vaqt: {selectedLesson.start_time.slice(0, 5)} –{" "}
                    {selectedLesson.end_time.slice(0, 5)}
                  </p>
                  {isLockedForTeacher && (
                    <p className="mt-1 text-xs font-medium text-amber-600">
                      O'tgan yoki kelajakdagi dars davomatini faqat
                      Direktor/Admin o'zgartirishi mumkin.
                    </p>
                  )}
                </div>

                {canEditSelectedLesson && enrollments.length > 0 && (
                  <Button
                    onClick={handleSaveAttendance}
                    isLoading={savingAttendance}
                  >
                    <Save className="h-4 w-4" />
                    Davomatni saqlash
                  </Button>
                )}
              </div>

              {loadingAttendance ? (
                <div className="space-y-3 p-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-12 animate-pulse rounded-lg bg-slate-100"
                    />
                  ))}
                </div>
              ) : enrollments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <Users className="h-10 w-10 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-500">
                    Ushbu guruhda faol o'quvchilar mavjud emas.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {enrollments.map((enr) => {
                    const currentStatus =
                      statusMap[enr.student_id] ?? "present";
                    return (
                      <div
                        key={enr.id}
                        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="font-medium text-slate-900">
                          {enr.student_name}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={!canEditSelectedLesson}
                            onClick={() =>
                              setStatusMap((prev) => ({
                                ...prev,
                                [enr.student_id]: "present",
                              }))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              currentStatus === "present"
                                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Keldi
                          </button>

                          <button
                            type="button"
                            disabled={!canEditSelectedLesson}
                            onClick={() =>
                              setStatusMap((prev) => ({
                                ...prev,
                                [enr.student_id]: "absent_excused",
                              }))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              currentStatus === "absent_excused"
                                ? "border-amber-500 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5" />
                            Sababli
                          </button>

                          <button
                            type="button"
                            disabled={!canEditSelectedLesson}
                            onClick={() =>
                              setStatusMap((prev) => ({
                                ...prev,
                                [enr.student_id]: "absent_unexcused",
                              }))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              currentStatus === "absent_unexcused"
                                ? "border-rose-500 bg-rose-50 text-rose-700"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Sababsiz
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Create Lesson Modal */}
      <Modal
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        title="Yangi dars yaratish"
      >
        <form onSubmit={handleCreateLesson} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Guruh
            </label>
            <select
              value={lessonGroupId}
              onChange={(e) => setLessonGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              required
            >
              <option value="">Guruhni tanlang</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.course_title})
                </option>
              ))}
            </select>
          </div>

          <Input
            id="lesson-date"
            label="Dars sanasi"
            type="date"
            value={lessonDate}
            onChange={(e) => setLessonDate(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="lesson-start"
              label="Boshlanish vaqti"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
            <Input
              id="lesson-end"
              label="Tugash vaqti"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLessonModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingLesson}>
              Yaratish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
