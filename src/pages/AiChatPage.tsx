import { AxiosError } from "axios";
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  History,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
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
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

type ActiveTab = "chat" | "prompts";
type HistoryBucket = "today" | "yesterday" | "week" | "older";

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

function FormattedMessage({ content }: { content: string }) {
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
          className="my-2.5 overflow-x-auto rounded-2xl border border-white/80 bg-white/70 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-900/60"
        >
          <table className="w-full min-w-[420px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-900/[0.06] dark:border-white/[0.07]">
                {headers.map((h, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-3.5 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400"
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
                      className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-200 ${
                        cIdx === 0
                          ? "font-medium text-slate-900 dark:text-white"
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
          className="mt-2 text-[14px] font-bold text-slate-900 dark:text-white"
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
          className="space-y-1.5 pl-4 text-[14px] leading-relaxed text-slate-700 dark:text-slate-200"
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
          className="space-y-1.5 pl-4 text-[14px] leading-relaxed text-slate-700 dark:text-slate-200"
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
        className="text-[14px] leading-[1.6] text-slate-700 dark:text-slate-200"
      >
        {renderInline(line)}
      </p>,
    );
    i += 1;
  }

  return <div className="space-y-2">{blocks}</div>;
}

interface PromptTemplate {
  title: string;
  desc: string;
  prompt: string;
  tag: string;
}

interface CopySchema {
  tabChat: string;
  tabPrompts: string;
  historyBtn: string;
  newChat: string;
  chatsHeading: string;
  emptyChats: string;
  buckets: Record<HistoryBucket, string>;
  usageTitle: string;
  usageSubtitle: string;
  welcomeTitle: (name: string) => string;
  welcomeDesc: string;
  placeholder: string;
  contextHeading: string;
  allBranches: string;
  modules: {
    students: { label: string; sub: string };
    groups: { label: string; sub: string };
    finance: { label: string; sub: string };
    leads: { label: string; sub: string };
    attendance: { label: string; sub: string };
    courses: { label: string; sub: string };
  };
  activityTitle: string;
  activitySub: string;
  msgsLabel: string;
  refreshedLabel: string;
  justNow: string;
  scopeLabel: string;
  tryAsking: string;
  quickActionsLabel: string;
  quickActions: { title: string; sub: string; prompt: string }[];
  tryPrompts: string[];
  templates: PromptTemplate[];
  chipStudents: string;
  chipFinance: string;
  chipLeads: string;
  copied: string;
  copyError: string;
  retry: string;
  errorFallback: string;
  thinking: string;
  deleteChat: string;
  clearHistory: string;
  roleLabel: string;
}

const COPY: Record<Lang, CopySchema> = {
  uz: {
    tabChat: "Chat",
    tabPrompts: "Tayyor savollar",
    historyBtn: "Tarix",
    newChat: "Yangi chat",
    chatsHeading: "Suhbatlar",
    emptyChats: "Hozircha suhbat yo'q",
    buckets: {
      today: "Bugun",
      yesterday: "Kecha",
      week: "Shu hafta",
      older: "O'tgan hafta",
    },
    usageTitle: "Bugungi faollik",
    usageSubtitle: "Xabarlar · Joriy brauzer",
    welcomeTitle: (name) => `Salom, ${name}`,
    welcomeDesc: "Qaysi ko'rsatkich yoki muammo bo'yicha tahlil qilaylik?",
    placeholder:
      "EduAI dan o'quvchilar, to'lovlar yoki lidlar haqida so'rang...",
    contextHeading: "Kontekst",
    allBranches: "Barcha filiallar",
    modules: {
      students: { label: "O'quvchilar", sub: "Faol va arxiv bazasi" },
      groups: { label: "Guruhlar", sub: "Dars jadvali va oqim" },
      finance: { label: "Moliya", sub: "To'lovlar va qarzdorlik" },
      leads: { label: "Lidlar", sub: "Voronka va statuslar" },
      attendance: { label: "Davomat", sub: "Kunlik qatnashish" },
      courses: { label: "Kurslar", sub: "Yo'nalishlar va narxlar" },
    },
    activityTitle: "Suhbat faolligi",
    activitySub: "7 kun",
    msgsLabel: "ta xabar",
    refreshedLabel: "Yangilandi",
    justNow: "Hozir",
    scopeLabel: "Qamrov",
    tryAsking: "So'rab ko'ring",
    quickActionsLabel: "Tavsiya etilgan tahlillar",
    quickActions: [
      {
        title: "Qarzdorlar tahlili",
        sub: "Eng muhim 3 ta harakat",
        prompt:
          "Qarzdorlar bo'yicha qisqa tahlil ber va undirish uchun 3 ta amaliy tavsiya yoz",
      },
      {
        title: "Lidlar konversiyasi",
        sub: "Voronkani kuchaytirish",
        prompt:
          "Lidlarni o'quvchiga aylantirish ko'rsatkichini oshirish uchun 3 ta tavsiya ber",
      },
      {
        title: "Umumiy holat",
        sub: "Qisqa rahbar xulosasi",
        prompt:
          "Markazning umumiy holati qanday? Muhim ko'rsatkichlarni jadval ko'rinishida chiqar",
      },
    ],
    tryPrompts: [
      "“Oxirgi davomat bo'yicha qaysi guruhlarda pasayish bor?”",
      "“Bu oy daromadni oshirish uchun 3 ta tezkor qadam ber”",
    ],
    templates: [
      {
        title: "Haftalik direktor hisoboti",
        desc: "O'quvchilar, moliya, lidlar va davomat bo'yicha ixcham executive summary.",
        prompt:
          "Markazning haftalik holati bo'yicha rahbar uchun qisqa hisobot tuzib ber.",
        tag: "Tahlil",
      },
      {
        title: "Qarzdorlar bilan ishlash rejasi",
        desc: "Qarzdorlikni kamaytirish uchun bosqichma-bosqich eslatma strategiyasi.",
        prompt:
          "Qarzdorlarni kamaytirish bo'yicha aniq 3 bosqichli reja va yumshoq eslatma matni yoz.",
        tag: "Moliya",
      },
      {
        title: "Lid konversiyasini oshirish",
        desc: "Yangi murojaatlarni sinov darsiga va to'lovga olib o'tish bo'yicha maslahatlar.",
        prompt:
          "Lidlarni sinov darsiga tezroq yozdirish va konversiyani oshirish bo'yicha amaliy tavsiyalar ber.",
        tag: "Sotuv",
      },
      {
        title: "Davomat va ushlab qolish",
        desc: "O'quvchilar chiqib ketishining oldini olish uchun erta signallar.",
        prompt:
          "Davomat pasaygan o'quvchilar bilan qanday ishlash kerak? 4 ta amaliy qadam ber.",
        tag: "Ta'lim",
      },
      {
        title: "Ota-onalar uchun xabar",
        desc: "Oylik natija va to'lov bo'yicha xushmuomala Telegram xabar shabloni.",
        prompt:
          "Ota-onalar uchun o'quvchining davomati va oylik rivojlanishi haqida chiroyli xabar matni yoz.",
        tag: "Aloqa",
      },
      {
        title: "Filiallar solishtirmasi",
        desc: "Filiallar samaradorligini jadval va asosiy farqlar bilan ko'rish.",
        prompt:
          "Filiallar va kurslar holatini taqqoslab, qaysi yo'nalishga e'tibor berish kerakligini ayt.",
        tag: "Strategiya",
      },
    ],
    chipStudents: "O'quvchilar",
    chipFinance: "Moliya",
    chipLeads: "Lidlar",
    copied: "Nusxa olindi",
    copyError: "Nusxalab bo'lmadi",
    retry: "Qayta urinish",
    errorFallback: "Javob olishda xatolik yuz berdi.",
    thinking: "Tahlil qilinmoqda...",
    deleteChat: "Suhbatni o'chirish",
    clearHistory: "Hammasini tozalash",
    roleLabel: "Rol",
  },
  ru: {
    tabChat: "Чат",
    tabPrompts: "Готовые запросы",
    historyBtn: "История",
    newChat: "Новый чат",
    chatsHeading: "Чаты",
    emptyChats: "Пока нет диалогов",
    buckets: {
      today: "Сегодня",
      yesterday: "Вчера",
      week: "На этой неделе",
      older: "Ранее",
    },
    usageTitle: "Активность сегодня",
    usageSubtitle: "Сообщений · Локальная сессия",
    welcomeTitle: (name) => `Привет, ${name}`,
    welcomeDesc: "Какой показатель или задачу разберём сегодня?",
    placeholder: "Спросите EduAI об учениках, оплатах или лидах...",
    contextHeading: "Контекст",
    allBranches: "Все филиалы",
    modules: {
      students: { label: "Ученики", sub: "Активная база и архив" },
      groups: { label: "Группы", sub: "Расписание и потоки" },
      finance: { label: "Финансы", sub: "Оплаты и задолженности" },
      leads: { label: "Лиды", sub: "Воронка и статусы" },
      attendance: { label: "Посещаемость", sub: "Ежедневный учёт" },
      courses: { label: "Курсы", sub: "Направления и тарифы" },
    },
    activityTitle: "Активность чатов",
    activitySub: "7 дней",
    msgsLabel: "сообщений",
    refreshedLabel: "Обновлено",
    justNow: "Сейчас",
    scopeLabel: "Охват",
    tryAsking: "Попробуйте спросить",
    quickActionsLabel: "Рекомендуемые разборы",
    quickActions: [
      {
        title: "Анализ должников",
        sub: "3 шага по возврату",
        prompt: "Сделай краткий анализ должников и дай 3 практических совета",
      },
      {
        title: "Конверсия лидов",
        sub: "Усилить воронку",
        prompt: "Дай 3 рекомендации для повышения конверсии лидов в ученики",
      },
      {
        title: "Общее состояние",
        sub: "Сводка для директора",
        prompt:
          "Какое общее состояние центра? Покажи ключевые показатели в таблице",
      },
    ],
    tryPrompts: [
      "«В каких группах просела посещаемость за последнее время?»",
      "«Дай 3 быстрых шага для роста выручки в этом месяце»",
    ],
    templates: [
      {
        title: "Еженедельная сводка",
        desc: "Краткий отчёт для руководителя по ученикам, финансам и лидам.",
        prompt: "Составь краткий еженедельный отчёт о состоянии центра.",
        tag: "Анализ",
      },
      {
        title: "План по должникам",
        desc: "Пошаговая стратегия снижения задолженности.",
        prompt:
          "Составь 3-шаговый план работы с должниками и текст мягкого напоминания.",
        tag: "Финансы",
      },
      {
        title: "Рост конверсии лидов",
        desc: "Как быстрее переводить заявки на пробный урок.",
        prompt:
          "Дай практические советы по повышению конверсии лидов на пробный урок.",
        tag: "Продажи",
      },
      {
        title: "Удержание учеников",
        desc: "Работа с пропусками и ранними сигналами оттока.",
        prompt:
          "Как работать с учениками, у которых снизилась посещаемость? Дай 4 шага.",
        tag: "Обучение",
      },
      {
        title: "Сообщение родителям",
        desc: "Вежливый шаблон для Telegram о результатах за месяц.",
        prompt:
          "Напиши вежливое сообщение родителям о посещаемости и прогрессе ученика.",
        tag: "Связь",
      },
      {
        title: "Сравнение филиалов",
        desc: "Наглядное сравнение эффективности филиалов и курсов.",
        prompt: "Сравни состояние филиалов и курсов и укажи, где нужен фокус.",
        tag: "Стратегия",
      },
    ],
    chipStudents: "Ученики",
    chipFinance: "Финансы",
    chipLeads: "Лиды",
    copied: "Скопировано",
    copyError: "Не удалось скопировать",
    retry: "Повторить",
    errorFallback: "Ошибка при получении ответа.",
    thinking: "Анализирую...",
    deleteChat: "Удалить чат",
    clearHistory: "Очистить всё",
    roleLabel: "Роль",
  },
  en: {
    tabChat: "Chat",
    tabPrompts: "Saved prompts",
    historyBtn: "History",
    newChat: "New chat",
    chatsHeading: "Chats",
    emptyChats: "No conversations yet",
    buckets: {
      today: "Today",
      yesterday: "Yesterday",
      week: "This week",
      older: "Last week",
    },
    usageTitle: "Today's activity",
    usageSubtitle: "Messages · Local browser session",
    welcomeTitle: (name) => `Hi, ${name}`,
    welcomeDesc: "Which metric or issue should we analyze today?",
    placeholder: "Ask EduAI about students, payments, or leads...",
    contextHeading: "Context",
    allBranches: "All branches",
    modules: {
      students: { label: "Students", sub: "Active & archived roster" },
      groups: { label: "Groups", sub: "Schedules & cohorts" },
      finance: { label: "Finance", sub: "Payments & balances" },
      leads: { label: "Leads", sub: "Pipeline & statuses" },
      attendance: { label: "Attendance", sub: "Daily check-ins" },
      courses: { label: "Courses", sub: "Programs & pricing" },
    },
    activityTitle: "Chat activity",
    activitySub: "7 days",
    msgsLabel: "messages",
    refreshedLabel: "Data refreshed",
    justNow: "Just now",
    scopeLabel: "Scope",
    tryAsking: "Try asking",
    quickActionsLabel: "Recommended plays",
    quickActions: [
      {
        title: "Debtors overview",
        sub: "3 recovery steps",
        prompt:
          "Give a concise analysis of debtors and 3 practical collection tips",
      },
      {
        title: "Lead conversion",
        sub: "Strengthen the funnel",
        prompt: "Give 3 recommendations to improve lead-to-student conversion",
      },
      {
        title: "Center health",
        sub: "Executive snapshot",
        prompt:
          "What is the overall status of the center? Summarize key metrics in a table",
      },
    ],
    tryPrompts: [
      "“Which groups showed declining attendance recently?”",
      "“Suggest 3 quick steps to boost revenue this month”",
    ],
    templates: [
      {
        title: "Weekly executive recap",
        desc: "Compact summary across students, finance, leads, and attendance.",
        prompt:
          "Prepare a short weekly executive report on the center's performance.",
        tag: "Analysis",
      },
      {
        title: "Debtor recovery plan",
        desc: "Step-by-step plan plus a polite reminder draft.",
        prompt:
          "Create a 3-step plan to reduce overdue balances and a polite reminder message.",
        tag: "Finance",
      },
      {
        title: "Boost lead conversion",
        desc: "Move inquiries to trial lessons and enrollment faster.",
        prompt:
          "Give practical advice on converting more leads into trial lessons and enrollments.",
        tag: "Sales",
      },
      {
        title: "Student retention",
        desc: "Early action playbook for declining attendance.",
        prompt:
          "How should we follow up with students whose attendance drops? Give 4 steps.",
        tag: "Academics",
      },
      {
        title: "Parent update draft",
        desc: "Friendly Telegram update on progress and attendance.",
        prompt:
          "Write a polite Telegram message template for parents covering monthly progress.",
        tag: "Comms",
      },
      {
        title: "Branch comparison",
        desc: "Compare branches and courses in a structured view.",
        prompt:
          "Compare our branches and courses and highlight where to focus next.",
        tag: "Strategy",
      },
    ],
    chipStudents: "Students",
    chipFinance: "Finance",
    chipLeads: "Leads",
    copied: "Copied",
    copyError: "Could not copy",
    retry: "Retry",
    errorFallback: "Failed to get a response.",
    thinking: "Thinking...",
    deleteChat: "Delete chat",
    clearHistory: "Clear all",
    roleLabel: "Role",
  },
};

const GLASS_PANEL =
  "rounded-[24px] border border-white/80 bg-white/62 shadow-[0_12px_36px_-20px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-slate-900/68 dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65)]";

const GLASS_PILL_BTN =
  "inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/68 px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-xs backdrop-blur-md transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.09] dark:bg-slate-900/65 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white";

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
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [referenceNow, setReferenceNow] = useState<number>(() => getNow());

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    saveSessions(storageKey, sessions);
  }, [sessions, storageKey]);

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
  }, [messages.length, loading]);

  const groupedSessions = useMemo(() => {
    const groups: Record<HistoryBucket, ChatSession[]> = {
      today: [],
      yesterday: [],
      week: [],
      older: [],
    };
    const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    for (const s of sorted) {
      groups[getHistoryBucket(s.updatedAt, referenceNow)].push(s);
    }
    return groups;
  }, [sessions, referenceNow]);

  const activityStats = useMemo(() => {
    const todayStart = getStartOfDay(referenceNow);
    const days = Array.from({ length: 7 }, (_, idx) => {
      const start = todayStart - (6 - idx) * 86_400_000;
      const end = start + 86_400_000;
      let count = 0;
      for (const s of sessions) {
        for (const m of s.messages) {
          if (m.createdAt >= start && m.createdAt < end) count += 1;
        }
      }
      return { start, count };
    });

    const todayCount = days[6]?.count ?? 0;
    const totalMessages = sessions.reduce(
      (acc, s) => acc + s.messages.length,
      0,
    );
    const maxDay = Math.max(1, ...days.map((d) => d.count));

    return { days, todayCount, totalMessages, maxDay };
  }, [sessions, referenceNow]);

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Admin";
  const branchLabel = activeBranch?.name || c.allBranches;

  const handleNewChat = () => {
    setActiveSessionId(null);
    setActiveTab("chat");
    setLastFailedPrompt(null);
    setMobileHistoryOpen(false);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setSessions([]);
    setActiveSessionId(null);
    setLastFailedPrompt(null);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(c.copied);
      setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1800,
      );
    } catch {
      toast.error(c.copyError);
    }
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setActiveTab("chat");
    setInput("");
    setLastFailedPrompt(null);

    const now = getNow();
    setReferenceNow(now);

    const userMsg: ChatMessage = {
      id: createId("user"),
      role: "user",
      content: text,
      createdAt: now,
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
        title: text.length > 42 ? `${text.slice(0, 42)}...` : text,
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
        message: text,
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
    } catch (err) {
      const msg = extractAiError(err) || c.errorFallback;
      toast.error(msg);
      setLastFailedPrompt(text);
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

  const usagePercent = Math.min(
    100,
    Math.round((activityStats.todayCount / DAILY_SOFT_LIMIT) * 100),
  );

  const contextModules = [
    { icon: Users, ...c.modules.students },
    { icon: BookOpen, ...c.modules.groups },
    { icon: Wallet, ...c.modules.finance },
    { icon: BarChart3, ...c.modules.leads },
    { icon: CalendarCheck, ...c.modules.attendance },
    { icon: Database, ...c.modules.courses },
  ];

  const renderHistoryContent = () => (
    <>
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-[14px] font-bold text-slate-900 dark:text-white">
          {c.chatsHeading}
        </h3>
        {sessions.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            title={c.clearHistory}
            className="text-[11px] font-medium text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-400"
          >
            {c.clearHistory}
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-0.5">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/70 px-3 py-8 text-center dark:border-white/[0.1]">
            <MessageSquare className="mb-2 h-5 w-5 text-slate-400" />
            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              {c.emptyChats}
            </p>
          </div>
        ) : (
          (["today", "yesterday", "week", "older"] as HistoryBucket[]).map(
            (bucket) => {
              const items = groupedSessions[bucket];
              if (items.length === 0) return null;
              return (
                <div key={bucket} className="space-y-1">
                  <p className="px-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {c.buckets[bucket]}
                  </p>
                  {items.map((session) => {
                    const isActive =
                      session.id === activeSessionId && activeTab === "chat";
                    return (
                      <div
                        key={session.id}
                        className={`group flex items-center gap-2 rounded-xl px-2.5 py-2 transition-all ${
                          isActive
                            ? "bg-white/95 text-slate-900 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.22)] dark:bg-white/[0.12] dark:text-white"
                            : "text-slate-600 hover:bg-white/55 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSessionId(session.id);
                            setActiveTab("chat");
                            setMobileHistoryOpen(false);
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                              isActive
                                ? "border-slate-900 bg-slate-900 dark:border-white dark:bg-white"
                                : "border-slate-300 bg-transparent dark:border-slate-600"
                            }`}
                          />
                          <span className="truncate text-[12.5px] font-medium">
                            {session.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id)}
                          aria-label={c.deleteChat}
                          className="shrink-0 rounded-md p-1 text-slate-400 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            },
          )
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-slate-900/[0.05] bg-slate-900/[0.035] p-3 dark:border-white/[0.07] dark:bg-white/[0.04]">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {c.usageTitle}
          </span>
          <span className="font-num font-semibold text-slate-700 tabular-nums dark:text-slate-200">
            {activityStats.todayCount} / {DAILY_SOFT_LIMIT}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1]">
          <div
            className="h-full rounded-full bg-slate-900 transition-all duration-300 dark:bg-white"
            style={{ width: `${usagePercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
          {c.usageSubtitle}
        </p>
      </div>
    </>
  );

  return (
    <div className="relative flex h-[calc(100dvh-5.5rem)] min-h-[640px] flex-col overflow-hidden rounded-[28px] border border-white/75 bg-white/25 p-2 shadow-[0_18px_55px_-28px_rgba(50,65,120,.28)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-slate-950/30 sm:p-2.5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-8 h-80 w-80 rounded-full bg-sky-200/55 blur-[105px] dark:bg-blue-900/20" />
        <div className="absolute left-[34%] top-0 h-96 w-96 rounded-full bg-amber-100/55 blur-[120px] dark:bg-amber-900/10" />
        <div className="absolute right-[5%] top-16 h-[30rem] w-[30rem] rounded-full bg-pink-200/55 blur-[130px] dark:bg-fuchsia-900/15" />
      </div>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {/* Top Toolbar */}
        <div className="flex min-h-[48px] items-center justify-between gap-3 border-b border-white/55 px-3 pb-2 pt-1 dark:border-white/[0.07]">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
              {sessions.find((session) => session.id === activeSessionId)
                ?.title ?? c.tabChat}
            </div>
            <div className="mt-0.5 truncate text-[10.5px] text-slate-500 dark:text-slate-400">
              {branchLabel}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("chat")}
              className={`hidden rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${activeTab === "chat" ? "bg-white/80 text-slate-900 shadow-sm" : "text-slate-500 hover:bg-white/50"}`}
            >
              {c.tabChat}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("prompts")}
              className={`hidden rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${activeTab === "prompts" ? "bg-white/80 text-slate-900 shadow-sm" : "text-slate-500 hover:bg-white/50"}`}
            >
              {c.tabPrompts}
            </button>
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className={`${GLASS_PILL_BTN} lg:hidden`}
            >
              <History className="h-3.5 w-3.5" />
              <span>{c.historyBtn}</span>
            </button>
            <div className={`${GLASS_PILL_BTN} hidden sm:inline-flex`}>
              <Building2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span className="max-w-[140px] truncate">{branchLabel}</span>
            </div>
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-[12px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(15,23,42,.55)] transition-all hover:bg-slate-800 active:scale-[0.98] dark:bg-white dark:text-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{c.newChat}</span>
            </button>
          </div>
        </div>

        {/* 3-Column Copilot Workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 pt-2 lg:grid-cols-[214px_minmax(0,1fr)]">
          {/* Left Panel: Chats History */}
          <aside
            className={`${GLASS_PANEL} hidden min-h-0 flex-col rounded-[22px] border border-white/75 bg-white/55 p-3 shadow-[0_14px_38px_-24px_rgba(15,23,42,.25)] backdrop-blur-2xl lg:flex`}
          >
            {renderHistoryContent()}
          </aside>

          {/* Center: Floating Chat Canvas */}
          <section className="flex min-h-0 min-w-0 flex-col rounded-[22px] border border-white/35 bg-white/[0.08] px-2 pb-2 backdrop-blur-sm">
            {activeTab === "prompts" ? (
              <div className="flex-1 overflow-y-auto pr-1">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {c.templates.map((tpl) => (
                    <button
                      key={tpl.title}
                      type="button"
                      onClick={() => void sendMessage(tpl.prompt)}
                      className={`${GLASS_PANEL} flex flex-col items-start gap-2 p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-white/80 dark:hover:bg-slate-900/80`}
                    >
                      <span className="rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                        {tpl.tag}
                      </span>
                      <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">
                        {tpl.title}
                      </h4>
                      <p className="text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {tpl.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-2 pb-4 pt-2">
                {messages.length === 0 ? (
                  <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-8 text-center sm:py-14">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.55)] dark:bg-white dark:text-slate-950">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {c.welcomeTitle(firstName)}
                    </h3>
                    <p className="mt-1.5 max-w-md text-[14px] text-slate-500 dark:text-slate-400">
                      {c.welcomeDesc}
                    </p>

                    <div className="mt-7 w-full text-left">
                      <p className="mb-2.5 px-1 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                        {c.quickActionsLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {c.quickActions.map((action, idx) => {
                          const Icon =
                            [Wallet, BarChart3, Sparkles][idx] ?? Sparkles;
                          return (
                            <button
                              key={action.title}
                              type="button"
                              onClick={() => void sendMessage(action.prompt)}
                              className="flex flex-col items-start gap-2.5 rounded-2xl border border-white/80 bg-white/70 p-3.5 text-left shadow-xs backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/90 dark:border-white/[0.08] dark:bg-slate-900/65 dark:hover:bg-slate-800/80"
                            >
                              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900/[0.05] text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                                  {action.title}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                                  {action.sub}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-3xl space-y-5">
                    {messages.map((msg) =>
                      msg.role === "user" ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[82%] rounded-[20px] rounded-tr-md bg-slate-900 px-4 py-2.5 text-[13.5px] font-medium leading-relaxed text-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.55)] dark:bg-white dark:text-slate-950">
                            {msg.content}
                          </div>
                        </div>
                      ) : (
                        <div key={msg.id} className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
                            <Sparkles className="h-3.5 w-3.5" />
                          </div>
                          <div className="group min-w-0 flex-1 space-y-2">
                            <FormattedMessage content={msg.content} />
                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopy(msg.id, msg.content)
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/55 px-2.5 py-1 text-[11px] font-medium text-slate-500 backdrop-blur-md transition-all hover:bg-white hover:text-slate-900 dark:border-white/[0.08] dark:bg-slate-900/55 dark:text-slate-400 dark:hover:text-white"
                              >
                                {copiedId === msg.id ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                <span>
                                  {copiedId === msg.id ? c.copied : "Copy"}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ),
                    )}

                    {loading && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3.5 py-1.5 text-[12.5px] font-medium text-slate-600 backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-900/65 dark:text-slate-300">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.2s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.1s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500" />
                          <span>{c.thinking}</span>
                        </div>
                      </div>
                    )}

                    {lastFailedPrompt && !loading && (
                      <div className="flex items-center justify-start pl-10">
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
            )}

            {/* Floating Bottom Composer */}
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-auto w-full max-w-[610px] rounded-[25px] border border-white/85 bg-white/82 p-3 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.22)] backdrop-blur-2xl dark:border-white/[0.1] dark:bg-slate-900/82"
            >
              <textarea
                ref={textareaRef}
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={c.placeholder}
                disabled={loading}
                className="w-full resize-none px-1.5 py-1 text-[13.5px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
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
                  <button
                    type="button"
                    onClick={() =>
                      setInput((prev) =>
                        prev
                          ? `${prev} ${c.chipStudents}`
                          : `${c.chipStudents}: `,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900/[0.045] px-2.5 py-1 text-[11.5px] font-medium text-slate-600 transition-colors hover:bg-slate-900/[0.09] dark:bg-white/[0.07] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                  >
                    <Users className="h-3 w-3" />
                    <span>{c.chipStudents}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInput((prev) =>
                        prev
                          ? `${prev} ${c.chipFinance}`
                          : `${c.chipFinance}: `,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900/[0.045] px-2.5 py-1 text-[11.5px] font-medium text-slate-600 transition-colors hover:bg-slate-900/[0.09] dark:bg-white/[0.07] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                  >
                    <Wallet className="h-3 w-3" />
                    <span>{c.chipFinance}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInput((prev) =>
                        prev ? `${prev} ${c.chipLeads}` : `${c.chipLeads}: `,
                      )
                    }
                    className="hidden items-center gap-1 rounded-full bg-slate-900/[0.045] px-2.5 py-1 text-[11.5px] font-medium text-slate-600 transition-colors hover:bg-slate-900/[0.09] sm:inline-flex dark:bg-white/[0.07] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                  >
                    <BarChart3 className="h-3 w-3" />
                    <span>{c.chipLeads}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-[0_8px_18px_-6px_rgba(15,23,42,0.55)] transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Mobile History Drawer */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileHistoryOpen(false)}
        >
          <div
            className="flex h-full w-[290px] max-w-[85vw] flex-col border-r border-white/20 bg-white/90 p-4 backdrop-blur-2xl dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-900/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.08]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderHistoryContent()}
          </div>
        </div>
      )}
    </div>
  );
}
  