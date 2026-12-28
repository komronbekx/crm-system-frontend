import { AxiosError } from "axios";
import {
  ArrowUp,
  BarChart3,
  Bookmark,
  CalendarCheck,
  Check,
  Copy,
  FileSpreadsheet,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  PinOff,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  SquarePen,
  Trash2,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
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
  createdAt: number;
  tag?: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  pinned?: boolean;
  messages: ChatMessage[];
}

type HistoryBucket = "today" | "yesterday" | "week" | "older";

interface StarterCard {
  id: string;
  tag: string;
  title: string;
  desc: string;
  prompt: string;
  icon: LucideIcon;
  accent: string;
}

const DAILY_SOFT_LIMIT = 50;

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getNow(): number {
  return Date.now();
}

function getStartOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getHistoryBucket(updatedAt: number, nowTs: number): HistoryBucket {
  const todayStart = getStartOfDay(nowTs);
  const yesterdayStart = todayStart - 86_400_000;
  const weekStart = todayStart - 6 * 86_400_000;

  if (updatedAt >= todayStart) return "today";
  if (updatedAt >= yesterdayStart) return "yesterday";
  if (updatedAt >= weekStart) return "week";
  return "older";
}

function formatMessageTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function extractAiError(err: unknown): string | null {
  const axiosErr = err as AxiosError<{ detail?: string }>;
  const detail = axiosErr.response?.data?.detail;
  return typeof detail === "string" && detail.trim() ? detail.trim() : null;
}

