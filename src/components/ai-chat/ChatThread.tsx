import { Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import type { RefObject } from "react";

import { FormattedMessage } from "./FormattedMessage";
import type { ChatMessage, CopySchema } from "./types";
import { formatMessageTime } from "./utils";

interface ChatThreadProps {
  c: CopySchema;
  firstName: string;
  messages: ChatMessage[];
  loading: boolean;
  streamingMsgId: string | null;
  streamingText: string;
  copiedId: string | null;
  lastFailedPrompt: string | null;
  bottomRef: RefObject<HTMLDivElement | null>;
  onSend: (text: string, tag?: string) => void;
  onCopy: (id: string, text: string) => void;
}

export function ChatThread({
  c,
  firstName,
  messages,
  loading,
  streamingMsgId,
  streamingText,
  copiedId,
  lastFailedPrompt,
  bottomRef,
  onSend,
  onCopy,
}: ChatThreadProps) {
  return (
    <div className="relative z-10 flex-1 overflow-y-auto px-1 pb-4 pt-2">
      {messages.length === 0 ? (
        <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-6">
          <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-[0_16px_34px_-12px_rgba(15,23,42,0.55)] ring-4 ring-white/60 dark:bg-white dark:text-slate-950 dark:ring-white/15">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.welcomeTitle(firstName)}
          </h2>
          <p className="mt-2 max-w-md text-center text-[14px] leading-relaxed text-slate-500 dark:text-slate-400">
            {c.welcomeDesc}
          </p>

          <div className="mt-7 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {c.starterCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSend(card.prompt, card.tag)}
                  className="group flex flex-col items-start gap-2.5 rounded-2xl border border-white/85 bg-white/70 p-4 text-left shadow-[0_10px_28px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white/88 dark:border-white/[0.08] dark:bg-white/[0.045] dark:hover:border-white/[0.15] dark:hover:bg-white/[0.08]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="rounded-full bg-slate-900/[0.05] px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                      {card.tag}
                    </span>
                  </div>
                  <div>
                    <p className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                      {card.title}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {card.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6 py-2">
          <p className="text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {formatMessageTime(messages[0].createdAt)}
          </p>

          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1.5">
                  {msg.tag && (
                    <span className="rounded-full bg-slate-900/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-white/[0.07] dark:text-slate-400">
                      {msg.tag}
                    </span>
                  )}
                  <div className="max-w-[80%] rounded-[22px] rounded-tr-md border border-white/85 bg-white/86 px-4 py-2.5 text-[14.5px] leading-relaxed text-slate-900 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-slate-800/88 dark:text-white">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isStreaming = streamingMsgId === msg.id;
            return (
              <div key={msg.id} className="group flex items-start gap-3.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
                  <Sparkles
                    className={`h-3.5 w-3.5 ${isStreaming ? "animate-pulse" : ""}`}
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <FormattedMessage
                    content={isStreaming ? streamingText : msg.content}
                    tableLabel={c.tableLabel}
                    rowsLabel={c.rowsLabel}
                  />
                  {isStreaming && (
                    <span className="inline-block h-4 w-1.5 animate-pulse rounded-full bg-slate-500/70 align-middle dark:bg-slate-300/80" />
                  )}

                  {!isStreaming && (
                    <div className="flex items-center gap-1 pt-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => onCopy(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-slate-500 transition-colors hover:bg-white/75 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedId === msg.id ? c.copied : c.copyBtn}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3.5 py-1">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
                <Sparkles className="h-3.5 w-3.5 animate-spin [animation-duration:3s]" />
              </div>
              <div className="flex items-center gap-2 text-[14px] font-medium text-slate-500 dark:text-slate-400">
                <span>{c.thinking}</span>
                <span className="inline-flex items-center gap-1 pt-0.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s] dark:bg-slate-500" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s] dark:bg-slate-500" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500" />
                </span>
              </div>
            </div>
          )}

          {lastFailedPrompt && !loading && (
            <div className="pl-10">
              <button
                type="button"
                onClick={() => onSend(lastFailedPrompt)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-[12px] font-semibold text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{c.retry}</span>
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
