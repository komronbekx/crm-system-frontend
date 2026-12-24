export type NotificationType =
  | "lead"
  | "payment"
  | "enrollment"
  | "debt"
  | "system";

export type NotificationTarget = "student" | "group" | "all_students";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  notification_type: NotificationType;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationListResponse {
  unread_count: number;
  results: NotificationItem[];
}

export interface NotificationSendPayload {
  target: NotificationTarget;
  student_id?: string | null;
  group_id?: string | null;
  title: string;
  message: string;
  notification_type: NotificationType;
}

export interface NotificationSendResult {
  sent_count: number;
  skipped_no_account_count: number;
}

export interface NotificationCampaignItem {
  id: string;
  target: NotificationTarget;
  target_label: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  sent_count: number;
  skipped_count: number;
  created_by_name: string | null;
  created_at: string;
}
