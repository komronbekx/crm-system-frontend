export type PaymentMethod = "cash" | "card";
export type PaymentStatus = "active" | "cancelled";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Naqd",
  card: "Karta",
};

export interface Charge {
  id: string;
  enrollment_id: string;
  student_name: string;
  group_title: string;
  for_month: string;
  amount: string;
  description: string;
  center_id: string;
  created_at: string;
}

export interface ChargeCreatePayload {
  enrollment_id: string;
  for_month: string;
  amount?: string;
  description?: string;
}

export interface Payment {
  id: string;
  enrollment_id: string;
  student_name: string;
  group_title: string;
  payment_type: PaymentMethod;
  amount: string;
  payment_date: string;
  status: PaymentStatus;
  center_id: string;
  created_at: string;
}

export interface PaymentCreatePayload {
  enrollment_id: string;
  payment_type: PaymentMethod;
  amount: string;
  payment_date: string;
}

export interface Debtor {
  enrollment_id: string;
  student_id: string;
  student_name: string;
  phone_number: string;
  group_id: string;
  group_title: string;
  total_charged: string;
  total_paid: string;
  debt: string;
}
export interface BulkChargePayload {
  for_month: string;
  description?: string;
  group_id?: string | null;
  branch_id?: string | null;
}

export interface BulkChargeResult {
  for_month: string;
  created_count: number;
  skipped_count: number;
}
