import { apiClient } from "@/api/client";
import type { PaginatedResponse } from "@/types/auth";
import type {
  Branch,
  BranchCreatePayload,
  BranchUpdatePayload,
} from "@/types/branches";

export const branchesApi = {
  async getBranches(isActive?: boolean): Promise<Branch[]> {
    const params: Record<string, boolean> = {};
    if (isActive !== undefined) params.is_active = isActive;

    const res = await apiClient.get<Branch[] | PaginatedResponse<Branch>>(
      "/branches/",
      { params },
    );
    return Array.isArray(res.data) ? res.data : res.data.results;
  },

  async createBranch(payload: BranchCreatePayload): Promise<Branch> {
    const res = await apiClient.post<Branch>("/branches/", payload);
    return res.data;
  },

  async updateBranch(
    branchId: string,
    payload: BranchUpdatePayload,
  ): Promise<Branch> {
    const res = await apiClient.patch<Branch>(
      `/branches/${branchId}/`,
      payload,
    );
    return res.data;
  },
};
