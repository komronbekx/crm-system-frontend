import {
  Check,
  PanelLeftOpen,
  Share2,
  Sparkles,
  SquarePen,
} from "lucide-react";

import { ChatComposer } from "@/components/ai-chat/ChatComposer";
import { ChatSidebar } from "@/components/ai-chat/ChatSidebar";
import { ChatThread } from "@/components/ai-chat/ChatThread";
import { useAiChat } from "@/components/ai-chat/useAiChat";

export function AiChatPage() {
  const chat = useAiChat();
  const { c } = chat;

  const sidebarProps = {
    c,
    sessions: chat.sessions,
    filteredSessions: chat.filteredSessions,
    pinnedSessions: chat.pinnedSessions,
    groupedSessions: chat.groupedSessions,
    activeSessionId: chat.activeSessionId,
    searchQuery: chat.searchQuery,
    usagePercent: chat.usagePercent,
    todayMessageCount: chat.todayMessageCount,
    aiQuota: chat.aiQuota,
    onSearchChange: chat.setSearchQuery,
    onHideSidebar: () => chat.setSidebarOpen(false),
    onCloseMobile: () => chat.setMobileHistoryOpen(false),
    onNewChat: chat.handleNewChat,
    onSelectSession: chat.handleSelectSession,
    onTogglePin: chat.handleTogglePin,
    onDeleteSession: chat.handleDeleteSession,
    onClearAll: chat.handleClearAll,
  };

  return (
    <div
      className={`grid h-[calc(100vh-7.5rem)] min-h-[620px] gap-4 ${
        chat.sidebarOpen
          ? "grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)]"
          : "grid-cols-1"
      }`}
    >
      {chat.sidebarOpen && (
        <aside className="hidden min-h-0 flex-col rounded-[26px] border border-white/85 bg-white/64 p-3.5 shadow-[0_14px_38px_-22px_rgba(15,23,42,0.18)] backdrop-blur-2xl lg:flex dark:border-white/[0.08] dark:bg-slate-900/70 dark:shadow-[0_18px_42px_-24px_rgba(0,0,0,0.65)]">
          <ChatSidebar {...sidebarProps} />
        </aside>
      )}

      <section className="relative flex min-h-0 flex-col overflow-hidden rounded-[26px] border border-white/65 bg-white/28 p-3 shadow-[0_14px_42px_-26px_rgba(15,23,42,0.2)] backdrop-blur-xl sm:p-4 dark:border-white/[0.06] dark:bg-slate-950/32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.2)_0%,rgba(236,72,153,0.12)_46%,transparent_72%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(99,102,241,0.22)_0%,rgba(14,165,233,0.1)_48%,transparent_74%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 right-12 h-[220px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.14)_0%,transparent_70%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(236,72,153,0.12)_0%,transparent_70%)]"
        />

        <div className="relative z-10 mb-2 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            {!chat.sidebarOpen && (
              <button
                type="button"
                onClick={() => chat.setSidebarOpen(true)}
                title={c.showSidebar}
                aria-label={c.showSidebar}
                className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/80 bg-white/65 text-slate-600 shadow-xs backdrop-blur-md transition-colors hover:bg-white lg:flex dark:border-white/[0.09] dark:bg-slate-900/65 dark:text-slate-300"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => chat.setMobileHistoryOpen(true)}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/80 bg-white/65 text-slate-600 shadow-xs backdrop-blur-md lg:hidden dark:border-white/[0.09] dark:bg-slate-900/65 dark:text-slate-300"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>

            <h3 className="truncate text-[14.5px] font-bold tracking-tight text-slate-900 dark:text-white">
              {chat.activeSession?.title ?? c.newChatTitle}
            </h3>
            <span className="hidden shrink-0 items-center gap-1 rounded-full border border-white/85 bg-white/75 px-2.5 py-0.5 text-[11.5px] font-semibold text-slate-700 shadow-xs backdrop-blur-md sm:inline-flex dark:border-white/[0.1] dark:bg-white/[0.07] dark:text-slate-100">
              <Sparkles className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
              EduAI
            </span>
            <span className="hidden text-[11.5px] text-slate-500 md:inline dark:text-slate-400">
              {chat.messages.length > 0
                ? c.savedCount(chat.messages.length)
                : chat.branchLabel}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white ring-2 ring-white/70 sm:flex dark:bg-white dark:text-slate-950 dark:ring-white/20">
              {chat.initials}
            </div>
            {chat.messages.length > 0 && (
              <button
                type="button"
                onClick={chat.handleCopyWholeChat}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 text-[12px] font-medium text-slate-700 shadow-xs backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.09] dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12]"
              >
                {chat.copiedId === "whole-chat" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{c.shareBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={chat.handleNewChat}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-slate-900 px-3.5 text-[12px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.5)] transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{c.newChatTitle}</span>
            </button>
          </div>
        </div>

        <ChatThread
          c={c}
          firstName={chat.firstName}
          messages={chat.messages}
          loading={chat.loading}
          streamingMsgId={chat.streamingMsgId}
          streamingText={chat.streamingText}
          copiedId={chat.copiedId}
          lastFailedPrompt={chat.lastFailedPrompt}
          bottomRef={chat.bottomRef}
          onSend={(text, tag) => void chat.sendMessage(text, tag)}
          onCopy={(id, text) => void chat.handleCopy(id, text)}
        />

        <ChatComposer
          c={c}
          input={chat.input}
          selectedTag={chat.selectedTag}
          loading={chat.loading}
          usagePercent={chat.usagePercent}
          textareaRef={chat.textareaRef}
          onInputChange={chat.setInput}
          onSelectTag={chat.setSelectedTag}
          onSubmit={chat.handleSubmit}
          onKeyDown={chat.handleKeyDown}
        />
      </section>

      {chat.mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/40 backdrop-blur-xs lg:hidden"
          onClick={() => chat.setMobileHistoryOpen(false)}
        >
          <div
            className="flex h-full w-[290px] max-w-[85vw] flex-col border-r border-white/20 bg-white/92 p-4 backdrop-blur-2xl dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <ChatSidebar {...sidebarProps} isMobile />
          </div>
        </div>
      )}
    </div>
  );
}
