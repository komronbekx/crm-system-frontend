import { apiClient } from "@/api/client";
import type { DashboardAnalytics } from "@/types/dashboardAnalytics";
import type { DashboardReport, GroupReportItem } from "@/types/reports";

export const reportsApi = {
  async getDashboard(
    startDate?: string,
    endDate?: string,
    branchId?: string | null,
  ): Promise<DashboardReport> {
    const params: Record<string, string> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    if (branchId) params.branch_id = branchId;

    const res = await apiClient.get<DashboardReport>("/reports/dashboard/", {
      params,
    });
    return res.data;
  },

  async getAnalytics(branchId?: string | null): Promise<DashboardAnalytics> {
    const params: Record<string, string> = {};
    if (branchId) params.branch_id = branchId;

    const res = await apiClient.get<DashboardAnalytics>(
      "/reports/dashboard/analytics/",
      { params },
    );
    return res.data;
  },

  async getGroupsReport(branchId?: string | null): Promise<GroupReportItem[]> {
    const params: Record<string, string> = {};
    if (branchId) params.branch_id = branchId;

    const res = await apiClient.get<GroupReportItem[]>("/reports/groups/", {
      params,
    });
    return res.data;
  },
};
