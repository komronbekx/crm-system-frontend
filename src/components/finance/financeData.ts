import type { AxiosError } from "axios";
import type { Lang } from "@/context/LanguageContext";

export type FinanceTab = "debtors" | "payments" | "charges" | "expenses";

export interface FinanceCopy {
  title: string;
  allBranches: string;
  subtitleSuffix: string;
  currency: string;
  locale: string;
  loadError: string;
  exportBtn: string;
  exportError: string;
  allStatuses: string;
  allMethods: string;
  clearFiltersBtn: string;
  bulkChargeBtn: string;
  createChargeBtn: string;
  acceptPaymentBtn: string;
  kpiTotalDebt: string;
  kpiDebtorsCount: (count: number) => string;
  kpiActivePayments: string;
  kpiConfirmedCount: (count: number) => string;
  kpiTotalCharged: string;
  kpiChargesCount: (count: number) => string;
  tabs: Record<FinanceTab, string>;
  allGroups: string;
  searchPlaceholder: string;
  emptyDebtors: string;
  emptyPayments: string;
  emptyCharges: string;
  colStudent: string;
  colStudentGroup: string;
  colGroup: string;
  colCharged: string;
  colPaid: string;
  colDebt: string;
  colAmount: string;
  colMethod: string;
  colStatus: string;
  colDate: string;
  colMonth: string;
  colDescription: string;
  colCreatedAt: string;
  colAction: string;
  statusCancelled: string;
  statusConfirmed: string;
  aiMessageTitle: string;
  aiMessageBtn: string;
  payBtn: string;
  cancelBtn: string;
  cancelConfirm: string;
  paymentSuccess: string;
  paymentError: string;
  cancelSuccess: string;
  cancelError: string;
  chargeSuccess: string;
  chargeError: string;
  bulkSuccess: (created: number, skipped: number) => string;
  bulkError: string;
  fillFieldsError: string;
  selectStudentMonthError: string;
  selectMonthError: string;
  payModalTitle: string;
  payModalDesc: string;
  studentByGroupLabel: string;
  selectEnrollment: string;
  amountLabel: string;
  amountPlaceholder: string;
  methodLabel: string;
  dateLabel: string;
  chargeModalTitle: string;
  chargeModalDesc: string;
  monthLabel: string;
  optionalAmountLabel: string;
  optionalAmountPlaceholder: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  bulkModalTitle: string;
  bulkModalDesc: string;
  bulkGroupLabel: string;
  bulkGroupAll: string;
  bulkSubmitBtn: string;
  saving: string;
  aiContext: (group: string, debt: string) => string;
  methods: Record<string, string>;
}

