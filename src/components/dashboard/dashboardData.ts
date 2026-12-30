import type { Lang } from "@/i18n/translations";

export type FunnelKey = "new" | "contacted" | "trial" | "enrolled" | "lost";

export const FUNNEL_COLORS: Record<FunnelKey, string> = {
  new: "bg-slate-400",
  contacted: "bg-blue-500",
  trial: "bg-amber-500",
  enrolled: "bg-emerald-500",
  lost: "bg-rose-400",
};

export const FUNNEL_KEYS: FunnelKey[] = [
  "new",
  "contacted",
  "trial",
  "enrolled",
  "lost",
];

export interface DashboardCopy {
  pageTitle: string;
  subtitleSuffix: string;
  clear: string;
  loadError: string;
  totalRevenue: string;
  cashShort: string;
  cardShort: string;
  totalShort: string;
  totalDebt: string;
  debtorEnrollments: (n: number) => string;
  activeStudents: string;
  totalRegistered: (n: number) => string;
  groupsCount: string;
  avgAttendance: (v: string) => string;
  revenueDynamics: string;
  last6Months: string;
  bar: string;
  area: string;
  financeLink: string;
  noPayments6m: string;
  revenueBreakdown: string;
  cashCardRatio: string;
  noPayments: string;
  cashPayment: string;
  cardPayment: string;
  leadsFunnel: string;
  allLink: string;
  totalLabel: string;
  conversion: (v: number) => string;
  funnelLabels: Record<FunnelKey, string>;
  todayLessons: string;
  attendanceLink: string;
  todayLessonsDesc: string;
  noLessonsToday: string;
  topDebtors: string;
  topDebtorsDesc: string;
  noDebtors: string;
}

