import { BarChart3, CalendarCheck, Sparkles, Wallet } from "lucide-react";

import type { Lang } from "@/i18n/translations";

import type { CopySchema } from "./types";
import { DAILY_SOFT_LIMIT } from "./utils";

export const COPY: Record<Lang, CopySchema> = {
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
