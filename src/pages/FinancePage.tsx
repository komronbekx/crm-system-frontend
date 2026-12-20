import { AxiosError } from "axios";
import {
  Ban,
  CreditCard,
  Layers,
  Plus,
  Receipt,
  Search,
  Wallet,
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
import { ExpensesTab } from "@/components/finance/ExpensesTab";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import type { Enrollment, Group } from "@/types/academics";
import {
  PAYMENT_METHOD_LABELS,
  type Charge,
  type Debtor,
  type Payment,
  type PaymentMethod,
} from "@/types/finance";

type FinanceTab = "debtors" | "payments" | "charges" | "expenses";

function formatMoney(value: string | number): string {
  const num = Number(value || 0);
  return `${num.toLocaleString("uz-UZ")} so'm`;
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
  const canEdit =
    user?.role === "director" ||
    user?.role === "admin" ||
    user?.role === "accountant";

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

  useEffect(() => {
    setGroupFilter("");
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
          financeApi.getPayments(1, activeBranchId),
          financeApi.getCharges(1, activeBranchId),
          academicsApi.getGroups(1, activeBranchId),
          academicsApi.getEnrollments({
            status: "active",
            branch_id: activeBranchId ?? undefined,
          }),
        ]);
      setDebtors(debtorsRes);
      setPayments(paymentsRes.results);
      setCharges(chargesRes.results);
      setGroups(groupsRes.results);
      setEnrollments(enrollmentsRes.results);
    } catch {
      toast.error("Moliya ma'lumotlarini yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [groupFilter, search, activeBranchId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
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
      toast.error("Barcha maydonlarni to'g'ri to'ldiring.");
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
      toast.success("To'lov muvaffaqiyatli qabul qilindi!");
      setPaymentModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "To'lovni saqlashda xatolik yuz berdi."),
      );
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleCancelPayment = async (paymentId: string) => {
    if (!window.confirm("Haqiqatan ham ushbu to'lovni bekor qilmoqchimisiz?"))
      return;
    try {
      await financeApi.cancelPayment(paymentId);
      toast.success("To'lov bekor qilindi!");
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, "To'lovni bekor qilishda xatolik."));
    }
  };

  const handleCreateCharge = async (e: FormEvent) => {
    e.preventDefault();
    if (!chargeEnrollmentId || !chargeMonth) {
      toast.error("O'quvchi va oyni tanlang.");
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
      toast.success("Oylik hisob yaratildi!");
      setChargeModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "Hisob yaratishda xatolik yuz berdi."),
      );
    } finally {
      setSubmittingCharge(false);
    }
  };

  const handleBulkCreateCharges = async (e: FormEvent) => {
    e.preventDefault();
    if (!bulkMonth) {
      toast.error("Oyni tanlang.");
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
      toast.success(
        `${res.created_count} ta hisob yaratildi, ${res.skipped_count} ta o'tkazib yuborildi!`,
      );
      setBulkModalOpen(false);
      setActiveTab("charges");
      await loadAll();
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "Ommaviy hisob yaratishda xatolik yuz berdi."),
      );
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Moliya
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            qarzdorlar, to'lovlar, xarajatlar va sof foyda
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={openBulkModal}>
              <Layers className="h-4 w-4" />
              Ommaviy hisob
            </Button>
            <Button variant="secondary" onClick={openChargeModal}>
              <Receipt className="h-4 w-4" />
              Hisob yaratish
            </Button>
            <Button onClick={() => openPaymentModal()}>
              <Plus className="h-4 w-4" />
              To'lov qabul qilish
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("debtors")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "debtors"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Qarzdorlar ({debtors.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("payments")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "payments"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            To'lovlar ({payments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("charges")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "charges"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Oylik hisoblar ({charges.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("expenses")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "expenses"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Xarajatlar
          </button>
        </div>

        {activeTab === "debtors" && (
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="">Barcha guruhlar</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Ism yoki telefon..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-56 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-600"
              />
            </div>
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
                    className="h-12 animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            ) : activeTab === "debtors" ? (
              debtors.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <Wallet className="h-10 w-10 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-500">
                    Qarzdorlar topilmadi.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="px-6 py-3.5">O'quvchi</th>
                      <th className="px-6 py-3.5">Guruh</th>
                      <th className="px-6 py-3.5">Hisoblangan</th>
                      <th className="px-6 py-3.5">To'langan</th>
                      <th className="px-6 py-3.5">Qarz</th>
                      {canEdit && (
                        <th className="px-6 py-3.5 text-right">Amal</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {debtors.map((d) => (
                      <tr
                        key={d.enrollment_id}
                        className="hover:bg-slate-50/60"
                      >
                        <td className="px-6 py-4">
                          <div>
                            {renderStudentName(d.enrollment_id, d.student_name)}
                          </div>
                          <div className="text-xs text-slate-500">
                            {d.phone_number}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {renderGroupName(d.enrollment_id, d.group_title)}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {formatMoney(d.total_charged)}
                        </td>
                        <td className="px-6 py-4 text-emerald-600">
                          {formatMoney(d.total_paid)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-rose-600">
                          {formatMoney(d.debt)}
                        </td>
                        {canEdit && (
                          <td className="px-6 py-4 text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                openPaymentModal(d.enrollment_id, d.debt)
                              }
                            >
                              <CreditCard className="h-3.5 w-3.5" />
                              To'lov qilish
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            ) : activeTab === "payments" ? (
              payments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <CreditCard className="h-10 w-10 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-500">
                    Hozircha to'lovlar yo'q.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="px-6 py-3.5">O'quvchi / Guruh</th>
                      <th className="px-6 py-3.5">Summa</th>
                      <th className="px-6 py-3.5">Usul</th>
                      <th className="px-6 py-3.5">Holat</th>
                      <th className="px-6 py-3.5">Sana</th>
                      {canEdit && (
                        <th className="px-6 py-3.5 text-right">Amal</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((p) => {
                      const cancelled = p.status === "cancelled";
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-4">
                            <div>
                              {renderStudentName(
                                p.enrollment_id,
                                p.student_name,
                              )}
                            </div>
                            <div className="text-xs text-slate-500">
                              {renderGroupName(p.enrollment_id, p.group_title)}
                            </div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-900">
                            {formatMoney(p.amount)}
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {PAYMENT_METHOD_LABELS[p.payment_type] ??
                              p.payment_type}
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant={cancelled ? "warning" : "success"}>
                              {cancelled ? "Bekor qilingan" : "Tasdiqlangan"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-slate-500">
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
                                  Bekor qilish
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
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <Receipt className="h-10 w-10 text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">
                  Hozircha oylik hisoblar yaratilmagan.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="px-6 py-3.5">O'quvchi / Guruh</th>
                    <th className="px-6 py-3.5">Oy</th>
                    <th className="px-6 py-3.5">Summa</th>
                    <th className="px-6 py-3.5">Izoh</th>
                    <th className="px-6 py-3.5">Yaratilgan sana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {charges.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4">
                        <div>
                          {renderStudentName(c.enrollment_id, c.student_name)}
                        </div>
                        <div className="text-xs text-slate-500">
                          {renderGroupName(c.enrollment_id, c.group_title)}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {c.for_month.slice(0, 7)}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {formatMoney(c.amount)}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {c.description || "—"}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {c.created_at.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      {/* Create Payment Modal */}
      <Modal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="To'lov qabul qilish"
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              O'quvchi (guruh bo'yicha)
            </label>
            <select
              value={payEnrollmentId}
              onChange={(e) => setPayEnrollmentId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              required
            >
              <option value="">Yozilishni tanlang</option>
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.student_name} — {enr.group_title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="pay-amount"
            label="Summa (so'm)"
            type="number"
            min="1000"
            step="1000"
            placeholder="Masalan: 500000"
            value={payAmount}
            onChange={(e) => setPayAmount(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              To'lov usuli
            </label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
            >
              <option value="cash">Naqd</option>
              <option value="card">Karta</option>
            </select>
          </div>

          <Input
            id="pay-date"
            label="To'lov sanasi"
            type="date"
            value={payDate}
            onChange={(e) => setPayDate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPaymentModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingPayment}>
              Saqlash
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Charge Modal */}
      <Modal
        open={chargeModalOpen}
        onClose={() => setChargeModalOpen(false)}
        title="Oylik hisob yaratish"
      >
        <form onSubmit={handleCreateCharge} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              O'quvchi (guruh bo'yicha)
            </label>
            <select
              value={chargeEnrollmentId}
              onChange={(e) => setChargeEnrollmentId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              required
            >
              <option value="">Yozilishni tanlang</option>
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.student_name} — {enr.group_title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="charge-month"
            label="Oy"
            type="month"
            value={chargeMonth}
            onChange={(e) => setChargeMonth(e.target.value)}
            required
          />

          <Input
            id="charge-amount"
            label="Summa (bo'sh qoldirilsa kurs narxidan olinadi)"
            type="number"
            min="1000"
            step="1000"
            placeholder="Masalan: 600000"
            value={chargeAmount}
            onChange={(e) => setChargeAmount(e.target.value)}
          />

          <Input
            id="charge-desc"
            label="Izoh (ixtiyoriy)"
            placeholder="Masalan: Dekabr oyi uchun"
            value={chargeDescription}
            onChange={(e) => setChargeDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setChargeModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingCharge}>
              Yaratish
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Create Charges Modal */}
      <Modal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title="Ommaviy oylik hisob yaratish"
        description={
          activeBranch
            ? `${activeBranch.name} filialidagi barcha faol o'quvchilar uchun`
            : "Tanlangan oyda allaqachon hisobi bor o'quvchilar o'tkazib yuboriladi"
        }
      >
        <form onSubmit={handleBulkCreateCharges} className="space-y-4">
          <Input
            id="bulk-charge-month"
            label="Oy"
            type="month"
            value={bulkMonth}
            onChange={(e) => setBulkMonth(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Guruh (ixtiyoriy)
            </label>
            <select
              value={bulkGroupId}
              onChange={(e) => setBulkGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
            >
              <option value="">Barcha faol guruhlar</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="bulk-charge-desc"
            label="Izoh (ixtiyoriy)"
            placeholder="Masalan: Yanvar oyi uchun"
            value={bulkDescription}
            onChange={(e) => setBulkDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setBulkModalOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submittingBulk}>
              Barchasiga yaratish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
