import { apiClient } from "@/api/client";
import type {
  Lead,
  LeadConvertPayload,
  LeadPayload,
  LeadStatus,
} from "@/types/leads";

export const leadsApi = {
  async getLeads(filters?: {
    branch_id?: string | null;
    status?: LeadStatus;
    search?: string;
  }): Promise<Lead[]> {
    const params: Record<string, string> = {};
    if (filters?.branch_id) params.branch_id = filters.branch_id;
    if (filters?.status) params.status = filters.status;
    if (filters?.search?.trim()) params.search = filters.search.trim();
    const res = await apiClient.get<Lead[]>("/leads/", { params });
    return res.data;
  },

  async createLead(payload: LeadPayload): Promise<Lead> {
    const res = await apiClient.post<Lead>("/leads/", payload);
    return res.data;
  },

  async updateLead(id: string, payload: Partial<LeadPayload>): Promise<Lead> {
    const res = await apiClient.patch<Lead>(`/leads/${id}/`, payload);
    return res.data;
  },

  async deleteLead(id: string): Promise<void> {
    await apiClient.delete(`/leads/${id}/`);
  },

  async convertLead(id: string, payload: LeadConvertPayload): Promise<Lead> {
    const res = await apiClient.post<Lead>(`/leads/${id}/convert/`, payload);
    return res.data;
  },
};
