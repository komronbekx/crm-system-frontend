import { AxiosError } from "axios";
import {
  AlertCircle,
  Ban,
  Banknote,
  CreditCard,
  Download,
  Layers,
  Plus,
  Receipt,
  Search,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { financeApi } from "@/api/finance.api";
import { AiMessageModal } from "@/components/ai/AiMessageModal";
import { ExpensesTab } from "@/components/finance/ExpensesTab";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import type { Enrollment, Group } from "@/types/academics";
import {
  PAYMENT_METHOD_LABELS,
  type Charge,
  type Debtor,
  type Payment,
  type PaymentMethod,
} from "@/types/finance";

type FinanceTab = "debtors" | "payments" | "charges" | "expenses";

interface FinanceCopy {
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

const COPY: Record<Lang, FinanceCopy> = {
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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function extractErrorMessage(err: unknown, fallback: string): string {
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

export function FinancePage() {
  const { user } = useAuth();
  const { activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canEdit =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "accountant";

  const formatMoney = useCallback(
    (value: string | number): string => {
      const num = Number(value || 0);
      return `${num.toLocaleString(c.locale)} ${c.currency}`;
    },
    [c.currency, c.locale],
  );

  const getMethodLabel = useCallback(
    (method: PaymentMethod): string =>
      c.methods[method] ?? PAYMENT_METHOD_LABELS[method] ?? method,
    [c.methods],
  );

  const [activeTab, setActiveTab] = useState<FinanceTab>("debtors");
  const [loading, setLoading] = useState(true);

  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  // Debtors filters
  const [groupFilter, setGroupFilter] = useState("");
  const [search, setSearch] = useState("");

  // Payments filters & pagination
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [paymentsTotal, setPaymentsTotal] = useState(0);
  const [paymentsHasNext, setPaymentsHasNext] = useState(false);
  const [paymentsHasPrev, setPaymentsHasPrev] = useState(false);
  const [paySearch, setPaySearch] = useState("");
  const [payStatusFilter, setPayStatusFilter] = useState<
    "" | "active" | "cancelled"
  >("");
  const [payMethodFilter, setPayMethodFilter] = useState<"" | PaymentMethod>(
    "",
  );
  const [payDateFrom, setPayDateFrom] = useState("");
  const [payDateTo, setPayDateTo] = useState("");

  // Charges pagination
  const [chargesPage, setChargesPage] = useState(1);
  const [chargesTotal, setChargesTotal] = useState(0);
  const [chargesHasNext, setChargesHasNext] = useState(false);
  const [chargesHasPrev, setChargesHasPrev] = useState(false);

  // AI message modal
  const [aiDebtor, setAiDebtor] = useState<Debtor | null>(null);

  // Payment modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payEnrollmentId, setPayEnrollmentId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("cash");
  const [payDate, setPayDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [submittingPayment, setSubmittingPayment] = useState(false);

  // Charge modal
  const [chargeModalOpen, setChargeModalOpen] = useState(false);
  const [chargeEnrollmentId, setChargeEnrollmentId] = useState("");
  const [chargeMonth, setChargeMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [chargeAmount, setChargeAmount] = useState("");
  const [chargeDescription, setChargeDescription] = useState("");
  const [submittingCharge, setSubmittingCharge] = useState(false);

  // Bulk charge modal
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkMonth, setBulkMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [bulkGroupId, setBulkGroupId] = useState("");
  const [bulkDescription, setBulkDescription] = useState("");
  const [submittingBulk, setSubmittingBulk] = useState(false);

  const [exportingPayments, setExportingPayments] = useState(false);

  const handleExportPayments = async () => {
    setExportingPayments(true);
    try {
      await financeApi.exportPayments(activeBranchId, {
        search: paySearch.trim() || undefined,
        status: payStatusFilter || undefined,
        payment_type: payMethodFilter || undefined,
        date_from: payDateFrom || undefined,
        date_to: payDateTo || undefined,
      });
    } catch {
      toast.error(c.exportError);
    } finally {
      setExportingPayments(false);
    }
  };

  useEffect(() => {
    setGroupFilter("");
    setPaymentsPage(1);
    setChargesPage(1);
  }, [activeBranchId]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [debtorsRes, paymentsRes, chargesRes, groupsRes, enrollmentsRes] =
        await Promise.all([
          financeApi.getDebtors({
            group_id: groupFilter || undefined,
            search,
            branch_id: activeBranchId,
          }),
          financeApi.getPayments(paymentsPage, activeBranchId, {
            search: paySearch.trim() || undefined,
            status: payStatusFilter || undefined,
            payment_type: payMethodFilter || undefined,
            date_from: payDateFrom || undefined,
            date_to: payDateTo || undefined,
          }),
          financeApi.getCharges(chargesPage, activeBranchId),
          academicsApi.getGroups(1, activeBranchId),
          academicsApi.getEnrollments({
            status: "active",
            branch_id: activeBranchId ?? undefined,
          }),
        ]);
      setDebtors(debtorsRes);
      setPayments(paymentsRes.results);
      setPaymentsTotal(paymentsRes.count);
      setPaymentsHasNext(Boolean(paymentsRes.next));
      setPaymentsHasPrev(Boolean(paymentsRes.previous));
      setCharges(chargesRes.results);
      setChargesTotal(chargesRes.count);
      setChargesHasNext(Boolean(chargesRes.next));
      setChargesHasPrev(Boolean(chargesRes.previous));
      setGroups(groupsRes.results);
      setEnrollments(enrollmentsRes.results);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [
    groupFilter,
    search,
    activeBranchId,
    paymentsPage,
    paySearch,
    payStatusFilter,
    payMethodFilter,
    payDateFrom,
    payDateTo,
    chargesPage,
    c.loadError,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const enrollmentMap = useMemo(() => {
    const map: Record<string, { student_id: string; group_id: string }> = {};
    for (const enr of enrollments) {
      map[enr.id] = { student_id: enr.student_id, group_id: enr.group_id };
    }
    return map;
  }, [enrollments]);

  const totalDebtSum = useMemo(
    () => debtors.reduce((sum, d) => sum + Number(d.debt || 0), 0),
    [debtors],
  );

  const activePaymentsSum = useMemo(
    () =>
      payments
        .filter((p) => p.status !== "cancelled")
        .reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments],
  );

  const totalChargesSum = useMemo(
    () => charges.reduce((sum, cItem) => sum + Number(cItem.amount || 0), 0),
    [charges],
  );

  const paymentMethodOptions = useMemo(
    () => Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[],
    [],
  );

  const openPaymentModal = (enrollmentId = "", suggestedAmount = "") => {
    setPayEnrollmentId(enrollmentId || enrollments[0]?.id || "");
    setPayAmount(suggestedAmount);
    setPayMethod("cash");
    setPayDate(new Date().toISOString().slice(0, 10));
    setPaymentModalOpen(true);
  };

  const openChargeModal = () => {
    setChargeEnrollmentId(enrollments[0]?.id ?? "");
    setChargeMonth(new Date().toISOString().slice(0, 7));
    setChargeAmount("");
    setChargeDescription("");
    setChargeModalOpen(true);
  };

  const openBulkModal = () => {
    setBulkMonth(new Date().toISOString().slice(0, 7));
    setBulkGroupId("");
    setBulkDescription("");
    setBulkModalOpen(true);
  };

  const handleCreatePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!payEnrollmentId || Number(payAmount) <= 0 || !payDate) {
      toast.error(c.fillFieldsError);
      return;
    }
    setSubmittingPayment(true);
    try {
      await financeApi.createPayment({
        enrollment_id: payEnrollmentId,
        payment_type: payMethod,
        amount: payAmount,
        payment_date: payDate,
      });
      toast.success(c.paymentSuccess);
      setPaymentModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, c.paymentError));
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleCancelPayment = async (paymentId: string) => {
    if (!window.confirm(c.cancelConfirm)) return;
    try {
      await financeApi.cancelPayment(paymentId);
      toast.success(c.cancelSuccess);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, c.cancelError));
    }
  };

  const handleCreateCharge = async (e: FormEvent) => {
    e.preventDefault();
    if (!chargeEnrollmentId || !chargeMonth) {
      toast.error(c.selectStudentMonthError);
      return;
    }
    setSubmittingCharge(true);
    try {
      await financeApi.createCharge({
        enrollment_id: chargeEnrollmentId,
        for_month: `${chargeMonth}-01`,
        amount: chargeAmount.trim() ? chargeAmount : undefined,
        description: chargeDescription.trim() || undefined,
      });
      toast.success(c.chargeSuccess);
      setChargeModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, c.chargeError));
    } finally {
      setSubmittingCharge(false);
    }
  };

  const handleBulkCreateCharges = async (e: FormEvent) => {
    e.preventDefault();
    if (!bulkMonth) {
      toast.error(c.selectMonthError);
      return;
    }
    setSubmittingBulk(true);
    try {
      const res = await financeApi.bulkCreateCharges({
        for_month: `${bulkMonth}-01`,
        description: bulkDescription.trim() || undefined,
        group_id: bulkGroupId || null,
        branch_id: activeBranchId || null,
      });
      toast.success(c.bulkSuccess(res.created_count, res.skipped_count));
      setBulkModalOpen(false);
      setActiveTab("charges");
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, c.bulkError));
    } finally {
      setSubmittingBulk(false);
    }
  };

  const renderStudentName = (enrollmentId: string, name: string) => {
    const info = enrollmentMap[enrollmentId];
    if (!info) {
      return <span className="font-semibold text-slate-900">{name}</span>;
    }
    return (
      <Link
        to={`/students/${info.student_id}`}
        className="font-semibold text-slate-900 transition-colors hover:text-blue-600"
      >
        {name}
      </Link>
    );
  };

  const renderGroupName = (enrollmentId: string, title: string) => {
    const info = enrollmentMap[enrollmentId];
    if (!info) {
      return <span>{title}</span>;
    }
    return (
      <Link
        to={`/groups/${info.group_id}`}
        className="transition-colors hover:text-blue-600"
      >
        {title}
      </Link>
    );
  };

  const hasPayFilters = Boolean(
    paySearch || payStatusFilter || payMethodFilter || payDateFrom || payDateTo,
  );

  const clearPayFilters = () => {
    setPaySearch("");
    setPayStatusFilter("");
    setPayMethodFilter("");
    setPayDateFrom("");
    setPayDateTo("");
    setPaymentsPage(1);
  };

  const tabs: { key: FinanceTab; label: string; count?: number }[] = [
    { key: "debtors", label: c.tabs.debtors, count: debtors.length },
    {
      key: "payments",
      label: c.tabs.payments,
      count: paymentsTotal || payments.length,
    },
    {
      key: "charges",
      label: c.tabs.charges,
      count: chargesTotal || charges.length,
    },
    { key: "expenses", label: c.tabs.expenses },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={() => void handleExportPayments()}
              isLoading={exportingPayments}
            >
              <Download className="h-4 w-4" />
              {c.exportBtn}
            </Button>
            <Button variant="secondary" onClick={openBulkModal}>
              <Layers className="h-4 w-4" />
              {c.bulkChargeBtn}
            </Button>
            <Button variant="secondary" onClick={openChargeModal}>
              <Receipt className="h-4 w-4" />
              {c.createChargeBtn}
            </Button>
            <Button onClick={() => openPaymentModal()}>
              <Plus className="h-4 w-4" />
              {c.acceptPaymentBtn}
            </Button>
          </div>
        )}
      </div>

      {/* Summary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-rose-500 to-orange-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiTotalDebt}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-xl font-extrabold tabular-nums text-rose-600">
            {formatMoney(totalDebtSum)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {c.kpiDebtorsCount(debtors.length)}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiActivePayments}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-xl font-extrabold tabular-nums text-emerald-600">
            {formatMoney(activePaymentsSum)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {c.kpiConfirmedCount(
              payments.filter((p) => p.status !== "cancelled").length,
            )}
          </p>
        </Card>

        <Card className="relative overflow-hidden p-5">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {c.kpiTotalCharged}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-200/60">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-xl font-extrabold tabular-nums text-slate-900">
            {formatMoney(totalChargesSum)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {c.kpiChargesCount(charges.length)}
          </p>
        </Card>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs sm:inline-flex sm:w-auto sm:p-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition-all duration-150 sm:gap-2 sm:px-4 ${
                  active
                    ? "bg-theme-gradient text-white shadow-theme"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === "debtors" && (
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs outline-none focus:border-blue-500 sm:w-auto"
            >
              <option value="">{c.allGroups}</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder={c.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
              />
            </div>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="flex w-full flex-wrap items-center gap-2 lg:justify-end">
            <div className="relative w-full sm:w-44">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder={c.searchPlaceholder}
                value={paySearch}
                onChange={(e) => {
                  setPaySearch(e.target.value);
                  setPaymentsPage(1);
                }}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:border-blue-500"
              />
            </div>

            <select
              value={payMethodFilter}
              onChange={(e) => {
                setPayMethodFilter(e.target.value as "" | PaymentMethod);
                setPaymentsPage(1);
              }}
              className="h-10 rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs outline-none focus:border-blue-500"
            >
              <option value="">{c.allMethods}</option>
              {paymentMethodOptions.map((method) => (
                <option key={method} value={method}>
                  {getMethodLabel(method)}
                </option>
              ))}
            </select>

            <select
              value={payStatusFilter}
              onChange={(e) => {
                setPayStatusFilter(
                  e.target.value as "" | "active" | "cancelled",
                );
                setPaymentsPage(1);
              }}
              className="h-10 rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs outline-none focus:border-blue-500"
            >
              <option value="">{c.allStatuses}</option>
              <option value="active">{c.statusConfirmed}</option>
              <option value="cancelled">{c.statusCancelled}</option>
            </select>

            <input
              type="date"
              value={payDateFrom}
              onChange={(e) => {
                setPayDateFrom(e.target.value);
                setPaymentsPage(1);
              }}
              className="h-10 rounded-xl border border-slate-200/90 bg-white px-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-blue-500"
            />
            <input
              type="date"
              value={payDateTo}
              onChange={(e) => {
                setPayDateTo(e.target.value);
                setPaymentsPage(1);
              }}
              className="h-10 rounded-xl border border-slate-200/90 bg-white px-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-blue-500"
            />

            {hasPayFilters && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={clearPayFilters}
                className="h-10"
              >
                <X className="h-4 w-4" />
                {c.clearFiltersBtn}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {activeTab === "expenses" ? (
        <ExpensesTab />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
            ) : activeTab === "debtors" ? (
              debtors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Wallet className="h-7 w-7" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    {c.emptyDebtors}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3.5">{c.colStudent}</th>
                      <th className="px-6 py-3.5">{c.colGroup}</th>
                      <th className="px-6 py-3.5">{c.colCharged}</th>
                      <th className="px-6 py-3.5">{c.colPaid}</th>
                      <th className="px-6 py-3.5">{c.colDebt}</th>
                      {canEdit && (
                        <th className="px-6 py-3.5 text-right">
                          {c.colAction}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {debtors.map((d) => (
                      <tr
                        key={d.enrollment_id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-xs font-bold text-rose-600">
                              {getInitials(d.student_name)}
                            </div>
                            <div className="min-w-0">
                              <div>
                                {renderStudentName(
                                  d.enrollment_id,
                                  d.student_name,
                                )}
                              </div>
                              <div className="text-xs text-slate-500">
                                {d.phone_number}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="default">
                            {renderGroupName(d.enrollment_id, d.group_title)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 font-medium tabular-nums text-slate-600">
                          {formatMoney(d.total_charged)}
                        </td>
                        <td className="px-6 py-4 font-semibold tabular-nums text-emerald-600">
                          {formatMoney(d.total_paid)}
                        </td>
                        <td className="px-6 py-4 font-bold tabular-nums text-rose-600">
                          {formatMoney(d.debt)}
                        </td>
                        {canEdit && (
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setAiDebtor(d)}
                                title={c.aiMessageTitle}
                              >
                                <Sparkles className="text-theme h-3.5 w-3.5" />
                                {c.aiMessageBtn}
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  openPaymentModal(d.enrollment_id, d.debt)
                                }
                              >
                                <CreditCard className="h-3.5 w-3.5" />
                                {c.payBtn}
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            ) : activeTab === "payments" ? (
              payments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <CreditCard className="h-7 w-7" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    {c.emptyPayments}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3.5">{c.colStudentGroup}</th>
                      <th className="px-6 py-3.5">{c.colAmount}</th>
                      <th className="px-6 py-3.5">{c.colMethod}</th>
                      <th className="px-6 py-3.5">{c.colStatus}</th>
                      <th className="px-6 py-3.5">{c.colDate}</th>
                      {canEdit && (
                        <th className="px-6 py-3.5 text-right">
                          {c.colAction}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((p) => {
                      const cancelled = p.status === "cancelled";
                      const isCash = p.payment_type === "cash";
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                                {getInitials(p.student_name)}
                              </div>
                              <div className="min-w-0">
                                <div>
                                  {renderStudentName(
                                    p.enrollment_id,
                                    p.student_name,
                                  )}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {renderGroupName(
                                    p.enrollment_id,
                                    p.group_title,
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td
                            className={`px-6 py-4 font-bold tabular-nums ${
                              cancelled
                                ? "text-slate-400 line-through"
                                : "text-slate-900"
                            }`}
                          >
                            {formatMoney(p.amount)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              {isCash ? (
                                <Banknote className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <CreditCard className="h-4 w-4 text-blue-500" />
                              )}
                              {getMethodLabel(p.payment_type)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant={cancelled ? "warning" : "success"}
                              dot
                            >
                              {cancelled
                                ? c.statusCancelled
                                : c.statusConfirmed}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 tabular-nums text-slate-500">
                            {p.payment_date}
                          </td>
                          {canEdit && (
                            <td className="px-6 py-4 text-right">
                              {!cancelled && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleCancelPayment(p.id)}
                                >
                                  <Ban className="h-3.5 w-3.5 text-rose-500" />
                                  {c.cancelBtn}
                                </Button>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            ) : charges.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Receipt className="h-7 w-7" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  {c.emptyCharges}
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">{c.colStudentGroup}</th>
                    <th className="px-6 py-3.5">{c.colMonth}</th>
                    <th className="px-6 py-3.5">{c.colAmount}</th>
                    <th className="px-6 py-3.5">{c.colDescription}</th>
                    <th className="px-6 py-3.5">{c.colCreatedAt}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {charges.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-theme-soft text-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                            {getInitials(item.student_name)}
                          </div>
                          <div className="min-w-0">
                            <div>
                              {renderStudentName(
                                item.enrollment_id,
                                item.student_name,
                              )}
                            </div>
                            <div className="text-xs text-slate-500">
                              {renderGroupName(
                                item.enrollment_id,
                                item.group_title,
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="info">
                          {item.for_month.slice(0, 7)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 font-bold tabular-nums text-slate-900">
                        {formatMoney(item.amount)}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {item.description || "—"}
                      </td>
                      <td className="px-6 py-4 tabular-nums text-slate-500">
                        {item.created_at.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {!loading && activeTab === "payments" && (
            <Pagination
              page={paymentsPage}
              totalCount={paymentsTotal}
              hasNext={paymentsHasNext}
              hasPrev={paymentsHasPrev}
              onPageChange={setPaymentsPage}
            />
          )}

          {!loading && activeTab === "charges" && (
            <Pagination
              page={chargesPage}
              totalCount={chargesTotal}
              hasNext={chargesHasNext}
              hasPrev={chargesHasPrev}
              onPageChange={setChargesPage}
            />
          )}
        </Card>
      )}

      {/* Create Payment Modal */}
      <Modal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title={c.payModalTitle}
        description={c.payModalDesc}
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.studentByGroupLabel}
            </label>
            <select
              value={payEnrollmentId}
              onChange={(e) => setPayEnrollmentId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="">{c.selectEnrollment}</option>
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.student_name} — {enr.group_title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="pay-amount"
            label={c.amountLabel}
            type="number"
            min="1000"
            step="1000"
            placeholder={c.amountPlaceholder}
            value={payAmount}
            onChange={(e) => setPayAmount(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.methodLabel}
            </label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              {paymentMethodOptions.map((method) => (
                <option key={method} value={method}>
                  {getMethodLabel(method)}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="pay-date"
            label={c.dateLabel}
            type="date"
            value={payDate}
            onChange={(e) => setPayDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPaymentModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={submittingPayment}>
              {submittingPayment ? c.saving : c.acceptPaymentBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Charge Modal */}
      <Modal
        open={chargeModalOpen}
        onClose={() => setChargeModalOpen(false)}
        title={c.chargeModalTitle}
        description={c.chargeModalDesc}
      >
        <form onSubmit={handleCreateCharge} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.studentByGroupLabel}
            </label>
            <select
              value={chargeEnrollmentId}
              onChange={(e) => setChargeEnrollmentId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="">{c.selectEnrollment}</option>
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.student_name} — {enr.group_title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="charge-month"
            label={c.monthLabel}
            type="month"
            value={chargeMonth}
            onChange={(e) => setChargeMonth(e.target.value)}
            required
          />

          <Input
            id="charge-amount"
            label={c.optionalAmountLabel}
            type="number"
            min="1000"
            step="1000"
            placeholder={c.optionalAmountPlaceholder}
            value={chargeAmount}
            onChange={(e) => setChargeAmount(e.target.value)}
          />

          <Input
            id="charge-description"
            label={c.descriptionLabel}
            placeholder={c.descriptionPlaceholder}
            value={chargeDescription}
            onChange={(e) => setChargeDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setChargeModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={submittingCharge}>
              {submittingCharge ? c.saving : c.createChargeBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Charge Modal */}
      <Modal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title={c.bulkModalTitle}
        description={c.bulkModalDesc}
      >
        <form onSubmit={handleBulkCreateCharges} className="space-y-4">
          <Input
            id="bulk-month"
            label={c.monthLabel}
            type="month"
            value={bulkMonth}
            onChange={(e) => setBulkMonth(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.bulkGroupLabel}
            </label>
            <select
              value={bulkGroupId}
              onChange={(e) => setBulkGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">{c.bulkGroupAll}</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="bulk-description"
            label={c.descriptionLabel}
            placeholder={c.descriptionPlaceholder}
            value={bulkDescription}
            onChange={(e) => setBulkDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBulkModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={submittingBulk}>
              {submittingBulk ? c.saving : c.bulkSubmitBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Reminder Message Modal */}
      <AiMessageModal
        open={Boolean(aiDebtor)}
        onClose={() => setAiDebtor(null)}
        messageType="debtor"
        recipientName={aiDebtor?.student_name ?? ""}
        contextText={
          aiDebtor
            ? c.aiContext(aiDebtor.group_title, formatMoney(aiDebtor.debt))
            : ""
        }
      />
    </div>
  );
}
