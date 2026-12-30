import type { AxiosError } from "axios";

import type { ChatSession, HistoryBucket } from "./types";

export const DAILY_SOFT_LIMIT = 50;

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getNow(): number {
  return Date.now();
}

export function getStartOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getHistoryBucket(
  updatedAt: number,
  nowTs: number,
): HistoryBucket {
  const todayStart = getStartOfDay(nowTs);
  const yesterdayStart = todayStart - 86_400_000;
  const weekStart = todayStart - 6 * 86_400_000;

  if (updatedAt >= todayStart) return "today";
  if (updatedAt >= yesterdayStart) return "yesterday";
  if (updatedAt >= weekStart) return "week";
  return "older";
}

export function formatMessageTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function extractAiError(err: unknown): string | null {
  const axiosErr = err as AxiosError<{ detail?: string }>;
  const detail = axiosErr.response?.data?.detail;
  return typeof detail === "string" && detail.trim() ? detail.trim() : null;
}

export function loadSessions(storageKey: string): ChatSession[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatSession =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as ChatSession).id === "string" &&
        typeof (item as ChatSession).title === "string" &&
        typeof (item as ChatSession).updatedAt === "number" &&
        Array.isArray((item as ChatSession).messages),
    );
  } catch {
    return [];
  }
}

export function saveSessions(
  storageKey: string,
  sessions: ChatSession[],
): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(sessions.slice(0, 40)));
  } catch {
    // storage quota ignored
  }
}
