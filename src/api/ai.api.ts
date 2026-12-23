import { apiClient } from "@/api/client";
import type { Lang } from "@/i18n/translations";

export interface AiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type AiMessageType = "lead" | "debtor";
export type AiMessageTone = "friendly" | "formal" | "urgent";

export const aiApi = {
  async chat(payload: {
    message: string;
    branch_id?: string | null;
    history?: AiChatMessage[];
    lang?: Lang;
  }): Promise<string> {
    const res = await apiClient.post<{ reply: string }>("/ai/chat/", {
      ...payload,
      lang: payload.lang ?? "uz",
    });
    return res.data.reply;
  },

  async getDashboardInsights(
    branchId?: string | null,
    lang: Lang = "uz",
  ): Promise<string> {
    const res = await apiClient.post<{ summary: string }>(
      "/ai/dashboard-insights/",
      { branch_id: branchId ?? null, lang },
    );
    return res.data.summary;
  },

  async generateMessage(payload: {
    message_type: AiMessageType;
    recipient_name: string;
    context_text?: string;
    tone: AiMessageTone;
    lang?: Lang;
  }): Promise<string> {
    const res = await apiClient.post<{ message: string }>(
      "/ai/generate-message/",
      {
        ...payload,
        lang: payload.lang ?? "uz",
      },
    );
    return res.data.message;
  },
};
