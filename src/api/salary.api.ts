import { apiClient } from "@/api/client";

export type SalaryType = "fixed" | "percentage" | "per_lesson";
export type PayrollStatus = "draft" | "paid";

export interface TeacherSalarySettingItem {
  teacher_id: string;
  teacher_name: string;
  salary_type: SalaryType | null;
  rate: string | null;
}

export interface TeacherPayroll {
  id: string;
  teacher_id: string;
  teacher_name: string;
  branch_id: string | null;
  for_month: string;
  salary_type: SalaryType;
  rate: string;
  lessons_count: number;
  payments_sum: string;
  amount: string;
  status: PayrollStatus;
  expense_id: string | null;
  paid_at: string | null;
}

export interface SalaryCalculateResult {
  updated_count: number;
  skipped_paid: number;
  for_month: string;
}

export const salaryApi = {
  async getSettings(
    branchId?: string | null,
  ): Promise<TeacherSalarySettingItem[]> {
    const params: Record<string, string> = {};
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<TeacherSalarySettingItem[]>(
      "/finance/salaries/settings/",
      { params },
    );
    return res.data;
  },

  async saveSetting(payload: {
    teacher_id: string;
    salary_type: SalaryType;
    rate: string;
  }): Promise<void> {
    await apiClient.post("/finance/salaries/settings/", payload);
  },

  async getPayrolls(
    month?: string,
    branchId?: string | null,
  ): Promise<TeacherPayroll[]> {
    const params: Record<string, string> = {};
    if (month) params.month = month;
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<TeacherPayroll[]>("/finance/salaries/", {
      params,
    });
    return res.data;
  },

  async calculatePayrolls(
    forMonth: string,
    branchId?: string | null,
  ): Promise<SalaryCalculateResult> {
    const res = await apiClient.post<SalaryCalculateResult>(
      "/finance/salaries/calculate/",
      {
        for_month: forMonth,
        ...(branchId ? { branch_id: branchId } : {}),
      },
    );
    return res.data;
  },

  async markPaid(payrollId: string): Promise<TeacherPayroll> {
    const res = await apiClient.post<TeacherPayroll>(
      `/finance/salaries/${payrollId}/pay/`,
    );
    return res.data;
  },
};
