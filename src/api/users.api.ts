import { apiClient } from "@/api/client";
import type { StaffCreatePayload } from "@/types/academics";
import type { PaginatedResponse, UserProfile, UserRole } from "@/types/auth";

function normalizeUser(user: UserProfile): UserProfile {
  return {
    ...user,
    role: user.role.toLowerCase() as UserRole,
  };
}

export const usersApi = {
  async getStaff(
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<UserProfile>> {
    const params: Record<string, string | number> = { page };
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<UserProfile>>(
      "/users/staff/",
      { params },
    );
    return {
      ...res.data,
      results: res.data.results.map(normalizeUser),
    };
  },

  async createStaff(payload: StaffCreatePayload): Promise<UserProfile> {
    const res = await apiClient.post<UserProfile>("/users/staff/", payload);
    return normalizeUser(res.data);
  },
};
