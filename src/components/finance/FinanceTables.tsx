import {
  Ban,
  Banknote,
  CreditCard,
  Receipt,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import type { Charge, Debtor, Payment, PaymentMethod } from "@/types/finance";
import { getInitials, type FinanceCopy, type FinanceTab } from "./financeData";

interface FinanceTablesProps {
  activeTab: Exclude<FinanceTab, "expenses">;
  loading: boolean;
  canEdit: boolean;
  copy: FinanceCopy;
  debtors: Debtor[];
  payments: Payment[];
  charges: Charge[];
  enrollmentMap: Record<string, { student_id: string; group_id: string }>;
  formatMoney: (value: string | number) => string;
  getMethodLabel: (method: PaymentMethod) => string;
  onSelectAiDebtor: (debtor: Debtor) => void;
  onOpenPaymentModal: (enrollmentId: string, suggestedAmount: string) => void;
  onCancelPayment: (paymentId: string) => void;
  paymentsPage: number;
  paymentsTotal: number;
  paymentsHasNext: boolean;
  paymentsHasPrev: boolean;
  onPaymentsPageChange: (page: number) => void;
  chargesPage: number;
  chargesTotal: number;
  chargesHasNext: boolean;
  chargesHasPrev: boolean;
  onChargesPageChange: (page: number) => void;
}

export function FinanceTables({
  activeTab,
  loading,
  canEdit,
  copy: c,
  debtors,
  payments,
  charges,
  enrollmentMap,
  formatMoney,
  getMethodLabel,
  onSelectAiDebtor,
  onOpenPaymentModal,
  onCancelPayment,
  paymentsPage,
  paymentsTotal,
  paymentsHasNext,
  paymentsHasPrev,
  onPaymentsPageChange,
  chargesPage,
  chargesTotal,
  chargesHasNext,
  chargesHasPrev,
  onChargesPageChange,
}: FinanceTablesProps) {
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
        className="transition-opacity hover:opacity-70"
      >
        {title}
      </Link>
    );
  };

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.05]"
              />
            ))}
          </div>
        ) : activeTab === "debtors" ? (
          debtors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                <Wallet className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {c.emptyDebtors}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                  <th className="px-6 py-4">{c.colStudent}</th>
                  <th className="px-6 py-4">{c.colGroup}</th>
                  <th className="px-6 py-4">{c.colCharged}</th>
                  <th className="px-6 py-4">{c.colPaid}</th>
                  <th className="px-6 py-4">{c.colDebt}</th>
                  {canEdit && (
                    <th className="px-6 py-4 text-right">{c.colAction}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {debtors.map((d) => (
                  <tr
                    key={d.enrollment_id}
                    className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-500/12 text-xs font-bold text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                          {getInitials(d.student_name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {renderStudentName(d.enrollment_id, d.student_name)}
                          </div>
                          <div className="font-num text-xs text-slate-500 dark:text-slate-400">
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
                    <td className="font-num px-6 py-4 font-medium text-slate-600 dark:text-slate-300">
                      {formatMoney(d.total_charged)}
                    </td>
                    <td className="font-num px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatMoney(d.total_paid)}
                    </td>
                    <td className="font-num px-6 py-4 font-bold text-rose-600 dark:text-rose-400">
                      {formatMoney(d.debt)}
                    </td>
                    {canEdit && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => onSelectAiDebtor(d)}
                            title={c.aiMessageTitle}
                          >
                            <Sparkles className="h-3.5 w-3.5 text-slate-900 dark:text-white" />
                            {c.aiMessageBtn}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() =>
                              onOpenPaymentModal(d.enrollment_id, d.debt)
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
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
                <CreditCard className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {c.emptyPayments}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                  <th className="px-6 py-4">{c.colStudentGroup}</th>
                  <th className="px-6 py-4">{c.colAmount}</th>
                  <th className="px-6 py-4">{c.colMethod}</th>
                  <th className="px-6 py-4">{c.colStatus}</th>
                  <th className="px-6 py-4">{c.colDate}</th>
                  {canEdit && (
                    <th className="px-6 py-4 text-right">{c.colAction}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {payments.map((p) => {
                  const cancelled = p.status === "cancelled";
                  const isCash = p.payment_type === "cash";
                  return (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.07] text-xs font-bold text-slate-800 dark:bg-white/[0.1] dark:text-white">
                            {getInitials(p.student_name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {renderStudentName(
                                p.enrollment_id,
                                p.student_name,
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {renderGroupName(p.enrollment_id, p.group_title)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        className={`font-num px-6 py-4 font-bold ${
                          cancelled
                            ? "text-slate-400 line-through dark:text-slate-500"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {formatMoney(p.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          {isCash ? (
                            <Banknote className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <CreditCard className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                          )}
                          {getMethodLabel(p.payment_type)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={cancelled ? "warning" : "success"} dot>
                          {cancelled ? c.statusCancelled : c.statusConfirmed}
                        </Badge>
                      </td>
                      <td className="font-num px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                        {p.payment_date}
                      </td>
                      {canEdit && (
                        <td className="px-6 py-4 text-right">
                          {!cancelled && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => onCancelPayment(p.id)}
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
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/[0.05] text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
              <Receipt className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {c.emptyCharges}
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/[0.06] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 dark:border-white/[0.08] dark:text-slate-500">
                <th className="px-6 py-4">{c.colStudentGroup}</th>
                <th className="px-6 py-4">{c.colMonth}</th>
                <th className="px-6 py-4">{c.colAmount}</th>
                <th className="px-6 py-4">{c.colDescription}</th>
                <th className="px-6 py-4">{c.colCreatedAt}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
              {charges.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900/[0.07] text-xs font-bold text-slate-800 dark:bg-white/[0.1] dark:text-white">
                        {getInitials(item.student_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {renderStudentName(
                            item.enrollment_id,
                            item.student_name,
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {renderGroupName(
                            item.enrollment_id,
                            item.group_title,
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="default">
                      <span className="font-num">
                        {item.for_month.slice(0, 7)}
                      </span>
                    </Badge>
                  </td>
                  <td className="font-num px-6 py-4 font-bold text-slate-900 dark:text-white">
                    {formatMoney(item.amount)}
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                    {item.description || "—"}
                  </td>
                  <td className="font-num px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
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
          onPageChange={onPaymentsPageChange}
        />
      )}

      {!loading && activeTab === "charges" && (
        <Pagination
          page={chargesPage}
          totalCount={chargesTotal}
          hasNext={chargesHasNext}
          hasPrev={chargesHasPrev}
          onPageChange={onChargesPageChange}
        />
      )}
    </Card>
  );
}
