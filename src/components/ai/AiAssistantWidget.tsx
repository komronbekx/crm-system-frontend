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
          className="font-semibold text-slate-900"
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
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-slate-800"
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
              className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700 tabular-nums"
            >
              <span className="bg-theme-soft text-theme mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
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
          className="my-1.5 space-y-1 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5"
        >
          {itemsToRender.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-700 tabular-nums"
            >
              <span className="bg-theme mt-2 h-1.5 w-1.5 shrink-0 rounded-full opacity-80" />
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
          className="pt-2 text-[13px] font-bold tracking-tight text-slate-900 first:pt-0"
        >
          {headingMatch[1]}
        </h4>,
      );
    } else if (boldTitleMatch) {
      blocks.push(
        <h4
          key={`bt-${keyCounter++}`}
          className="flex items-center gap-1.5 pt-2 text-[12px] font-bold uppercase tracking-wide text-slate-500 first:pt-0"
        >
          <span className="bg-theme h-3 w-0.5 rounded-full" />
          {boldTitleMatch[1]}
        </h4>,
      );
    } else {
      blocks.push(
        <p
          key={`p-${keyCounter++}`}
          className="text-[13px] leading-relaxed text-slate-700 tabular-nums"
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
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end"
    >
      {open && (
        <div className="mb-3 flex h-[560px] w-[390px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/15">
          {/* Header */}
          <div className="bg-theme-gradient flex items-center justify-between px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/25 backdrop-blur-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-[15px] font-bold leading-tight">
                  {t.ai.title}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-white/85">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]" />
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
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title={t.common.close}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 px-4 py-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="bg-theme-soft text-theme flex h-12 w-12 items-center justify-center rounded-2xl">
                  <Sparkles className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">
                  {copy.greeting(user.full_name.split(" ")[0])}
                </p>
                <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-slate-500">
                  {t.ai.emptyHint}
                </p>
                <div className="mt-4 grid w-full gap-2">
                  {copy.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="cursor-pointer rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50"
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
                    <div className="bg-theme-gradient max-w-[82%] rounded-2xl rounded-tr-md px-4 py-2.5 text-[13px] font-medium leading-relaxed text-white shadow-sm">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="group flex items-start gap-2.5">
                    <div className="bg-theme-soft text-theme mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ring-black/5">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 max-w-[86%] space-y-1">
                      <div className="rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-3.5 py-3 shadow-xs">
                        <FormattedMessage content={msg.content} />
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-slate-400 opacity-0 transition-all hover:bg-slate-200/70 hover:text-slate-700 group-hover:opacity-100"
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
                <div className="bg-theme-soft text-theme flex h-7 w-7 shrink-0 items-center justify-center rounded-xl">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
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
            className="flex items-center gap-2 border-t border-slate-200/80 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              disabled={loading}
              className="h-10 flex-1 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 text-[13px] text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={copy.sendAria}
              className="bg-theme-gradient shadow-theme flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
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
        className="bg-theme-gradient shadow-theme flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl text-white transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>
    </div>
  );
}
