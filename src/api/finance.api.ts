import { triggerBlobDownload } from "@/api/academics.api";
import { apiClient } from "@/api/client";
import type { PaginatedResponse } from "@/types/auth";
import type {
  BulkChargePayload,
  BulkChargeResult,
  Charge,
  ChargeCreatePayload,
  Debtor,
  Payment,
  PaymentCreatePayload,
  PaymentMethod,
} from "@/types/finance";

export interface PaymentFilters {
  search?: string;
  status?: "active" | "cancelled";
  payment_type?: PaymentMethod;
  date_from?: string;
  date_to?: string;
}

export interface FinanceSummary {
  charge_count: number;
  total_charged: string;
  payment_count: number;
  total_paid: string;
  debtor_count: number;
  total_debt: string;
}

function buildPaymentParams(
  branchId?: string | null,
  filters?: PaymentFilters,
): Record<string, string> {
  const params: Record<string, string> = {};
  if (branchId) params.branch_id = branchId;
  if (filters?.search?.trim()) params.search = filters.search.trim();
  if (filters?.status) params.status = filters.status;
  if (filters?.payment_type) params.payment_type = filters.payment_type;
  if (filters?.date_from) params.date_from = filters.date_from;
  if (filters?.date_to) params.date_to = filters.date_to;
  return params;
}

export const financeApi = {
  async getSummary(branchId?: string | null): Promise<FinanceSummary> {
    const params: Record<string, string> = {};
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<FinanceSummary>("/finance/summary/", {
      params,
    });
    return res.data;
  },

  async getCharges(
    page = 1,
    branchId?: string | null,
  ): Promise<PaginatedResponse<Charge>> {
    const params: Record<string, string | number> = { page };
    if (branchId) params.branch_id = branchId;
    const res = await apiClient.get<PaginatedResponse<Charge>>("/charges/", {
      params,
    });
    return res.data;
  },

  async createCharge(payload: ChargeCreatePayload): Promise<Charge> {
    const res = await apiClient.post<Charge>("/charges/", payload);
    return res.data;
  },

  async getPayments(
    page = 1,
    branchId?: string | null,
    filters?: PaymentFilters,
  ): Promise<PaginatedResponse<Payment>> {
    const params: Record<string, string | number> = {
      page,
      ...buildPaymentParams(branchId, filters),
    };
    const res = await apiClient.get<PaginatedResponse<Payment>>("/payments/", {
      params,
    });
    return res.data;
  },

  async exportPayments(
    branchId?: string | null,
    filters?: PaymentFilters,
  ): Promise<void> {
    const params = buildPaymentParams(branchId, filters);
    const res = await apiClient.get<Blob>("/payments/export/", {
      params,
      responseType: "blob",
    });
    triggerBlobDownload(res.data, "edulo-payments.xlsx");
  },

  async createPayment(payload: PaymentCreatePayload): Promise<Payment> {
    const res = await apiClient.post<Payment>("/payments/", payload);
    return res.data;
  },

  async cancelPayment(paymentId: string): Promise<Payment> {
    const res = await apiClient.post<Payment>(`/payments/${paymentId}/cancel/`);
    return res.data;
  },

  async getDebtors(filters?: {
    group_id?: string;
    search?: string;
    branch_id?: string | null;
  }): Promise<Debtor[]> {
    const params: Record<string, string> = {};
    if (filters?.group_id) params.group_id = filters.group_id;
    if (filters?.search?.trim()) params.search = filters.search.trim();
    if (filters?.branch_id) params.branch_id = filters.branch_id;

    const res = await apiClient.get<Debtor[] | PaginatedResponse<Debtor>>(
      "/debtors/",
      { params },
    );
    return Array.isArray(res.data) ? res.data : res.data.results;
  },

  async bulkCreateCharges(
    payload: BulkChargePayload,
  ): Promise<BulkChargeResult> {
    const res = await apiClient.post<BulkChargeResult>(
      "/charges/bulk/",
      payload,
    );
    return res.data;
  },
};
