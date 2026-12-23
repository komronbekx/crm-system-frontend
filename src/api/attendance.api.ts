import { apiClient } from "@/api/client";
import type {
  AttendanceBulkPayload,
  AttendanceRecord,
  Lesson,
  LessonCreatePayload,
} from "@/types/attendance";
import type { PaginatedResponse } from "@/types/auth";

export const attendanceApi = {
  async getLessons(
    groupId?: string,
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<Lesson>> {
    const params: Record<string, string | number> = { page };
    if (groupId) params.group_id = groupId;
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<Lesson>>("/lessons/", {
      params,
    });
    return res.data;
  },

  async createLesson(payload: LessonCreatePayload): Promise<Lesson> {
    const res = await apiClient.post<Lesson>("/lessons/", payload);
    return res.data;
  },

  async getLessonAttendance(lessonId: string): Promise<AttendanceRecord[]> {
    const res = await apiClient.get<
      AttendanceRecord[] | PaginatedResponse<AttendanceRecord>
    >(`/lessons/${lessonId}/attendance/`);
    return Array.isArray(res.data) ? res.data : res.data.results;
  },

  async saveLessonAttendance(
    lessonId: string,
    payload: AttendanceBulkPayload,
  ): Promise<AttendanceRecord[]> {
    const res = await apiClient.post<AttendanceRecord[]>(
      `/lessons/${lessonId}/attendance/`,
      payload,
    );
    return res.data;
  },
};
