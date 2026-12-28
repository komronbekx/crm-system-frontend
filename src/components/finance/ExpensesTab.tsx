import { Plus, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";

type ExpenseCategory = "salary" | "rent" | "marketing" | "utilities" | "other";

interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  category_label: string;
  amount: string;
  expense_date: string;
  note: string;
  branch_id: string | null;
  branch_name: string | null;
  created_by_name: string | null;
  created_at: string;
}

interface ProfitSummary {
  total_revenue: string;
  total_expenses: string;
  net_profit: string;
  margin_pct: number;
  expenses_by_category: {
    category: ExpenseCategory;
    label: string;
    amount: string;
  }[];
}

interface ExpensesCopy {
  currency: string;
  locale: string;
  loadError: string;
  fillRequiredError: string;
  createdSuccess: string;
  saveError: string;
  deleteModalTitle: string;
  deleteConfirmBtn: string;
  deleteConfirm: string;
  deletedSuccess: string;
  deleteError: string;
  kpiRevenue: string;
  kpiExpenses: string;
  kpiNetProfit: (margin: number) => string;
  allCategories: string;
  addExpenseBtn: string;
  emptyExpenses: string;
  colTitle: string;
  colCategory: string;
  colBranch: string;
  colDate: string;
  colAmount: string;
  colAction: string;
  generalBranch: string;
  generalAllBranches: string;
  deleteTitle: string;
  modalTitle: string;
  titleLabel: string;
  titlePlaceholder: string;
  categoryLabel: string;
  amountLabel: string;
  amountPlaceholder: string;
  dateLabel: string;
  branchLabel: string;
  noteLabel: string;
  notePlaceholder: string;
  categories: Record<ExpenseCategory, string>;
}

const COPY: Record<Lang, ExpensesCopy> = {
  uz: {
    currency: "so'm",
    locale: "uz-UZ",
    loadError: "Xarajatlar ma'lumotlarini yuklashda xatolik.",
    fillRequiredError: "Barcha majburiy maydonlarni to'ldiring.",
    createdSuccess: "Xarajat qo'shildi!",
    saveError: "Xarajatni saqlashda xatolik yuz berdi.",
    deleteModalTitle: "Xarajatni o'chirish",
    deleteConfirmBtn: "O'chirish",
    deleteConfirm: "Ushbu xarajatni o'chirmoqchimisiz?",
    deletedSuccess: "Xarajat o'chirildi!",
    deleteError: "Xarajatni o'chirishda xatolik.",
    kpiRevenue: "Jami daromad",
    kpiExpenses: "Jami xarajat",
    kpiNetProfit: (margin) => `Sof foyda (${margin}%)`,
    allCategories: "Barchasi",
    addExpenseBtn: "Xarajat qo'shish",
    emptyExpenses: "Hozircha xarajatlar kiritilmagan.",
    colTitle: "Nomi",
    colCategory: "Kategoriya",
    colBranch: "Filial",
    colDate: "Sana",
    colAmount: "Summa",
    colAction: "Amal",
    generalBranch: "Umumiy",
    generalAllBranches: "Umumiy (barcha filiallar)",
    deleteTitle: "O'chirish",
    modalTitle: "Yangi xarajat qo'shish",
    titleLabel: "Nomi",
    titlePlaceholder: "Masalan: Dekabr oyi ijarasi",
    categoryLabel: "Kategoriya",
    amountLabel: "Summa (so'm)",
    amountPlaceholder: "Masalan: 1500000",
    dateLabel: "Sana",
    branchLabel: "Filial",
    noteLabel: "Izoh (ixtiyoriy)",
    notePlaceholder: "Qo'shimcha ma'lumot...",
    categories: {
      salary: "Maosh",
      rent: "Ijara",
      marketing: "Reklama",
      utilities: "Kommunal",
      other: "Boshqa",
    },
  },
  ru: {
    currency: "сум",
    locale: "ru-RU",
    loadError: "Ошибка при загрузке расходов.",
    fillRequiredError: "Заполните все обязательные поля.",
    createdSuccess: "Расход добавлен!",
    saveError: "Ошибка при сохранении расхода.",
    deleteModalTitle: "Удаление расхода",
    deleteConfirmBtn: "Удалить",
    deleteConfirm: "Вы хотите удалить этот расход?",
    deletedSuccess: "Расход удалён!",
    deleteError: "Ошибка при удалении расхода.",
    kpiRevenue: "Общий доход",
    kpiExpenses: "Общие расходы",
    kpiNetProfit: (margin) => `Чистая прибыль (${margin}%)`,
    allCategories: "Все",
    addExpenseBtn: "Добавить расход",
    emptyExpenses: "Расходы пока не добавлены.",
    colTitle: "Название",
    colCategory: "Категория",
    colBranch: "Филиал",
    colDate: "Дата",
    colAmount: "Сумма",
    colAction: "Действие",
    generalBranch: "Общий",
    generalAllBranches: "Общий (все филиалы)",
    deleteTitle: "Удалить",
    modalTitle: "Добавить новый расход",
    titleLabel: "Название",
    titlePlaceholder: "Например: Аренда за декабрь",
    categoryLabel: "Категория",
    amountLabel: "Сумма (сум)",
    amountPlaceholder: "Например: 1500000",
    dateLabel: "Дата",
    branchLabel: "Филиал",
    noteLabel: "Примечание (необязательно)",
    notePlaceholder: "Дополнительная информация...",
    categories: {
      salary: "Зарплата",
      rent: "Аренда",
      marketing: "Маркетинг",
      utilities: "Коммунальные",
      other: "Другое",
    },
  },
  en: {
    currency: "UZS",
    locale: "en-US",
    loadError: "Failed to load expenses data.",
    fillRequiredError: "Please fill in all required fields.",
    createdSuccess: "Expense added!",
    saveError: "Failed to save expense.",
    deleteModalTitle: "Delete expense",
    deleteConfirmBtn: "Delete",
    deleteConfirm: "Are you sure you want to delete this expense?",
    deletedSuccess: "Expense deleted!",
    deleteError: "Failed to delete expense.",
    kpiRevenue: "Total revenue",
    kpiExpenses: "Total expenses",
    kpiNetProfit: (margin) => `Net profit (${margin}%)`,
    allCategories: "All",
    addExpenseBtn: "Add expense",
    emptyExpenses: "No expenses recorded yet.",
    colTitle: "Title",
    colCategory: "Category",
    colBranch: "Branch",
    colDate: "Date",
    colAmount: "Amount",
    colAction: "Action",
    generalBranch: "General",
    generalAllBranches: "General (all branches)",
    deleteTitle: "Delete",
    modalTitle: "Add new expense",
    titleLabel: "Title",
    titlePlaceholder: "e.g. December rent",
    categoryLabel: "Category",
    amountLabel: "Amount (UZS)",
    amountPlaceholder: "e.g. 1500000",
    dateLabel: "Date",
    branchLabel: "Branch",
    noteLabel: "Note (optional)",
    notePlaceholder: "Additional details...",
    categories: {
      salary: "Salary",
      rent: "Rent",
      marketing: "Marketing",
      utilities: "Utilities",
      other: "Other",
    },
  },
};

