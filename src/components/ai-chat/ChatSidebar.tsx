import {
  Bookmark,
  PanelLeftClose,
  Pin,
  PinOff,
  Search,
  Sparkles,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";

import type { ChatSession, CopySchema, HistoryBucket } from "./types";
import type { AiQuota } from "./useAiChat";

interface ChatSidebarProps {
  c: CopySchema;
  isMobile?: boolean;
  sessions: ChatSession[];
  filteredSessions: ChatSession[];
  pinnedSessions: ChatSession[];
  groupedSessions: Record<HistoryBucket, ChatSession[]>;
  activeSessionId: string | null;
  searchQuery: string;
  usagePercent: number;
  todayMessageCount: number;
  aiQuota?: AiQuota | null;
  onSearchChange: (val: string) => void;
  onHideSidebar: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
}

export function ChatSidebar({
  c,
  isMobile = false,
  sessions,
  filteredSessions,
  pinnedSessions,
  groupedSessions,
  activeSessionId,
  searchQuery,
  usagePercent,
  todayMessageCount,
  aiQuota = null,
  onSearchChange,
  onHideSidebar,
  onCloseMobile,
  onNewChat,
  onSelectSession,
  onTogglePin,
  onDeleteSession,
  onClearAll,
}: ChatSidebarProps) {
  const renderSessionRow = (session: ChatSession) => {
    const isActive = session.id === activeSessionId;
    return (
      <div
        key={session.id}
        className={`group flex items-center gap-1.5 rounded-xl px-2.5 py-2 transition-all ${
          isActive
            ? "bg-white font-semibold text-slate-900 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/[0.04] dark:bg-white/[0.12] dark:text-white dark:ring-white/[0.09]"
            : "font-medium text-slate-600 hover:bg-white/55 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectSession(session.id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {session.pinned && (
            <Bookmark className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          <span className="truncate text-[13px]">{session.title}</span>
        </button>

        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onTogglePin(session.id)}
            title={session.pinned ? c.unpinChat : c.pinChat}
            aria-label={session.pinned ? c.unpinChat : c.pinChat}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-700 dark:hover:bg-white/[0.1] dark:hover:text-slate-200"
          >
            {session.pinned ? (
              <PinOff className="h-3 w-3" />
            ) : (
              <Pin className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDeleteSession(session.id)}
            title={c.deleteChat}
            aria-label={c.deleteChat}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  };

  const quotaSubtitle = aiQuota
    ? `${aiQuota.used} / ${aiQuota.limit === null ? "∞" : aiQuota.limit}`
    : c.usageSubtitle(todayMessageCount);

  return (
    <>
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
          {c.chatsHeading}
        </h3>
        <div className="flex items-center gap-0.5">
          {!isMobile && (
            <button
              type="button"
              onClick={onHideSidebar}
              title={c.hideSidebar}
              aria-label={c.hideSidebar}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onNewChat}
            title={c.newChatTitle}
            aria-label={c.newChatTitle}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-900/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.08]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-900/[0.06] bg-white/70 px-2.5 py-2 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-950/45">
        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={c.searchPlaceholder}
          className="w-full text-[12.5px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
          style={{
            backgroundColor: "transparent",
            border: "none",
            boxShadow: "none",
            backdropFilter: "none",
            WebkitBackdropFilter: "none",
            padding: 0,
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-0.5">
        {sessions.length === 0 ? (
          <p className="px-2 py-10 text-center text-[12px] text-slate-400 dark:text-slate-500">
            {c.emptyHistory}
          </p>
        ) : filteredSessions.length === 0 ? (
          <p className="px-2 py-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
            {c.noSearchResults}
          </p>
        ) : (
          <>
            {pinnedSessions.length > 0 && (
              <div className="space-y-1">
                <p className="px-2.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {c.pinnedHeading}
                </p>
                {pinnedSessions.map(renderSessionRow)}
              </div>
            )}

            {(["today", "yesterday", "week", "older"] as HistoryBucket[]).map(
              (bucket) => {
                const items = groupedSessions[bucket];
                if (items.length === 0) return null;
                return (
                  <div key={bucket} className="space-y-1">
                    <p className="px-2.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {c.buckets[bucket]}
                    </p>
                    {items.map(renderSessionRow)}
                  </div>
                );
              },
            )}
          </>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-slate-900/[0.06] bg-white/60 p-3.5 shadow-xs dark:border-white/[0.08] dark:bg-white/[0.04]">
        <div className="flex items-center justify-between text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
            <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
            {aiQuota ? "Oylik AI limiti" : c.usageTitle}
          </span>
          <span className="font-num text-[11.5px] font-semibold text-slate-600 tabular-nums dark:text-slate-300">
            {usagePercent}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1]">
          <div
            className="h-full rounded-full bg-slate-900 transition-all duration-300 dark:bg-white"
            style={{ width: `${usagePercent}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="truncate text-[10.5px] text-slate-500 dark:text-slate-400">
            {quotaSubtitle}
          </p>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="shrink-0 text-[10.5px] font-medium text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
            >
              {c.clearHistory}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
