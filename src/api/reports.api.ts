import { apiClient } from "@/api/client";
import type { DashboardReport, GroupReportItem } from "@/types/reports";

export const reportsApi = {
  async getDashboard(startDate?: string, endDate?: string): Promise<DashboardReport> {
    const params: Record<string, string> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;

    const res = await apiClient.get<DashboardReport>("/reports/dashboard/", { params });
    return res.data;
  },

  async getGroupsReport(): Promise<GroupReportItem[]> {
    const res = await apiClient.get<GroupReportItem[]>("/reports/groups/");
    return res.data;
  },
};
