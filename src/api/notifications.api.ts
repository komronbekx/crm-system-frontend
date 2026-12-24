import { apiClient } from "@/api/client";
import type {
  NotificationCampaignItem,
  NotificationListResponse,
  NotificationSendPayload,
  NotificationSendResult,
} from "@/types/notification";

export const notificationsApi = {
  list: async (): Promise<NotificationListResponse> => {
    const res =
      await apiClient.get<NotificationListResponse>("/notifications/");
    return res.data;
  },

  unreadCount: async (): Promise<number> => {
    const res = await apiClient.get<{ unread_count: number }>(
      "/notifications/unread-count/",
    );
    return res.data.unread_count;
  },

  markRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/notifications/${id}/read/`);
  },

  markAllRead: async (): Promise<void> => {
    await apiClient.post("/notifications/read-all/");
  },

  send: async (
    payload: NotificationSendPayload,
  ): Promise<NotificationSendResult> => {
    const res = await apiClient.post<NotificationSendResult>(
      "/notifications/send/",
      payload,
    );
    return res.data;
  },

  listSent: async (): Promise<NotificationCampaignItem[]> => {
    const res = await apiClient.get<NotificationCampaignItem[]>(
      "/notifications/sent/",
    );
    return res.data;
  },
};
