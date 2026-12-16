import { apiClient } from "@/api/client";
import type { TokenPair, UserProfile, UserRole } from "@/types/auth";

export const authApi = {
  async login(phoneNumber: string, password: string): Promise<TokenPair> {
    const res = await apiClient.post<TokenPair>("/auth/login/", {
      phone_number: phoneNumber,
      password,
    });
    return res.data;
  },

  async getMe(): Promise<UserProfile> {
    const res = await apiClient.get<UserProfile>("/users/me/");
    return {
      ...res.data,
      role: res.data.role.toLowerCase() as UserRole,
    };
  },
};
