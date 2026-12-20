import { apiClient } from "@/api/client";
import type { PaginatedResponse } from "@/types/auth";
import type {
  BulkChargeResult,
  BulkChargePayload,
  Charge,
  ChargeCreatePayload,
  Debtor,
  Payment,
  PaymentCreatePayload,
} from "@/types/finance";

export const financeApi = {
  async getCharges(page = 1): Promise<PaginatedResponse<Charge>> {
    const res = await apiClient.get<PaginatedResponse<Charge>>("/charges/", {
      params: { page },
    });
    return res.data;
  },

  async createCharge(payload: ChargeCreatePayload): Promise<Charge> {
    const res = await apiClient.post<Charge>("/charges/", payload);
    return res.data;
  },

  async getPayments(page = 1): Promise<PaginatedResponse<Payment>> {
    const res = await apiClient.get<PaginatedResponse<Payment>>("/payments/", {
      params: { page },
    });
    return res.data;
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
  }): Promise<Debtor[]> {
    const params: Record<string, string> = {};
    if (filters?.group_id) params.group_id = filters.group_id;
    if (filters?.search?.trim()) params.search = filters.search.trim();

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