export const COPY: Record<Lang, FinanceCopy> = {
  uz: {
    title: "Moliya",
    allBranches: "Barcha filiallar",
    subtitleSuffix: "qarzdorlar, to'lovlar, xarajatlar va sof foyda",
    currency: "so'm",
    locale: "uz-UZ",
    loadError: "Moliya ma'lumotlarini yuklashda xatolik yuz berdi.",
    exportBtn: "Export",
    exportError: "Excel faylni yuklab olishda xatolik.",
    allStatuses: "Barcha holatlar",
    allMethods: "Barcha usullar",
    clearFiltersBtn: "Tozalash",
    bulkChargeBtn: "Ommaviy hisob",
    createChargeBtn: "Hisob yaratish",
    acceptPaymentBtn: "To'lov qabul qilish",
    kpiTotalDebt: "Jami qarzdorlik",
    kpiDebtorsCount: (n) => `${n} ta qarzdor yozilish`,
    kpiActivePayments: "Faol to'lovlar",
    kpiConfirmedCount: (n) => `${n} ta tasdiqlangan to'lov`,
    kpiTotalCharged: "Hisoblangan summa",
    kpiChargesCount: (n) => `${n} ta oylik hisob`,
    tabs: {
      debtors: "Qarzdorlar",
      payments: "To'lovlar",
      charges: "Oylik hisoblar",
      expenses: "Xarajatlar",
    },
    allGroups: "Barcha guruhlar",
    searchPlaceholder: "Ism yoki telefon...",
    emptyDebtors: "Qarzdorlar topilmadi",
    emptyPayments: "Hozircha to'lovlar yo'q",
    emptyCharges: "Hozircha oylik hisoblar yaratilmagan",
    colStudent: "O'quvchi",
    colStudentGroup: "O'quvchi / Guruh",
    colGroup: "Guruh",
    colCharged: "Hisoblangan",
    colPaid: "To'langan",
    colDebt: "Qarz",
    colAmount: "Summa",
    colMethod: "Usul",
    colStatus: "Holat",
    colDate: "Sana",
    colMonth: "Oy",
    colDescription: "Izoh",
    colCreatedAt: "Yaratilgan sana",
    colAction: "Amal",
    statusCancelled: "Bekor qilingan",
    statusConfirmed: "Tasdiqlangan",
    aiMessageTitle: "AI eslatma xabar yaratish",
    aiMessageBtn: "AI xabar",
    payBtn: "To'lov qilish",
    cancelBtn: "Bekor qilish",
    cancelConfirm: "Haqiqatan ham ushbu to'lovni bekor qilmoqchimisiz?",
    paymentSuccess: "To'lov muvaffaqiyatli qabul qilindi!",
    paymentError: "To'lovni saqlashda xatolik yuz berdi.",
    cancelSuccess: "To'lov bekor qilindi!",
    cancelError: "To'lovni bekor qilishda xatolik.",
    chargeSuccess: "Oylik hisob yaratildi!",
    chargeError: "Hisob yaratishda xatolik yuz berdi.",
    bulkSuccess: (created, skipped) =>
      `${created} ta hisob yaratildi, ${skipped} ta o'tkazib yuborildi!`,
    bulkError: "Ommaviy hisob yaratishda xatolik yuz berdi.",
    fillFieldsError: "Barcha maydonlarni to'g'ri to'ldiring.",
    selectStudentMonthError: "O'quvchi va oyni tanlang.",
    selectMonthError: "Oyni tanlang.",
    payModalTitle: "To'lov qabul qilish",
    payModalDesc: "O'quvchidan naqd yoki karta orqali to'lov kiritish",
    studentByGroupLabel: "O'quvchi (guruh bo'yicha)",
    selectEnrollment: "Yozilishni tanlang",
    amountLabel: "Summa (so'm)",
    amountPlaceholder: "Masalan: 500000",
    methodLabel: "To'lov usuli",
    dateLabel: "To'lov sanasi",
    chargeModalTitle: "Oylik hisob yaratish",
    chargeModalDesc: "Bitta o'quvchi uchun oylik to'lov hisobini qo'shish",
    monthLabel: "Oy",
    optionalAmountLabel: "Summa (ixtiyoriy, bo'sh qolsa kurs narxi olinadi)",
    optionalAmountPlaceholder: "Masalan: 500000",
    descriptionLabel: "Izoh (ixtiyoriy)",
    descriptionPlaceholder: "Masalan: Fevral oyi uchun",
    bulkModalTitle: "Ommaviy hisob yaratish",
    bulkModalDesc:
      "Tanlangan oy uchun faol o'quvchilarga birvarakay hisob yozish",
    bulkGroupLabel: "Guruh (ixtiyoriy)",
    bulkGroupAll: "Barcha faol guruhlar",
    bulkSubmitBtn: "Hisoblarni yaratish",
    saving: "Saqlanmoqda...",
    aiContext: (group, debt) => `Guruh: ${group}, Qarzdorlik: ${debt}`,
    methods: {
      cash: "Naqd",
      card: "Karta",
      transfer: "O'tkazma",
      bank_transfer: "Bank o'tkazmasi",
      click: "Click",
      payme: "Payme",
      online: "Onlayn",
    },
  },
  ru: {
    title: "Финансы",
    allBranches: "Все филиалы",
    subtitleSuffix: "должники, платежи, расходы и чистая прибыль",
    currency: "сум",
    locale: "ru-RU",
    loadError: "Ошибка при загрузке финансовых данных.",
    exportBtn: "Экспорт",
    exportError: "Ошибка при скачивании Excel-файла.",
    allStatuses: "Все статусы",
    allMethods: "Все способы",
    clearFiltersBtn: "Сбросить",
    bulkChargeBtn: "Массовое начисление",
    createChargeBtn: "Создать счёт",
    acceptPaymentBtn: "Принять оплату",
    kpiTotalDebt: "Общая задолженность",
    kpiDebtorsCount: (n) => `${n} записей с долгом`,
    kpiActivePayments: "Активные платежи",
    kpiConfirmedCount: (n) => `${n} подтверждённых платежей`,
    kpiTotalCharged: "Начисленная сумма",
    kpiChargesCount: (n) => `${n} ежемесячных счетов`,
    tabs: {
      debtors: "Должники",
      payments: "Платежи",
      charges: "Ежемесячные счета",
      expenses: "Расходы",
    },
    allGroups: "Все группы",
    searchPlaceholder: "Имя или телефон...",
    emptyDebtors: "Должники не найдены",
    emptyPayments: "Пока нет платежей",
    emptyCharges: "Ежемесячные счета ещё не созданы",
    colStudent: "Ученик",
    colStudentGroup: "Ученик / Группа",
    colGroup: "Группа",
    colCharged: "Начислено",
    colPaid: "Оплачено",
    colDebt: "Долг",
    colAmount: "Сумма",
    colMethod: "Способ",
    colStatus: "Статус",
    colDate: "Дата",
    colMonth: "Месяц",
    colDescription: "Примечание",
    colCreatedAt: "Дата создания",
    colAction: "Действие",
    statusCancelled: "Отменён",
    statusConfirmed: "Подтверждён",
    aiMessageTitle: "Создать AI-напоминание",
    aiMessageBtn: "AI сообщение",
    payBtn: "Оплатить",
    cancelBtn: "Отменить",
    cancelConfirm: "Вы действительно хотите отменить этот платёж?",
    paymentSuccess: "Платёж успешно принят!",
    paymentError: "Ошибка при сохранении платежа.",
    cancelSuccess: "Платёж отменён!",
    cancelError: "Ошибка при отмене платежа.",
    chargeSuccess: "Ежемесячный счёт создан!",
    chargeError: "Ошибка при создании счёта.",
    bulkSuccess: (created, skipped) =>
      `Создано счетов: ${created}, пропущено: ${skipped}!`,
    bulkError: "Ошибка при массовом создании счетов.",
    fillFieldsError: "Заполните все поля корректно.",
    selectStudentMonthError: "Выберите ученика и месяц.",
    selectMonthError: "Выберите месяц.",
    payModalTitle: "Принять оплату",
    payModalDesc: "Внести оплату от ученика наличными или картой",
    studentByGroupLabel: "Ученик (по группе)",
    selectEnrollment: "Выберите запись",
    amountLabel: "Сумма (сум)",
    amountPlaceholder: "Например: 500000",
    methodLabel: "Способ оплаты",
    dateLabel: "Дата платежа",
    chargeModalTitle: "Создать ежемесячный счёт",
    chargeModalDesc: "Добавить начисление за месяц одному ученику",
    monthLabel: "Месяц",
    optionalAmountLabel: "Сумма (необязательно, по умолчанию цена курса)",
    optionalAmountPlaceholder: "Например: 500000",
    descriptionLabel: "Примечание (необязательно)",
    descriptionPlaceholder: "Например: За февраль",
    bulkModalTitle: "Массовое начисление",
    bulkModalDesc: "Выставить счета всем активным ученикам за выбранный месяц",
    bulkGroupLabel: "Группа (необязательно)",
    bulkGroupAll: "Все активные группы",
    bulkSubmitBtn: "Создать счета",
    saving: "Сохранение...",
    aiContext: (group, debt) => `Группа: ${group}, Задолженность: ${debt}`,
    methods: {
      cash: "Наличные",
      card: "Карта",
      transfer: "Перевод",
      bank_transfer: "Банковский перевод",
      click: "Click",
      payme: "Payme",
      online: "Онлайн",
    },
  },
  en: {
    title: "Finance",
    allBranches: "All branches",
    subtitleSuffix: "debtors, payments, expenses, and net profit",
    currency: "UZS",
    locale: "en-US",
    loadError: "Failed to load finance data.",
    exportBtn: "Export",
    exportError: "Failed to download Excel file.",
    allStatuses: "All statuses",
    allMethods: "All methods",
    clearFiltersBtn: "Clear",
    bulkChargeBtn: "Bulk charge",
    createChargeBtn: "Create charge",
    acceptPaymentBtn: "Record payment",
    kpiTotalDebt: "Total debt",
    kpiDebtorsCount: (n) => `${n} overdue enrollments`,
    kpiActivePayments: "Active payments",
    kpiConfirmedCount: (n) => `${n} confirmed payments`,
    kpiTotalCharged: "Total charged",
    kpiChargesCount: (n) => `${n} monthly charges`,
    tabs: {
      debtors: "Debtors",
      payments: "Payments",
      charges: "Monthly charges",
      expenses: "Expenses",
    },
    allGroups: "All groups",
    searchPlaceholder: "Name or phone...",
    emptyDebtors: "No debtors found",
    emptyPayments: "No payments yet",
    emptyCharges: "No monthly charges yet",
    colStudent: "Student",
    colStudentGroup: "Student / Group",
    colGroup: "Group",
    colCharged: "Charged",
    colPaid: "Paid",
    colDebt: "Debt",
    colAmount: "Amount",
    colMethod: "Method",
    colStatus: "Status",
    colDate: "Date",
    colMonth: "Month",
    colDescription: "Note",
    colCreatedAt: "Created at",
    colAction: "Action",
    statusCancelled: "Cancelled",
    statusConfirmed: "Confirmed",
    aiMessageTitle: "Generate AI reminder message",
    aiMessageBtn: "AI message",
    payBtn: "Pay",
    cancelBtn: "Cancel",
    cancelConfirm: "Are you sure you want to cancel this payment?",
    paymentSuccess: "Payment recorded successfully!",
    paymentError: "Failed to save payment.",
    cancelSuccess: "Payment cancelled!",
    cancelError: "Failed to cancel payment.",
    chargeSuccess: "Monthly charge created!",
    chargeError: "Failed to create charge.",
    bulkSuccess: (created, skipped) =>
      `${created} charges created, ${skipped} skipped!`,
    bulkError: "Failed to create bulk charges.",
    fillFieldsError: "Please fill in all fields correctly.",
    selectStudentMonthError: "Please select a student and month.",
    selectMonthError: "Please select a month.",
    payModalTitle: "Record payment",
    payModalDesc: "Log a cash or card payment from a student",
    studentByGroupLabel: "Student (by group)",
    selectEnrollment: "Select enrollment",
    amountLabel: "Amount (UZS)",
    amountPlaceholder: "e.g. 500000",
    methodLabel: "Payment method",
    dateLabel: "Payment date",
    chargeModalTitle: "Create monthly charge",
    chargeModalDesc: "Add a monthly tuition charge for one student",
    monthLabel: "Month",
    optionalAmountLabel: "Amount (optional, defaults to course price)",
    optionalAmountPlaceholder: "e.g. 500000",
    descriptionLabel: "Note (optional)",
    descriptionPlaceholder: "e.g. Tuition for February",
    bulkModalTitle: "Bulk charge",
    bulkModalDesc: "Generate monthly charges for active students at once",
    bulkGroupLabel: "Group (optional)",
    bulkGroupAll: "All active groups",
    bulkSubmitBtn: "Generate charges",
    saving: "Saving...",
    aiContext: (group, debt) => `Group: ${group}, Debt: ${debt}`,
    methods: {
      cash: "Cash",
      card: "Card",
      transfer: "Transfer",
      bank_transfer: "Bank transfer",
      click: "Click",
      payme: "Payme",
      online: "Online",
    },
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

export function extractErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<
    Record<string, string[] | string> | string[]
  >;
  const data = axiosErr.response?.data;
  if (Array.isArray(data) && data.length > 0) return String(data[0]);
  if (data && typeof data === "object") {
    if ("detail" in data && typeof data.detail === "string") return data.detail;
    const [key, firstVal] = Object.entries(data)[0] ?? [];
    if (key && firstVal) {
      const msg = Array.isArray(firstVal)
        ? String(firstVal[0])
        : String(firstVal);
      return `${key}: ${msg}`;
    }
  }
  return fallback;
}
