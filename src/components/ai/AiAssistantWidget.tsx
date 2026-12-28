import { AxiosError } from "axios";
import { Check, Copy, RotateCcw, Send, Sparkles, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { aiApi } from "@/api/ai.api";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

function extractAiError(err: unknown): string | null {
  const axiosErr = err as AxiosError<{ detail?: string }>;
  const detail = axiosErr.response?.data?.detail;
  return typeof detail === "string" && detail.trim() ? detail.trim() : null;
}

const COPY: Record<
  Lang,
  {
    quickPrompts: string[];
    greeting: (firstName: string) => string;
    sendAria: string;
    copyError: string;
  }
> = {
  uz: {
    quickPrompts: [
      "Markazning umumiy holati qanday?",
      "Qarzdorlar bo'yicha qisqa tahlil ber",
      "Nechta filial va kurs bor?",
      "Lidlarni oshirish uchun 3 ta tavsiya ber",
    ],
    greeting: (name) => `Salom, ${name}!`,
    sendAria: "Yuborish",
    copyError: "Nusxalab bo'lmadi.",
  },
  ru: {
    quickPrompts: [
      "Какое общее состояние центра?",
      "Сделай краткий анализ должников",
      "Сколько филиалов и курсов?",
      "Дай 3 совета по росту лидов",
    ],
    greeting: (name) => `Привет, ${name}!`,
    sendAria: "Отправить",
    copyError: "Не удалось скопировать.",
  },
  en: {
    quickPrompts: [
      "How is the center doing overall?",
      "Give a quick summary of debtors",
      "How many branches and courses do we have?",
      "Give 3 tips to increase leads",
    ],
    greeting: (name) => `Hi, ${name}!`,
    sendAria: "Send",
    copyError: "Could not copy text.",
  },
};

function parseInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong
          key={`${match.index}-b`}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`${match.index}-i`} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`${match.index}-c`}
          className="rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-slate-800 dark:bg-white/10 dark:text-slate-100"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let listItems: { text: string; ordered: boolean; num?: string }[] = [];
  let keyCounter = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const itemsToRender = [...listItems];
    listItems = [];

    if (isOrdered) {
      blocks.push(
        <ol key={`ol-${keyCounter++}`} className="my-1.5 space-y-1.5 pl-0.5">
          {itemsToRender.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700 tabular-nums dark:text-slate-200"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10.5px] font-bold text-white dark:bg-white dark:text-slate-950">
                {item.num ?? idx + 1}
              </span>
              <span className="min-w-0 flex-1">
                {parseInlineMarkdown(item.text)}
              </span>
            </li>
          ))}
        </ol>,
      );
    } else {
      blocks.push(
        <ul
          key={`ul-${keyCounter++}`}
          className="my-1.5 space-y-1 rounded-2xl border border-slate-900/[0.05] bg-slate-900/[0.03] p-2.5 dark:border-white/[0.07] dark:bg-white/[0.04]"
        >
          {itemsToRender.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-700 tabular-nums dark:text-slate-200"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-900/70 dark:bg-white/70" />
              <span className="min-w-0 flex-1">
                {parseInlineMarkdown(item.text)}
              </span>
            </li>
          ))}
        </ul>,
      );
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList();
      listItems.push({ text: bulletMatch[1], ordered: false });
      continue;
    }

    const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList();
      listItems.push({
        text: orderedMatch[2],
        ordered: true,
        num: orderedMatch[1],
      });
      continue;
    }

    flushList();

    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    const boldTitleMatch = line.match(/^\*\*([^*]+)\*\*:?$/);

    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${keyCounter++}`}
          className="pt-2 text-[13px] font-bold tracking-tight text-slate-900 first:pt-0 dark:text-white"
        >
          {headingMatch[1]}
        </h4>,
      );
    } else if (boldTitleMatch) {
      blocks.push(
        <h4
          key={`bt-${keyCounter++}`}
          className="flex items-center gap-1.5 pt-2 text-[11.5px] font-bold uppercase tracking-wide text-slate-500 first:pt-0 dark:text-slate-400"
        >
          <span className="h-3 w-0.5 rounded-full bg-slate-900 dark:bg-white" />
          {boldTitleMatch[1]}
        </h4>,
      );
    } else {
      blocks.push(
        <p
          key={`p-${keyCounter++}`}
          className="text-[13px] leading-relaxed text-slate-700 tabular-nums dark:text-slate-200"
        >
          {parseInlineMarkdown(line)}
        </p>,
      );
    }
  }

  flushList();

  return <div className="space-y-1.5">{blocks}</div>;
}

export function AiAssistantWidget() {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const { lang, t } = useLanguage();
  const copy = COPY[lang];

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await aiApi.chat({
        message: text,
        branch_id: activeBranchId ?? undefined,
        history,
        lang,
      });
      const reply = res.trim() || t.ai.noReply;
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (err) {
      const detail = extractAiError(err);
      toast.error(detail ?? t.ai.error);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("e"),
          role: "assistant",
          content: detail ?? t.ai.errorReply,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error(copy.copyError);
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-5 sm:right-5"
    >
      {open && (
        <div className="mb-3 flex h-[560px] w-[390px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[28px] border border-white/80 bg-white/88 shadow-[0_32px_90px_-20px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl dark:border-white/12 dark:bg-[#111318]/92 dark:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.7)]">
          {/* Header */}
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white dark:border-b dark:border-white/[0.08] dark:bg-white/[0.04]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/14 ring-1 ring-white/20 backdrop-blur-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-[15px] font-bold leading-tight">
                  {t.ai.title}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                  {t.ai.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title={t.ai.clear}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title={t.common.close}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-950">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="mt-3.5 text-sm font-bold text-slate-900 dark:text-white">
                  {copy.greeting(user.full_name.split(" ")[0])}
                </p>
                <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {t.ai.emptyHint}
                </p>
                <div className="mt-5 grid w-full gap-2">
                  {copy.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="cursor-pointer rounded-2xl border border-slate-900/[0.06] bg-white/75 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 shadow-xs backdrop-blur-md transition-all hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-[20px] rounded-tr-md bg-slate-900 px-4 py-2.5 text-[13px] font-medium leading-relaxed text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.4)] dark:bg-white dark:text-slate-950">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="group flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 max-w-[86%] space-y-1">
                      <div className="rounded-[20px] rounded-tl-md border border-slate-900/[0.06] bg-white/85 px-3.5 py-3 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06]">
                        <FormattedMessage content={msg.content} />
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-400 opacity-0 transition-all hover:bg-slate-900/[0.06] hover:text-slate-700 group-hover:opacity-100 dark:hover:bg-white/[0.08] dark:hover:text-slate-200"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            {t.common.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t.common.copy}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ),
              )
            )}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5 rounded-[20px] rounded-tl-md border border-slate-900/[0.06] bg-white/85 px-4 py-3 shadow-xs dark:border-white/10 dark:bg-white/[0.06]">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-900/[0.06] bg-white/50 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              disabled={loading}
              className="h-10 flex-1 rounded-full border border-slate-900/[0.08] bg-white/80 px-4 text-[13px] text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-slate-900/35 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.06] disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={copy.sendAria}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.ai.title}
        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_14px_34px_-10px_rgba(15,23,42,0.55)] ring-1 ring-white/20 transition-transform duration-150 hover:scale-105 active:scale-95 dark:bg-white dark:text-slate-950 dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)]"
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>
    </div>
  );
}
