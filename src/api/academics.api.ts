import { apiClient } from "@/api/client";
import type {
  Course,
  CoursePayload,
  Enrollment,
  EnrollmentCreatePayload,
  EnrollmentStatus,
  EnrollmentUpdatePayload,
  Group,
  GroupPayload,
  Student,
  StudentPayload,
} from "@/types/academics";
import type { PaginatedResponse } from "@/types/auth";
import type { StudentProfile } from "@/types/studentProfile";
import type { GroupDetail } from "@/types/groupDetail";

export interface StudentImportError {
  row: number;
  error: string;
}

export interface StudentImportResult {
  created_count: number;
  skipped_duplicates: number;
  errors: StudentImportError[];
}

export function triggerBlobDownload(data: Blob, filename: string): void {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const academicsApi = {
  async getCourses(
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<Course>> {
    const params: Record<string, string | number> = { page };
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<Course>>("/courses/", {
      params,
    });
    return res.data;
  },

  async createCourse(payload: CoursePayload): Promise<Course> {
    const res = await apiClient.post<Course>("/courses/", payload);
    return res.data;
  },

  async updateCourse(
    id: string,
    payload: Partial<CoursePayload>,
  ): Promise<Course> {
    const res = await apiClient.patch<Course>(`/courses/${id}/`, payload);
    return res.data;
  },

  async getGroups(
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<Group>> {
    const params: Record<string, string | number> = { page };
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<Group>>("/groups/", {
      params,
    });
    return res.data;
  },

  async createGroup(payload: GroupPayload): Promise<Group> {
    const res = await apiClient.post<Group>("/groups/", payload);
    return res.data;
  },

  async updateGroup(
    id: string,
    payload: Partial<GroupPayload>,
  ): Promise<Group> {
    const res = await apiClient.patch<Group>(`/groups/${id}/`, payload);
    return res.data;
  },

  async getStudents(
    search = "",
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<Student>> {
    const params: Record<string, string | number> = { page };
    if (search.trim()) params.search = search.trim();
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<Student>>("/students/", {
      params,
    });
    return res.data;
  },

  async createStudent(payload: StudentPayload): Promise<Student> {
    const res = await apiClient.post<Student>("/students/", payload);
    return res.data;
  },

  async updateStudent(
    id: string,
    payload: Partial<StudentPayload>,
  ): Promise<Student> {
    const res = await apiClient.patch<Student>(`/students/${id}/`, payload);
    return res.data;
  },

  async exportStudents(search = "", branchId?: string | null): Promise<void> {
    const params: Record<string, string> = {};
    if (search.trim()) params.search = search.trim();
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<Blob>("/students/export/", {
      params,
      responseType: "blob",
    });
    triggerBlobDownload(res.data, "edulo-students.xlsx");
  },

  async downloadStudentsTemplate(): Promise<void> {
    const res = await apiClient.get<Blob>("/students/import/template/", {
      responseType: "blob",
    });
    triggerBlobDownload(res.data, "edulo-students-template.xlsx");
  },

  async importStudents(
    file: File,
    branchId?: string | null,
  ): Promise<StudentImportResult> {
    const formData = new FormData();
    formData.append("file", file);
    if (branchId) formData.append("branch_id", branchId);
    const res = await apiClient.post<StudentImportResult>(
      "/students/import/",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return res.data;
  },

  async getStudentProfile(studentId: string): Promise<StudentProfile> {
    const res = await apiClient.get<StudentProfile>(
      `/students/${studentId}/profile/`,
    );
    return res.data;
  },

  async getMyStudentProfile(): Promise<StudentProfile> {
    const res = await apiClient.get<StudentProfile>("/students/me/profile/");
    return res.data;
  },

  async createStudentAccount(
    studentId: string,
    password: string,
  ): Promise<{ user_id: string; phone_number: string; full_name: string }> {
    const res = await apiClient.post(`/students/${studentId}/account/`, {
      password,
    });
    return res.data;
  },

  async getEnrollments(filters?: {
    group_id?: string;
    student_id?: string;
    status?: EnrollmentStatus;
    branch_id?: string;
  }): Promise<PaginatedResponse<Enrollment>> {
    const res = await apiClient.get<PaginatedResponse<Enrollment>>(
      "/enrollments/",
      {
        params: filters,
      },
    );
    return res.data;
  },

  async createEnrollment(
    payload: EnrollmentCreatePayload,
  ): Promise<Enrollment> {
    const res = await apiClient.post<Enrollment>("/enrollments/", payload);
    return res.data;
  },

  async updateEnrollment(
    id: string,
    payload: EnrollmentUpdatePayload,
  ): Promise<Enrollment> {
    const res = await apiClient.patch<Enrollment>(
      `/enrollments/${id}/`,
      payload,
    );
    return res.data;
  },

  async getGroupDetail(groupId: string): Promise<GroupDetail> {
    const res = await apiClient.get<GroupDetail>(`/groups/${groupId}/detail/`);
    return res.data;
  },
};