export const COPY: Record<Lang, DashboardCopy> = {
  uz: {
    pageTitle: "Markaz holati",
    subtitleSuffix: "moliyaviy ko'rsatkichlar, lidlar va kunlik darslar",
    clear: "Tozalash",
    loadError: "Hisobotlarni yuklashda xatolik yuz berdi.",
    totalRevenue: "Jami daromad",
    cashShort: "Naqd",
    cardShort: "Karta",
    totalShort: "Jami",
    totalDebt: "Jami qarzdorlik",
    debtorEnrollments: (n) => `${n} ta qarzdor`,
    activeStudents: "Faol o'quvchilar",
    totalRegistered: (n) => `Jami ro'yxatda: ${n} ta`,
    groupsCount: "Guruhlar soni",
    avgAttendance: (v) => `O'rtacha davomat: ${v}%`,
    revenueDynamics: "Oylik daromad dinamikasi",
    last6Months: "Oxirgi 6 oy bo'yicha tushum o'zgarishi",
    bar: "Ustun",
    area: "Grafik",
    financeLink: "Moliya",
    noPayments6m: "Oxirgi 6 oyda to'lovlar mavjud emas.",
    revenueBreakdown: "Daromad tarkibi",
    cashCardRatio: "Tanlangan davrda naqd va karta nisbati",
    noPayments: "To'lovlar mavjud emas.",
    cashPayment: "Naqd to'lov",
    cardPayment: "Karta to'lov",
    leadsFunnel: "Lidlar voronkasi",
    allLink: "Hammasi",
    totalLabel: "Jami",
    conversion: (v) => `Konversiya: ${v}%`,
    funnelLabels: {
      new: "Yangi",
      contacted: "Bog'lanildi",
      trial: "Sinov darsida",
      enrolled: "O'quvchiga aylandi",
      lost: "Rad etildi",
    },
    todayLessons: "Bugungi darslar",
    attendanceLink: "Davomat",
    todayLessonsDesc: "Bugungi rejalashtirilgan mashg'ulotlar",
    noLessonsToday: "Bugun darslar rejalashtirilmagan.",
    topDebtors: "Top 5 qarzdor",
    topDebtorsDesc: "Eng katta qarzdorligi bor o'quvchilar",
    noDebtors: "Qarzdor o'quvchilar yo'q!",
  },
  ru: {
    pageTitle: "Состояние центра",
    subtitleSuffix: "финансовые показатели, лиды и уроки на сегодня",
    clear: "Сбросить",
    loadError: "Ошибка загрузки отчётов.",
    totalRevenue: "Общий доход",
    cashShort: "Наличные",
    cardShort: "Карта",
    totalShort: "Итого",
    totalDebt: "Общий долг",
    debtorEnrollments: (n) => `${n} записей с долгом`,
    activeStudents: "Активные ученики",
    totalRegistered: (n) => `Всего в базе: ${n}`,
    groupsCount: "Количество групп",
    avgAttendance: (v) => `Средняя посещаемость: ${v}%`,
    revenueDynamics: "Динамика выручки по месяцам",
    last6Months: "Изменение поступлений за последние 6 месяцев",
    bar: "Столбцы",
    area: "График",
    financeLink: "Финансы",
    noPayments6m: "За последние 6 месяцев оплат не было.",
    revenueBreakdown: "Структура дохода",
    cashCardRatio: "Соотношение наличных и карты за период",
    noPayments: "Оплат пока нет.",
    cashPayment: "Оплата наличными",
    cardPayment: "Оплата картой",
    leadsFunnel: "Воронка лидов",
    allLink: "Все",
    totalLabel: "Всего",
    conversion: (v) => `Конверсия: ${v}%`,
    funnelLabels: {
      new: "Новый",
      contacted: "Связались",
      trial: "Пробный урок",
      enrolled: "Стал учеником",
      lost: "Отказ",
    },
    todayLessons: "Уроки на сегодня",
    attendanceLink: "Посещаемость",
    todayLessonsDesc: "Запланированные занятия на сегодня",
    noLessonsToday: "На сегодня уроки не запланированы.",
    topDebtors: "Топ 5 должников",
    topDebtorsDesc: "Ученики с наибольшей задолженностью",
    noDebtors: "Должников нет!",
  },
  en: {
    pageTitle: "Center Overview",
    subtitleSuffix: "financial metrics, leads, and today's lessons",
    clear: "Reset",
    loadError: "Failed to load reports.",
    totalRevenue: "Total revenue",
    cashShort: "Cash",
    cardShort: "Card",
    totalShort: "Total",
    totalDebt: "Total debt",
    debtorEnrollments: (n) => `${n} overdue enrollments`,
    activeStudents: "Active students",
    totalRegistered: (n) => `Total registered: ${n}`,
    groupsCount: "Total groups",
    avgAttendance: (v) => `Avg. attendance: ${v}%`,
    revenueDynamics: "Monthly revenue trend",
    last6Months: "Revenue change over the last 6 months",
    bar: "Bar",
    area: "Area",
    financeLink: "Finance",
    noPayments6m: "No payments in the last 6 months.",
    revenueBreakdown: "Revenue breakdown",
    cashCardRatio: "Cash vs. card ratio for selected period",
    noPayments: "No payments yet.",
    cashPayment: "Cash payments",
    cardPayment: "Card payments",
    leadsFunnel: "Leads funnel",
    allLink: "View all",
    totalLabel: "Total",
    conversion: (v) => `Conversion: ${v}%`,
    funnelLabels: {
      new: "New",
      contacted: "Contacted",
      trial: "Trial lesson",
      enrolled: "Enrolled",
      lost: "Lost",
    },
    todayLessons: "Today's lessons",
    attendanceLink: "Attendance",
    todayLessonsDesc: "Scheduled classes for today",
    noLessonsToday: "No lessons scheduled today.",
    topDebtors: "Top 5 debtors",
    topDebtorsDesc: "Students with the highest outstanding balance",
    noDebtors: "No debtors!",
  },
};

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function formatAxisValue(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}K`;
  return String(v);
}
