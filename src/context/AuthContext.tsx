import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authApi } from "@/api/auth.api";
import { apiClient, TOKEN_KEYS } from "@/api/client";
import type { UserProfile } from "@/types/auth";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  login: (phoneNumber: string, password: string) => Promise<UserProfile>;
  demoLogin: () => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEYS.ACCESS);
    if (!token) {
      setIsLoading(false);
      return;
    }

    authApi
      .getMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEYS.ACCESS);
        localStorage.removeItem(TOKEN_KEYS.REFRESH);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(
    async (phoneNumber: string, password: string): Promise<UserProfile> => {
      const tokens = await authApi.login(phoneNumber, password);
      localStorage.setItem(TOKEN_KEYS.ACCESS, tokens.access);
      localStorage.setItem(TOKEN_KEYS.REFRESH, tokens.refresh);
      const profile = await authApi.getMe();
      setUser(profile);
      return profile;
    },
    [],
  );

  const demoLogin = useCallback(async (): Promise<UserProfile> => {
    const { data } = await apiClient.post<{ access: string; refresh: string }>(
      "/public/demo-login/",
    );
    localStorage.setItem(TOKEN_KEYS.ACCESS, data.access);
    localStorage.setItem(TOKEN_KEYS.REFRESH, data.refresh);
    const profile = await authApi.getMe();
    setUser(profile);
    return profile;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
