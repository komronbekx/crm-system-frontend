import { apiClient } from "@/api/client";

export type PointReason =
  | "attendance"
  | "homework"
  | "activity"
  | "exam"
  | "bonus"
  | "penalty"
  | "other";

export type LeaderboardPeriod = "month" | "all";

export interface PointTransaction {
  id: string;
  student: string;
  student_name: string;
  group: string | null;
  group_title: string;
  points: number;
  reason: PointReason;
  reason_label: string;
  note: string;
  awarded_by: string | null;
  awarded_by_name: string;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  student_id: string;
  full_name: string;
  total_points: number;
}

export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  group_id: string | null;
  top_three: LeaderboardEntry[];
  entries: LeaderboardEntry[];
}

export interface AwardPointsPayload {
  student_id: string;
  group_id?: string | null;
  points: number;
  reason: PointReason;
  note?: string;
}

export interface AwardPointsResponse {
  transaction: PointTransaction;
  month_total: number;
  all_time_total: number;
}

export interface StudentPointHistoryResponse {
  student_id: string;
  month_total: number;
  all_time_total: number;
  transactions: PointTransaction[];
}

export interface MyGamificationStatsResponse {
  student_id: string;
  month_total: number;
  all_time_total: number;
  month_rank: number | null;
  all_time_rank: number | null;
  recent_transactions: PointTransaction[];
}

export const gamificationApi = {
  awardPoints: async (
    payload: AwardPointsPayload,
  ): Promise<AwardPointsResponse> => {
    const { data } = await apiClient.post<AwardPointsResponse>(
      "/gamification/award/",
      payload,
    );
    return data;
  },

  getLeaderboard: async (params?: {
    group_id?: string;
    period?: LeaderboardPeriod;
    limit?: number;
  }): Promise<LeaderboardResponse> => {
    const { data } = await apiClient.get<LeaderboardResponse>(
      "/gamification/leaderboard/",
      { params },
    );
    return data;
  },

  getStudentHistory: async (
    studentId: string,
    params?: { group_id?: string; period?: LeaderboardPeriod },
  ): Promise<StudentPointHistoryResponse> => {
    const { data } = await apiClient.get<StudentPointHistoryResponse>(
      `/gamification/students/${studentId}/history/`,
      { params },
    );
    return data;
  },

  deleteTransaction: async (id: string): Promise<void> => {
    await apiClient.delete(`/gamification/transactions/${id}/`);
  },

  getMyStats: async (): Promise<MyGamificationStatsResponse> => {
    const { data } = await apiClient.get<MyGamificationStatsResponse>(
      "/gamification/my-stats/",
    );
    return data;
  },
};
