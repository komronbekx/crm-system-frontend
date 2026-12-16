import { apiClient } from "@/api/client";
import type { Course, CoursePayload } from "@/types/academics";
import type { PaginatedResponse } from "@/types/auth";

export const academicsApi = {
  async getCourses(page = 1): Promise<PaginatedResponse<Course>> {
    const res = await apiClient.get<PaginatedResponse<Course>>("/courses/", {
      params: { page },
    });
    return res.data;
  },

  async createCourse(payload: CoursePayload): Promise<Course> {
    const res = await apiClient.post<Course>("/courses/", payload);
    return res.data;
  },

  async updateCourse(id: string, payload: Partial<CoursePayload>): Promise<Course> {
    const res = await apiClient.patch<Course>(`/courses/${id}/`, payload);
    return res.data;
  },
};