const CATEGORY_KEYS: ExpenseCategory[] = [
  "salary",
  "rent",
  "marketing",
  "utilities",
  "other",
];

export function ExpensesTab() {
  const { user } = useAuth();
  const { activeBranchId, branches } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const isDirector = user?.role === "director";

  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [profit, setProfit] = useState<ProfitSummary | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("salary");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [branchId, setBranchId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ExpenseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const formatMoney = useCallback(
    (value: string | number): string => {
      const num = Number(value || 0);
      return `${num.toLocaleString(c.locale)} ${c.currency}`;
    },
    [c.currency, c.locale],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (activeBranchId) params.branch_id = activeBranchId;
      const expParams = { ...params };
      if (categoryFilter) expParams.category = categoryFilter;

      const [expRes, profitRes] = await Promise.all([
        apiClient.get<ExpenseItem[]>("/expenses/", { params: expParams }),
        apiClient.get<ProfitSummary>("/finance/profit/", { params }),
      ]);
      setExpenses(expRes.data);
      setProfit(profitRes.data);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, categoryFilter, c.loadError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openModal = () => {
    setTitle("");
    setCategory("salary");
    setAmount("");
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setBranchId(activeBranchId ?? branches[0]?.id ?? "");
    setNote("");
    setModalOpen(true);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || Number(amount) <= 0 || !expenseDate) {
      toast.error(c.fillRequiredError);
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post("/expenses/", {
        title: title.trim(),
        category,
        amount,
        expense_date: expenseDate,
        branch_id: isDirector ? branchId || null : undefined,
        note: note.trim(),
      });
      toast.success(c.createdSuccess);
      setModalOpen(false);
      await loadData();
    } catch {
      toast.error(c.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/expenses/${deleteTarget.id}/`);
      toast.success(c.deletedSuccess);
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error(c.deleteError);
    } finally {
      setDeleting(false);
    }
  };

  const netProfitVal = profit ? Number.parseFloat(profit.net_profit) : 0;
  const isProfitPositive = netProfitVal >= 0;

  return (
    <div className="space-y-5">
      {/* Profit KPI Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiRevenue}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {profit ? formatMoney(profit.total_revenue) : formatMoney(0)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiExpenses}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
            {profit ? formatMoney(profit.total_expenses) : formatMoney(0)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiNetProfit(profit?.margin_pct ?? 0)}
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-inset ${
                isProfitPositive
                  ? "bg-slate-900 text-white ring-slate-900/10 dark:bg-white dark:text-slate-950"
                  : "bg-rose-500/12 text-rose-700 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`font-num mt-3 text-2xl font-bold tracking-tight ${
              isProfitPositive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {profit ? formatMoney(profit.net_profit) : formatMoney(0)}
          </p>
        </Card>
      </div>

      {/* Category Chips */}
      {profit && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
              categoryFilter === ""
                ? "bg-slate-900 text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                : "border border-white/80 bg-white/65 text-slate-600 backdrop-blur-xl hover:bg-white/90 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
            }`}
          >
            {c.allCategories}
          </button>
          {profit.expenses_by_category.map((cat) => (
            <button
              key={cat.category}
              type="button"
              onClick={() => setCategoryFilter(cat.category)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                categoryFilter === cat.category
                  ? "bg-slate-900 text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                  : "border border-white/80 bg-white/65 text-slate-600 backdrop-blur-xl hover:bg-white/90 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
              }`}
            >
              {c.categories[cat.category] ?? cat.label}:{" "}
              <span className="font-num">{formatMoney(cat.amount)}</span>
            </button>
          ))}

          <div className="ml-auto">
            <Button size="sm" onClick={openModal}>
              <Plus className="h-4 w-4" />
              {c.addExpenseBtn}
            </Button>
          </div>
        </div>
      )}

      {/* Expenses Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-2xl bg-slate-900/[0.06] dark:bg-white/[0.06]"
                />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                <TrendingDown className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                {c.emptyExpenses}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                  <th className="px-6 py-4">{c.colTitle}</th>
                  <th className="px-6 py-4">{c.colCategory}</th>
                  <th className="px-6 py-4">{c.colBranch}</th>
                  <th className="px-6 py-4">{c.colDate}</th>
                  <th className="px-6 py-4">{c.colAmount}</th>
                  <th className="px-6 py-4 text-right">{c.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {expenses.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      {item.note && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.note}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="default">
                        {c.categories[item.category] ?? item.category_label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {item.branch_name ?? c.generalBranch}
                    </td>
                    <td className="font-num px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {item.expense_date}
                    </td>
                    <td className="font-num px-6 py-4 font-bold text-rose-600 dark:text-rose-400">
                      {formatMoney(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:bg-rose-400/15 dark:hover:text-rose-300"
                        title={c.deleteTitle}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Add Expense Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={c.modalTitle}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="expense-title"
            label={c.titleLabel}
            placeholder={c.titlePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                {c.categoryLabel}
              </label>
              <Select
                value={category}
                onChange={(val) => setCategory(val as ExpenseCategory)}
                className="w-full"
                options={CATEGORY_KEYS.map((key) => ({
                  value: key,
                  label: c.categories[key],
                }))}
              />
            </div>

            <Input
              id="expense-amount"
              label={c.amountLabel}
              type="number"
              min="1000"
              step="1000"
              placeholder={c.amountPlaceholder}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                {c.dateLabel}
              </label>
              <DatePicker
                value={expenseDate}
                onChange={setExpenseDate}
                className="w-full"
              />
            </div>

            {isDirector && (
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  {c.branchLabel}
                </label>
                <Select
                  value={branchId}
                  onChange={setBranchId}
                  className="w-full"
                  options={[
                    { value: "", label: c.generalAllBranches },
                    ...branches.map((b) => ({
                      value: b.id,
                      label: b.name,
                    })),
                  ]}
                />
              </div>
            )}
          </div>

          <Input
            id="expense-note"
            label={c.noteLabel}
            placeholder={c.notePlaceholder}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={submitting}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title={c.deleteModalTitle}
        description={deleteTarget?.title ?? ""}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3.5 rounded-[22px] border border-slate-900/[0.06] bg-slate-900/[0.03] p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/12 text-rose-600 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300">
              <Trash2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 space-y-1">
              {deleteTarget && (
                <p className="font-num text-lg font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                  {formatMoney(deleteTarget.amount)}
                </p>
              )}
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {c.deleteConfirm}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              {c.deleteConfirmBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
