import { Plus, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { apiClient } from "@/api/client";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { formatUZS } from "@/utils/format";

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

const CATEGORY_OPTIONS: { value: ExpenseCategory; label: string }[] = [
  { value: "salary", label: "Maosh" },
  { value: "rent", label: "Ijara" },
  { value: "marketing", label: "Reklama" },
  { value: "utilities", label: "Kommunal" },
  { value: "other", label: "Boshqa" },
];

export function ExpensesTab() {
  const { user } = useAuth();
  const { activeBranchId, branches } = useBranch();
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
      toast.error("Xarajatlar ma'lumotlarini yuklashda xatolik.");
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, categoryFilter]);

  useEffect(() => {
    loadData();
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
      toast.error("Barcha majburiy maydonlarni to'ldiring.");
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
      toast.success("Xarajat qo'shildi!");
      setModalOpen(false);
      await loadData();
    } catch {
      toast.error("Xarajatni saqlashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Ushbu xarajatni o'chirmoqchimisiz?")) return;
    try {
      await apiClient.delete(`/expenses/${id}/`);
      toast.success("Xarajat o'chirildi!");
      await loadData();
    } catch {
      toast.error("Xarajatni o'chirishda xatolik.");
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
            <span className="text-xs font-medium text-slate-500">
              Jami daromad
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {profit ? formatUZS(profit.total_revenue) : "0 so'm"}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Jami xarajat
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-600">
            {profit ? formatUZS(profit.total_expenses) : "0 so'm"}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Sof foyda ({profit?.margin_pct ?? 0}%)
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isProfitPositive
                  ? "bg-blue-50 text-blue-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              isProfitPositive ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {profit ? formatUZS(profit.net_profit) : "0 so'm"}
          </p>
        </Card>
      </div>

      {/* Category Chips */}
      {profit && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("")}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              categoryFilter === ""
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Barchasi
          </button>
          {profit.expenses_by_category.map((cat) => (
            <button
              key={cat.category}
              type="button"
              onClick={() => setCategoryFilter(cat.category)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                categoryFilter === cat.category
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat.label}: {formatUZS(cat.amount)}
            </button>
          ))}

          <div className="ml-auto">
            <Button size="sm" onClick={openModal}>
              <Plus className="h-4 w-4" />
              Xarajat qo'shish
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
                  className="h-12 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <TrendingDown className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                Hozircha xarajatlar kiritilmagan.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3.5">Nomi</th>
                  <th className="px-6 py-3.5">Kategoriya</th>
                  <th className="px-6 py-3.5">Filial</th>
                  <th className="px-6 py-3.5">Sana</th>
                  <th className="px-6 py-3.5">Summa</th>
                  <th className="px-6 py-3.5 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">
                        {item.title}
                      </p>
                      {item.note && (
                        <p className="text-xs text-slate-500">{item.note}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="default">{item.category_label}</Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.branch_name ?? "Umumiy"}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {item.expense_date}
                    </td>
                    <td className="px-6 py-4 font-semibold text-rose-600">
                      {formatUZS(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        title="O'chirish"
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
        title="Yangi xarajat qo'shish"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="expense-title"
            label="Nomi"
            placeholder="Masalan: Dekabr oyi ijarasi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Kategoriya
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="expense-amount"
              label="Summa (so'm)"
              type="number"
              min="1000"
              step="1000"
              placeholder="Masalan: 1500000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="expense-date"
              label="Sana"
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              required
            />

            {isDirector && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Filial
                </label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
                >
                  <option value="">Umumiy (barcha filiallar)</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <Input
            id="expense-note"
            label="Izoh (ixtiyoriy)"
            placeholder="Qo'shimcha ma'lumot..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submitting}>
              Saqlash
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
