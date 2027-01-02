import {
  AlertCircle,
  Download,
  Layers,
  Plus,
  Receipt,
  Search,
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
import { toast } from "sonner";
import { academicsApi } from "@/api/academics.api";
import { financeApi, type FinanceSummary } from "@/api/finance.api";
import { AiMessageModal } from "@/components/ai/AiMessageModal";
import { ExpensesTab } from "@/components/finance/ExpensesTab";
import {
  COPY,
  extractErrorMessage,
  type FinanceTab,
} from "@/components/finance/financeData";
import { FinanceTables } from "@/components/finance/FinanceTables";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Enrollment, Group } from "@/types/academics";
import {
  PAYMENT_METHOD_LABELS,
  type Charge,
  type Debtor,
  type Payment,
  type PaymentMethod,
} from "@/types/finance";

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

  const [summary, setSummary] = useState<FinanceSummary | null>(null);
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
      const [
        summaryRes,
        debtorsRes,
        paymentsRes,
        chargesRes,
        groupsRes,
        enrollmentsRes,
      ] = await Promise.all([
        financeApi.getSummary(activeBranchId),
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
      setSummary(summaryRes);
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
    () =>
      summary
        ? Number(summary.total_debt || 0)
        : debtors.reduce((sum, d) => sum + Number(d.debt || 0), 0),
    [summary, debtors],
  );

  const activePaymentsSum = useMemo(
    () =>
      summary
        ? Number(summary.total_paid || 0)
        : payments
            .filter((p) => p.status !== "cancelled")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [summary, payments],
  );

  const totalChargesSum = useMemo(
    () =>
      summary
        ? Number(summary.total_charged || 0)
        : charges.reduce((sum, cItem) => sum + Number(cItem.amount || 0), 0),
    [summary, charges],
  );

  const debtorsCount = summary ? summary.debtor_count : debtors.length;
  const confirmedPaymentsCount = summary
    ? summary.payment_count
    : payments.filter((p) => p.status !== "cancelled").length;
  const chargesCount = summary ? summary.charge_count : charges.length;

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
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void handleExportPayments()}
              isLoading={exportingPayments}
            >
              <Download className="h-4 w-4" />
              {c.exportBtn}
            </Button>
            <Button variant="secondary" size="sm" onClick={openBulkModal}>
              <Layers className="h-4 w-4" />
              {c.bulkChargeBtn}
            </Button>
            <Button variant="secondary" size="sm" onClick={openChargeModal}>
              <Receipt className="h-4 w-4" />
              {c.createChargeBtn}
            </Button>
            <Button size="sm" onClick={() => openPaymentModal()}>
              <Plus className="h-4 w-4" />
              {c.acceptPaymentBtn}
            </Button>
          </div>
        )}
      </div>

      {/* Summary KPI Bento Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiTotalDebt}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/12 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25">
              <AlertCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
            {formatMoney(totalDebtSum)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-400/12 dark:text-rose-300">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {c.kpiDebtorsCount(debtorsCount)}
          </p>
        </Card>

        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiActivePayments}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25">
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatMoney(activePaymentsSum)}
          </p>
          <div className="mt-2.5 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiConfirmedCount(confirmedPaymentsCount)}
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${
                    totalChargesSum > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (activePaymentsSum / totalChargesSum) * 100,
                          ),
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </Card>

        <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {c.kpiTotalCharged}
            </span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950">
              <Receipt className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-num mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatMoney(totalChargesSum)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-900/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900 dark:bg-white" />
            {c.kpiChargesCount(chargesCount)}
          </p>
        </Card>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="grid w-full grid-cols-2 gap-1 rounded-3xl border border-white/80 bg-white/60 p-1.5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.1)] backdrop-blur-xl sm:inline-flex sm:w-auto sm:rounded-full sm:p-1 dark:border-white/10 dark:bg-white/[0.06] dark:shadow-none">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-150 sm:gap-2 sm:px-4 ${
                  active
                    ? "bg-slate-900 text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`font-num rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white dark:bg-slate-900/12 dark:text-slate-950"
                        : "bg-slate-900/[0.07] text-slate-600 dark:bg-white/[0.09] dark:text-slate-300"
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
            <Select
              value={groupFilter}
              onChange={setGroupFilter}
              className="w-full sm:w-48"
              options={[
                { value: "", label: c.allGroups },
                ...groups.map((g) => ({ value: g.id, label: g.title })),
              ]}
            />

            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={c.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-full border border-white/80 bg-white/70 pl-10 pr-4 text-sm text-slate-900 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] outline-none backdrop-blur-xl transition-all placeholder:text-slate-400 focus:border-slate-900/35 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
              />
            </div>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="flex w-full flex-wrap items-center gap-2 lg:justify-end">
            <div className="relative w-full sm:w-48">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={c.searchPlaceholder}
                value={paySearch}
                onChange={(e) => {
                  setPaySearch(e.target.value);
                  setPaymentsPage(1);
                }}
                className="h-10 w-full rounded-full border border-white/80 bg-white/70 pl-10 pr-4 text-sm text-slate-900 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] outline-none backdrop-blur-xl transition-all placeholder:text-slate-400 focus:border-slate-900/35 focus:bg-white focus:ring-4 focus:ring-slate-900/[0.07] dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30 dark:focus:ring-white/[0.08]"
              />
            </div>

            <Select
              value={payMethodFilter}
              onChange={(val) => {
                setPayMethodFilter(val as "" | PaymentMethod);
                setPaymentsPage(1);
              }}
              className="w-full sm:w-44"
              options={[
                { value: "", label: c.allMethods },
                ...paymentMethodOptions.map((method) => ({
                  value: method,
                  label: getMethodLabel(method),
                })),
              ]}
            />

            <Select
              value={payStatusFilter}
              onChange={(val) => {
                setPayStatusFilter(val as "" | "active" | "cancelled");
                setPaymentsPage(1);
              }}
              className="w-full sm:w-44"
              options={[
                { value: "", label: c.allStatuses },
                { value: "active", label: c.statusConfirmed },
                { value: "cancelled", label: c.statusCancelled },
              ]}
            />

            <DatePicker
              value={payDateFrom}
              onChange={(val) => {
                setPayDateFrom(val);
                setPaymentsPage(1);
              }}
              className="w-full sm:w-auto"
            />
            <DatePicker
              value={payDateTo}
              onChange={(val) => {
                setPayDateTo(val);
                setPaymentsPage(1);
              }}
              align="right"
              className="w-full sm:w-auto"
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
        <FinanceTables
          activeTab={activeTab}
          loading={loading}
          canEdit={canEdit}
          copy={c}
          debtors={debtors}
          payments={payments}
          charges={charges}
          enrollmentMap={enrollmentMap}
          formatMoney={formatMoney}
          getMethodLabel={getMethodLabel}
          onSelectAiDebtor={setAiDebtor}
          onOpenPaymentModal={openPaymentModal}
          onCancelPayment={(id) => void handleCancelPayment(id)}
          paymentsPage={paymentsPage}
          paymentsTotal={paymentsTotal}
          paymentsHasNext={paymentsHasNext}
          paymentsHasPrev={paymentsHasPrev}
          onPaymentsPageChange={setPaymentsPage}
          chargesPage={chargesPage}
          chargesTotal={chargesTotal}
          chargesHasNext={chargesHasNext}
          chargesHasPrev={chargesHasPrev}
          onChargesPageChange={setChargesPage}
        />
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
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.studentByGroupLabel}
            </label>
            <Select
              value={payEnrollmentId}
              onChange={setPayEnrollmentId}
              placeholder={c.selectEnrollment}
              className="w-full"
              options={[
                { value: "", label: c.selectEnrollment },
                ...enrollments.map((enr) => ({
                  value: enr.id,
                  label: `${enr.student_name} — ${enr.group_title}`,
                })),
              ]}
            />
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
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.methodLabel}
            </label>
            <Select
              value={payMethod}
              onChange={(val) => setPayMethod(val as PaymentMethod)}
              className="w-full"
              options={paymentMethodOptions.map((method) => ({
                value: method,
                label: getMethodLabel(method),
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.dateLabel}
            </label>
            <DatePicker
              value={payDate}
              onChange={setPayDate}
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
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
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.studentByGroupLabel}
            </label>
            <Select
              value={chargeEnrollmentId}
              onChange={setChargeEnrollmentId}
              placeholder={c.selectEnrollment}
              className="w-full"
              options={[
                { value: "", label: c.selectEnrollment },
                ...enrollments.map((enr) => ({
                  value: enr.id,
                  label: `${enr.student_name} — ${enr.group_title}`,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.monthLabel}
            </label>
            <MonthPicker
              value={chargeMonth}
              onChange={setChargeMonth}
              className="w-full"
            />
          </div>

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

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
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
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.monthLabel}
            </label>
            <MonthPicker
              value={bulkMonth}
              onChange={setBulkMonth}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {c.bulkGroupLabel}
            </label>
            <Select
              value={bulkGroupId}
              onChange={setBulkGroupId}
              placeholder={c.bulkGroupAll}
              className="w-full"
              options={[
                { value: "", label: c.bulkGroupAll },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.title,
                })),
              ]}
            />
          </div>

          <Input
            id="bulk-description"
            label={c.descriptionLabel}
            placeholder={c.descriptionPlaceholder}
            value={bulkDescription}
            onChange={(e) => setBulkDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 border-t border-slate-900/[0.06] pt-4 dark:border-white/[0.08]">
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
