import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { toast } from "sonner";

import { aiApi } from "@/api/ai.api";
import { apiClient } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";

import { COPY } from "./copy";
import type { ChatMessage, ChatSession, HistoryBucket } from "./types";
import {
  DAILY_SOFT_LIMIT,
  createId,
  extractAiError,
  getHistoryBucket,
  getNow,
  getStartOfDay,
  loadSessions,
  saveSessions,
} from "./utils";

export interface AiQuota {
  used: number;
  limit: number | null;
}

interface CenterSettingsQuotaResponse {
  limits?: {
    ai_requests?: AiQuota;
  };
}

export function useAiChat() {
  const { user } = useAuth();
  const { activeBranch, activeBranchId } = useBranch();
  const { lang } = useLanguage();
  const c = COPY[lang];

  const storageKey = `edulo_ai_chats_v1_${user?.id ?? "guest"}`;

  const [sessions, setSessions] = useState<ChatSession[]>(() =>
    loadSessions(storageKey),
  );
  const [activeSessionId, setActiveSessionId] = useState<string | null>(
    () => loadSessions(storageKey)[0]?.id ?? null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [input, setInput] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [referenceNow, setReferenceNow] = useState<number>(() => getNow());
  const [aiQuota, setAiQuota] = useState<AiQuota | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const streamTimerRef = useRef<number | null>(null);

  const fetchAiQuota = useCallback(async () => {
    try {
      const res =
        await apiClient.get<CenterSettingsQuotaResponse>("/center/settings/");
      const quota = res.data?.limits?.ai_requests;
      if (quota) {
        setAiQuota(quota);
      }
    } catch {
      // Fallback: leave aiQuota null if endpoint is unavailable for this role
    }
  }, []);

  useEffect(() => {
    void fetchAiQuota();
  }, [fetchAiQuota, user?.id]);

  useEffect(() => {
    saveSessions(storageKey, sessions);
  }, [sessions, storageKey]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );
  const messages = useMemo(
    () => activeSession?.messages ?? [],
    [activeSession],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading, streamingText]);

  const stopStream = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setStreamingMsgId(null);
    setStreamingText("");
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [sessions, searchQuery]);

  const pinnedSessions = useMemo(
    () => filteredSessions.filter((s) => s.pinned),
    [filteredSessions],
  );

  const groupedSessions = useMemo(() => {
    const groups: Record<HistoryBucket, ChatSession[]> = {
      today: [],
      yesterday: [],
      week: [],
      older: [],
    };
    for (const s of filteredSessions) {
      if (s.pinned) continue;
      groups[getHistoryBucket(s.updatedAt, referenceNow)].push(s);
    }
    return groups;
  }, [filteredSessions, referenceNow]);

  const todayMessageCount = useMemo(() => {
    const todayStart = getStartOfDay(referenceNow);
    let count = 0;
    for (const s of sessions) {
      for (const m of s.messages) {
        if (m.createdAt >= todayStart) count += 1;
      }
    }
    return count;
  }, [sessions, referenceNow]);

  const usagePercent = useMemo(() => {
    if (aiQuota) {
      if (aiQuota.limit === null) return 0;
      if (aiQuota.limit === 0) return 100;
      return Math.min(100, Math.round((aiQuota.used / aiQuota.limit) * 100));
    }
    return Math.min(
      100,
      Math.round((todayMessageCount / DAILY_SOFT_LIMIT) * 100),
    );
  }, [aiQuota, todayMessageCount]);

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Admin";
  const initials = (user?.full_name ?? "ED")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const branchLabel = activeBranch?.name || c.allBranches;

  const handleSelectSession = (id: string) => {
    stopStream();
    setActiveSessionId(id);
    setMobileHistoryOpen(false);
  };

  const handleNewChat = () => {
    stopStream();
    setActiveSessionId(null);
    setLastFailedPrompt(null);
    setSelectedTag(null);
    setMobileHistoryOpen(false);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleTogglePin = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s)),
    );
  };

  const handleDeleteSession = (id: string) => {
    if (activeSessionId === id) stopStream();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) setActiveSessionId(next[0]?.id ?? null);
      return next;
    });
  };

  const handleClearAll = () => {
    stopStream();
    setSessions([]);
    setActiveSessionId(null);
    setLastFailedPrompt(null);
  };

  const handleCopy = async (id: string, text: string, customToast?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(customToast ?? c.copied);
      setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1800,
      );
    } catch {
      toast.error(c.copyError);
    }
  };

  const handleCopyWholeChat = () => {
    if (!activeSession || activeSession.messages.length === 0) return;
    const text = activeSession.messages
      .map((m) => `${m.role === "user" ? firstName : "EduAI"}: ${m.content}`)
      .join("\n\n");
    void handleCopy("whole-chat", text, c.chatCopied);
  };

  const startTypewriterReveal = (msgId: string, fullText: string) => {
    stopStream();
    const tokens = fullText.split(/(\s+)/);
    let idx = 0;
    const chunkSize = tokens.length > 260 ? 5 : tokens.length > 120 ? 3 : 2;
    setStreamingMsgId(msgId);
    setStreamingText("");

    streamTimerRef.current = window.setInterval(() => {
      idx += chunkSize;
      if (idx >= tokens.length) {
        if (streamTimerRef.current !== null) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
        setStreamingMsgId(null);
        setStreamingText("");
        return;
      }
      setStreamingText(tokens.slice(0, idx).join(""));
    }, 24);
  };

  const sendMessage = async (rawText: string, explicitTag?: string) => {
    const clean = rawText.trim();
    if (!clean || loading) return;

    stopStream();
    const tagToUse = explicitTag ?? selectedTag ?? undefined;
    const composedPrompt = tagToUse ? `[${tagToUse}] ${clean}` : clean;

    setInput("");
    setSelectedTag(null);
    setLastFailedPrompt(null);

    const now = getNow();
    setReferenceNow(now);

    const userMsg: ChatMessage = {
      id: createId("user"),
      role: "user",
      content: clean,
      createdAt: now,
      tag: tagToUse,
    };

    const existingHistory = (activeSession?.messages ?? []).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    let targetSessionId = activeSessionId;
    if (!targetSessionId) {
      targetSessionId = createId("chat");
      const newSession: ChatSession = {
        id: targetSessionId,
        title: clean.length > 42 ? `${clean.slice(0, 42)}...` : clean,
        updatedAt: now,
        messages: [userMsg],
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(targetSessionId);
    } else {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, updatedAt: now, messages: [...s.messages, userMsg] }
            : s,
        ),
      );
    }

    setLoading(true);
    try {
      const reply = await aiApi.chat({
        message: composedPrompt,
        branch_id: activeBranchId ?? undefined,
        history: existingHistory,
        lang,
      });
      const doneAt = getNow();
      setReferenceNow(doneAt);

      const assistantMsg: ChatMessage = {
        id: createId("assistant"),
        role: "assistant",
        content: reply,
        createdAt: doneAt,
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                updatedAt: doneAt,
                messages: [...s.messages, assistantMsg],
              }
            : s,
        ),
      );
      startTypewriterReveal(assistantMsg.id, reply);
      void fetchAiQuota();
    } catch (err) {
      toast.error(extractAiError(err) || c.errorFallback);
      setLastFailedPrompt(clean);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return {
    c,
    sessions,
    activeSession,
    activeSessionId,
    messages,
    filteredSessions,
    pinnedSessions,
    groupedSessions,
    todayMessageCount,
    aiQuota,
    usagePercent,
    firstName,
    initials,
    branchLabel,
    searchQuery,
    setSearchQuery,
    input,
    setInput,
    selectedTag,
    setSelectedTag,
    loading,
    streamingMsgId,
    streamingText,
    copiedId,
    lastFailedPrompt,
    sidebarOpen,
    setSidebarOpen,
    mobileHistoryOpen,
    setMobileHistoryOpen,
    bottomRef,
    textareaRef,
    handleSelectSession,
    handleNewChat,
    handleTogglePin,
    handleDeleteSession,
    handleClearAll,
    handleCopy,
    handleCopyWholeChat,
    sendMessage,
    handleSubmit,
    handleKeyDown,
  };
}