function loadSessions(storageKey: string): ChatSession[] {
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

function saveSessions(storageKey: string, sessions: ChatSession[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(sessions.slice(0, 40)));
  } catch {
    // storage quota ignored
  }
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-slate-800 dark:bg-white/[0.1] dark:text-slate-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(line.trim());
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function FormattedMessage({
  content,
  tableLabel,
  rowsLabel,
}: {
  content: string;
  tableLabel: string;
  rowsLabel: (n: number) => string;
}) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i += 1;
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-hidden rounded-2xl border border-white/85 bg-white/82 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.22)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-slate-900/72"
        >
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] px-4 py-2 dark:border-white/[0.07]">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
              <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />
              {tableLabel}
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {rowsLabel(rows.length)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-900/[0.05] dark:border-white/[0.06]">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b border-slate-900/[0.04] last:border-b-0 dark:border-white/[0.05]"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-2.5 text-slate-700 dark:text-slate-200 ${
                          cIdx === 0
                            ? "font-semibold text-slate-900 dark:text-white"
                            : "tabular-nums"
                        }`}
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>,
      );
      continue;
    }

    if (
      line.startsWith("### ") ||
      line.startsWith("## ") ||
      line.startsWith("# ")
    ) {
      const headingText = line.replace(/^#{1,3}\s+/, "");
      blocks.push(
        <h4
          key={`h-${i}`}
          className="mt-3 text-[15px] font-bold tracking-tight text-slate-900 dark:text-white"
        >
          {renderInline(headingText)}
        </h4>,
      );
      i += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-slate-700 dark:text-slate-200"
        >
          {items.map((item, idx) => (
            <li key={idx} className="list-disc marker:text-slate-400">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-slate-700 dark:text-slate-200"
        >
          {items.map((item, idx) => (
            <li
              key={idx}
              className="list-decimal marker:font-semibold marker:text-slate-500"
            >
              {renderInline(item)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="text-[14.5px] leading-[1.72] text-slate-800 dark:text-slate-200"
      >
        {renderInline(line)}
      </p>,
    );
    i += 1;
  }

  return <div className="space-y-2.5">{blocks}</div>;
}

interface CopySchema {
  chatsHeading: string;
  searchPlaceholder: string;
  pinnedHeading: string;
  emptyHistory: string;
  noSearchResults: string;
  buckets: Record<HistoryBucket, string>;
  usageTitle: string;
  usageSubtitle: (count: number) => string;
  newChatTitle: string;
  welcomeTitle: (name: string) => string;
  welcomeDesc: string;
  placeholder: string;
  allBranches: string;
  contextLabel: string;
  chipStudents: string;
  chipFinance: string;
  chipLeads: string;
  chipAttendance: string;
  hintSend: string;
  hintNewline: string;
  copied: string;
  chatCopied: string;
  copyError: string;
  copyBtn: string;
  shareBtn: string;
  retry: string;
  errorFallback: string;
  thinking: string;
  deleteChat: string;
  pinChat: string;
  unpinChat: string;
  clearHistory: string;
  hideSidebar: string;
  showSidebar: string;
  savedCount: (n: number) => string;
  tableLabel: string;
  rowsLabel: (n: number) => string;
  starterCards: StarterCard[];
}

const COPY: Record<Lang, CopySchema> = {
  uz: {
    chatsHeading: "Suhbatlar",
    searchPlaceholder: "Suhbatlarni qidirish",
    pinnedHeading: "Pin qilingan",
    emptyHistory: "Hozircha suhbat yo'q",
    noSearchResults: "Hech narsa topilmadi",
    buckets: {
      today: "Bugun",
      yesterday: "Kecha",
      week: "Oxirgi 7 kun",
      older: "Oldingi",
    },
    usageTitle: "Bugungi faollik",
    usageSubtitle: (count) =>
      `${count} / ${DAILY_SOFT_LIMIT} xabar · joriy brauzer`,
    newChatTitle: "Yangi suhbat",
    welcomeTitle: (name) => `Salom, ${name}`,
    welcomeDesc:
      "O'quv markaz ma'lumotlari asosida tezkor tahlil, jadval va amaliy tavsiyalar oling.",
    placeholder: "EduAI ga savol yozing...",
    allBranches: "Barcha filiallar",
    contextLabel: "faollik",
    chipStudents: "O'quvchilar",
    chipFinance: "Moliya",
    chipLeads: "Lidlar",
    chipAttendance: "Davomat",
    hintSend: "yuborish",
    hintNewline: "yangi qator",
    copied: "Nusxa olindi",
    chatCopied: "Butun suhbat nusxalandi",
    copyError: "Nusxalab bo'lmadi",
    copyBtn: "Copy",
    shareBtn: "Nusxa",
    retry: "Qayta urinish",
    errorFallback: "Javob olishda xatolik yuz berdi.",
    thinking: "O'ylamoqda",
    deleteChat: "O'chirish",
    pinChat: "Mahkamlash",
    unpinChat: "Bo'shatish",
    clearHistory: "Tozalash",
    hideSidebar: "Panelni yashirish",
    showSidebar: "Panelni ochish",
    savedCount: (n) => `${n} ta xabar`,
    tableLabel: "Jadval",
    rowsLabel: (n) => `${n} qator`,
    starterCards: [
      {
        id: "overview",
        tag: "Tahlil",
        title: "Markazning umumiy holati",
        desc: "O'quvchilar, guruhlar va daromadni jadval ko'rinishida solishtiring.",
        prompt:
          "Markazning umumiy holati qanday? Muhim ko'rsatkichlarni jadval ko'rinishida chiqar.",
        icon: Sparkles,
        accent:
          "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
      },
      {
        id: "debtors",
        tag: "Moliya",
        title: "Qarzdorlar bo'yicha tahlil",
        desc: "To'lov kechikishlarini kamaytirish uchun aniq 3 ta qadam.",
        prompt:
          "Qarzdorlar bo'yicha qisqa tahlil ber va undirish uchun 3 ta amaliy tavsiya yoz.",
        icon: Wallet,
        accent:
          "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
      },
      {
        id: "leads",
        tag: "Sotuv",
        title: "Lid konversiyasini oshirish",
        desc: "Yangi murojaatlarni sinov darsi va to'lovga olib o'tish.",
        prompt:
          "Lidlarni o'quvchiga aylantirish ko'rsatkichini oshirish uchun 3 ta tavsiya ber.",
        icon: BarChart3,
        accent:
          "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
      },
      {
        id: "attendance",
        tag: "Davomat",
        title: "Past davomat signallari",
        desc: "Qaysi guruhlarda qatnashish pasayganini tezda aniqlang.",
        prompt:
          "Qaysi guruhlarda davomat pasaygan va ularni ushlab qolish uchun nima qilish kerak?",
        icon: CalendarCheck,
        accent:
          "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
      },
    ],
  },
  ru: {
    chatsHeading: "Чаты",
    searchPlaceholder: "Поиск чатов",
    pinnedHeading: "Закреплённые",
    emptyHistory: "Пока нет диалогов",
    noSearchResults: "Ничего не найдено",
    buckets: {
      today: "Сегодня",
      yesterday: "Вчера",
      week: "Последние 7 дней",
      older: "Ранее",
    },
    usageTitle: "Активность сегодня",
    usageSubtitle: (count) =>
      `${count} / ${DAILY_SOFT_LIMIT} сообщений · локально`,
    newChatTitle: "Новый чат",
    welcomeTitle: (name) => `Привет, ${name}`,
    welcomeDesc:
      "Получайте быструю аналитику, таблицы и практические советы по данным центра.",
    placeholder: "Напишите вопрос для EduAI...",
    allBranches: "Все филиалы",
    contextLabel: "активность",
    chipStudents: "Ученики",
    chipFinance: "Финансы",
    chipLeads: "Лиды",
    chipAttendance: "Посещаемость",
    hintSend: "отправить",
    hintNewline: "новая строка",
    copied: "Скопировано",
    chatCopied: "Весь чат скопирован",
    copyError: "Не удалось скопировать",
    copyBtn: "Copy",
    shareBtn: "Копия",
    retry: "Повторить",
    errorFallback: "Ошибка при получении ответа.",
    thinking: "Думаю",
    deleteChat: "Удалить",
    pinChat: "Закрепить",
    unpinChat: "Открепить",
    clearHistory: "Очистить",
    hideSidebar: "Скрыть панель",
    showSidebar: "Показать панель",
    savedCount: (n) => `${n} сообщ.`,
    tableLabel: "Таблица",
    rowsLabel: (n) => `${n} строк`,
    starterCards: [
      {
        id: "overview",
        tag: "Анализ",
        title: "Общее состояние центра",
        desc: "Сравните учеников, группы и выручку в удобной таблице.",
        prompt:
          "Какое общее состояние центра? Покажи ключевые показатели в таблице.",
        icon: Sparkles,
        accent:
          "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
      },
      {
        id: "debtors",
        tag: "Финансы",
        title: "Разбор задолженностей",
        desc: "3 конкретных шага для снижения просрочек по оплатам.",
        prompt: "Сделай краткий анализ должников и дай 3 практических шага.",
        icon: Wallet,
        accent:
          "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
      },
      {
        id: "leads",
        tag: "Продажи",
        title: "Рост конверсии лидов",
        desc: "Как быстрее переводить заявки на пробный урок и оплату.",
        prompt: "Дай 3 рекомендации для повышения конверсии лидов в ученики.",
        icon: BarChart3,
        accent:
          "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
      },
      {
        id: "attendance",
        tag: "Посещаемость",
        title: "Сигналы пропусков",
        desc: "Найдите группы со снижением посещаемости и план удержания.",
        prompt: "В каких группах упала посещаемость и как удержать учеников?",
        icon: CalendarCheck,
        accent:
          "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
      },
    ],
  },
  en: {
    chatsHeading: "Chats",
    searchPlaceholder: "Search chats",
    pinnedHeading: "Pinned",
    emptyHistory: "No conversations yet",
    noSearchResults: "No matches found",
    buckets: {
      today: "Today",
      yesterday: "Yesterday",
      week: "Previous 7 days",
      older: "Older",
    },
    usageTitle: "Today's activity",
    usageSubtitle: (count) =>
      `${count} / ${DAILY_SOFT_LIMIT} messages · local session`,
    newChatTitle: "New chat",
    welcomeTitle: (name) => `Hi, ${name}`,
    welcomeDesc:
      "Get instant analysis, structured tables, and practical tips from your center data.",
    placeholder: "Ask EduAI anything...",
    allBranches: "All branches",
    contextLabel: "activity",
    chipStudents: "Students",
    chipFinance: "Finance",
    chipLeads: "Leads",
    chipAttendance: "Attendance",
    hintSend: "send",
    hintNewline: "new line",
    copied: "Copied",
    chatCopied: "Conversation copied",
    copyError: "Could not copy",
    copyBtn: "Copy",
    shareBtn: "Copy",
    retry: "Retry",
    errorFallback: "Failed to get a response.",
    thinking: "Thinking",
    deleteChat: "Delete",
    pinChat: "Pin",
    unpinChat: "Unpin",
    clearHistory: "Clear",
    hideSidebar: "Hide sidebar",
    showSidebar: "Show sidebar",
    savedCount: (n) => `${n} msgs`,
    tableLabel: "Table",
    rowsLabel: (n) => `${n} rows`,
    starterCards: [
      {
        id: "overview",
        tag: "Analysis",
        title: "Overall center status",
        desc: "Compare students, groups, and revenue in one table.",
        prompt:
          "What is the overall status of the center? Show key metrics in a table.",
        icon: Sparkles,
        accent:
          "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
      },
      {
        id: "debtors",
        tag: "Finance",
        title: "Overdue debtors review",
        desc: "3 practical steps to reduce late tuition balances.",
        prompt:
          "Give a short analysis of debtors and 3 practical collection tips.",
        icon: Wallet,
        accent:
          "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
      },
      {
        id: "leads",
        tag: "Sales",
        title: "Boost lead conversion",
        desc: "Turn more inquiries into trial lessons and enrollments.",
        prompt: "Give 3 recommendations to improve lead-to-student conversion.",
        icon: BarChart3,
        accent:
          "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
      },
      {
        id: "attendance",
        tag: "Attendance",
        title: "Attendance drop signals",
        desc: "Spot groups with lower attendance and retention steps.",
        prompt:
          "Which groups show lower attendance and what should we do next?",
        icon: CalendarCheck,
        accent:
          "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
      },
    ],
  },
};

export function AiChatPage() {
  const { user } = useAuth();
  const { activeBranch, activeBranchId } = useBranch();
  const { lang } = useLanguage();
  const c = COPY[lang];

  const storageKey = `edulo_ai_chats_v1_${user?.id ?? "guest"}`;

  const [sessions, setSessions] = useState<ChatSession[]>(() =>
    loadSessions(storageKey),
  );
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const initial = loadSessions(storageKey);
    return initial[0]?.id ?? null;
  });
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

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const streamTimerRef = useRef<number | null>(null);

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

  const usagePercent = Math.min(
    100,
    Math.round((todayMessageCount / DAILY_SOFT_LIMIT) * 100),
  );

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Admin";
  const initials = (user?.full_name ?? "ED")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const branchLabel = activeBranch?.name || c.allBranches;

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
    if (activeSessionId === id) {
      stopStream();
    }
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(next[0]?.id ?? null);
      }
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
            ? {
                ...s,
                updatedAt: now,
                messages: [...s.messages, userMsg],
              }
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
    } catch (err) {
      const msg = extractAiError(err) || c.errorFallback;
      toast.error(msg);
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
          onClick={() => {
            stopStream();
            setActiveSessionId(session.id);
            setMobileHistoryOpen(false);
          }}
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
            onClick={() => handleTogglePin(session.id)}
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
            onClick={() => handleDeleteSession(session.id)}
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

  const renderSidebarBody = (isMobile = false) => (
    <>
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
          {c.chatsHeading}
        </h3>
        <div className="flex items-center gap-0.5">
          {!isMobile && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              title={c.hideSidebar}
              aria-label={c.hideSidebar}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleNewChat}
            title={c.newChatTitle}
            aria-label={c.newChatTitle}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(false)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-900/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.08]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search chats input */}
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-900/[0.06] bg-white/70 px-2.5 py-2 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-950/45">
        <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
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
            onClick={() => setSearchQuery("")}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Real chat history only */}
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

      {/* Bottom activity card */}
      <div className="mt-4 rounded-2xl border border-slate-900/[0.06] bg-white/60 p-3.5 shadow-xs dark:border-white/[0.08] dark:bg-white/[0.04]">
        <div className="flex items-center justify-between text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
            <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
            {c.usageTitle}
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
            {c.usageSubtitle(todayMessageCount)}
          </p>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="shrink-0 text-[10.5px] font-medium text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
            >
              {c.clearHistory}
            </button>
          )}
        </div>
      </div>
    </>
  );

  const ringRadius = 6;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (usagePercent / 100) * ringCircumference;

  const chipItems = [
    { label: c.chipStudents, icon: Users },
    { label: c.chipFinance, icon: Wallet },
    { label: c.chipLeads, icon: BarChart3 },
    { label: c.chipAttendance, icon: CalendarCheck },
  ];

  return (
    <div
      className={`grid h-[calc(100vh-7.5rem)] min-h-[620px] gap-4 ${
        sidebarOpen
          ? "grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)]"
          : "grid-cols-1"
      }`}
    >
      {/* Left Chats Sidebar */}
      {sidebarOpen && (
        <aside className="hidden min-h-0 flex-col rounded-[26px] border border-white/85 bg-white/64 p-3.5 shadow-[0_14px_38px_-22px_rgba(15,23,42,0.18)] backdrop-blur-2xl lg:flex dark:border-white/[0.08] dark:bg-slate-900/70 dark:shadow-[0_18px_42px_-24px_rgba(0,0,0,0.65)]">
          {renderSidebarBody(false)}
        </aside>
      )}

      {/* Main Open Chat Workspace */}
      <section className="relative flex min-h-0 flex-col overflow-hidden rounded-[26px] border border-white/65 bg-white/28 p-3 shadow-[0_14px_42px_-26px_rgba(15,23,42,0.2)] backdrop-blur-xl sm:p-4 dark:border-white/[0.06] dark:bg-slate-950/32">
        {/* Soft ambient aurora glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.2)_0%,rgba(236,72,153,0.12)_46%,transparent_72%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(99,102,241,0.22)_0%,rgba(14,165,233,0.1)_48%,transparent_74%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 right-12 h-[220px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.14)_0%,transparent_70%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(236,72,153,0.12)_0%,transparent_70%)]"
        />

        {/* Top Minimal Sub-bar */}
        <div className="relative z-10 mb-2 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title={c.showSidebar}
                aria-label={c.showSidebar}
                className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/80 bg-white/65 text-slate-600 shadow-xs backdrop-blur-md transition-colors hover:bg-white lg:flex dark:border-white/[0.09] dark:bg-slate-900/65 dark:text-slate-300"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/80 bg-white/65 text-slate-600 shadow-xs backdrop-blur-md lg:hidden dark:border-white/[0.09] dark:bg-slate-900/65 dark:text-slate-300"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>

            <h3 className="truncate text-[14.5px] font-bold tracking-tight text-slate-900 dark:text-white">
              {activeSession?.title ?? c.newChatTitle}
            </h3>

            <span className="hidden shrink-0 items-center gap-1 rounded-full border border-white/85 bg-white/75 px-2.5 py-0.5 text-[11.5px] font-semibold text-slate-700 shadow-xs backdrop-blur-md sm:inline-flex dark:border-white/[0.1] dark:bg-white/[0.07] dark:text-slate-100">
              <Sparkles className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
              EduAI
            </span>

            <span className="hidden text-[11.5px] text-slate-500 md:inline dark:text-slate-400">
              {messages.length > 0
                ? c.savedCount(messages.length)
                : branchLabel}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white ring-2 ring-white/70 sm:flex dark:bg-white dark:text-slate-950 dark:ring-white/20">
              {initials}
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleCopyWholeChat}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 text-[12px] font-medium text-slate-700 shadow-xs backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.09] dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12]"
              >
                {copiedId === "whole-chat" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{c.shareBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-slate-900 px-3.5 text-[12px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.5)] transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{c.newChatTitle}</span>
            </button>
          </div>
        </div>

        {/* Message Thread / Bento Empty State */}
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
                      onClick={() => void sendMessage(card.prompt, card.tag)}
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
                    <div
                      key={msg.id}
                      className="flex flex-col items-end gap-1.5"
                    >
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
                const displayContent = isStreaming
                  ? streamingText
                  : msg.content;

                return (
                  <div key={msg.id} className="group flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
                      <Sparkles
                        className={`h-3.5 w-3.5 ${isStreaming ? "animate-pulse" : ""}`}
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <FormattedMessage
                        content={displayContent}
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
                            onClick={() => void handleCopy(msg.id, msg.content)}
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

              {/* Clean Gemini/ChatGPT/Claude-style Thinking indicator */}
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
                    onClick={() => void sendMessage(lastFailedPrompt)}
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

        {/* Floating Bottom Composer */}
        <div className="relative z-10 mx-auto mt-auto w-full max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-[24px] border border-white/90 bg-white/85 p-3 shadow-[0_16px_42px_-18px_rgba(15,23,42,0.25)] backdrop-blur-2xl dark:border-white/[0.11] dark:bg-slate-900/82"
          >
            {selectedTag && (
              <div className="mb-1.5 flex items-center gap-1.5 px-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.045] px-2.5 py-1 text-[11.5px] font-medium text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-slate-200">
                  <Sparkles className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
                  {selectedTag}
                  <button
                    type="button"
                    onClick={() => setSelectedTag(null)}
                    className="ml-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={c.placeholder}
              disabled={loading}
              className="w-full resize-none px-1.5 py-1 text-[14px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
              style={{
                backgroundColor: "transparent",
                border: "none",
                boxShadow: "none",
                backdropFilter: "none",
                WebkitBackdropFilter: "none",
              }}
            />

            <div className="mt-1.5 flex items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {chipItems.map(({ label, icon: Icon }) => {
                  const active = selectedTag === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        setSelectedTag((prev) =>
                          prev === label ? null : label,
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all ${
                        active
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                          : "bg-slate-900/[0.045] text-slate-600 hover:bg-slate-900/[0.09] dark:bg-white/[0.07] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:inline-flex dark:text-slate-400">
                  <svg className="h-4 w-4 -rotate-90" viewBox="0 0 16 16">
                    <circle
                      cx="8"
                      cy="8"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.2"
                      strokeWidth="2"
                    />
                    <circle
                      cx="8"
                      cy="8"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="tabular-nums">
                    {usagePercent}% {c.contextLabel}
                  </span>
                </span>

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_8px_18px_-6px_rgba(15,23,42,0.55)] transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>

          <p className="mt-2 text-center text-[10.5px] text-slate-500/80 dark:text-slate-400/80">
            <kbd className="rounded bg-white/60 px-1 py-0.5 font-mono text-[10px] dark:bg-white/10">
              ↵
            </kbd>{" "}
            {c.hintSend} ·{" "}
            <kbd className="rounded bg-white/60 px-1 py-0.5 font-mono text-[10px] dark:bg-white/10">
              ⇧↵
            </kbd>{" "}
            {c.hintNewline}
          </p>
        </div>
      </section>

      {/* Mobile History Drawer */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileHistoryOpen(false)}
        >
          <div
            className="flex h-full w-[290px] max-w-[85vw] flex-col border-r border-white/20 bg-white/92 p-4 backdrop-blur-2xl dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarBody(true)}
          </div>
        </div>
      )}
    </div>
  );
}
