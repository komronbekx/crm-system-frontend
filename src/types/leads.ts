export type LeadStatus = "new" | "contacted" | "trial" | "enrolled" | "lost";

export type LeadSource =
  | "instagram"
  | "telegram"
  | "website"
  | "referral"
  | "walk_in";

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "Yangi",
  contacted: "Bog'lanildi",
  trial: "Sinov darsida",
  enrolled: "O'quvchiga aylandi",
  lost: "Rad etildi",
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  instagram: "Instagram",
  telegram: "Telegram",
  website: "Sayt",
  referral: "Tavsiya",
  walk_in: "O'zi keldi",
};

export interface Lead {
  id: string;
  full_name: string;
  phone_number: string;
  status: LeadStatus;
  source: LeadSource;
  course_id: string | null;
  course_title: string | null;
  note: string;
  branch_id: string | null;
  branch_name: string | null;
  converted_student_id: string | null;
  center_id: string;
  created_at: string;
}

export interface LeadPayload {
  full_name: string;
  phone_number: string;
  status: LeadStatus;
  source: LeadSource;
  course_id?: string | null;
  note?: string;
  branch_id?: string | null;
}

export interface LeadConvertPayload {
  group_id?: string | null;
  discount?: string;
  discount_note?: string;
  start_date?: string | null;
}
