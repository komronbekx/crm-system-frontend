import { AxiosError } from "axios";
import {
  Calculator,
  CheckCircle2,
  Pencil,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";

import {
  salaryApi,
  type SalaryType,
  type TeacherPayroll,
  type TeacherSalarySettingItem,
} from "@/api/salary.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";

type SalaryTab = "payrolls" | "settings";

interface SalariesCopy {
  title: string;
  subtitle: string;
  currency: string;
  locale: string;
  calculateBtn: string;
  tabPayrolls: string;
  tabSettings: string;
  statTotal: string;
  statPaid: string;
  statPending: string;
  emptyPayrolls: string;
  emptySettings: string;
  colTeacher: string;
  colType: string;
  colRate: string;
  colLessons: string;
  colPayments: string;
  colAmount: string;
  colStatus: string;
  colAction: string;
  statusDraft: string;
  statusPaid: string;
  payBtn: string;
  payModalTitle: string;
  payConfirmBtn: string;
  payConfirm: string;
  editRateBtn: string;
  notConfigured: string;
  modalTitle: string;
  modalDesc: (name: string) => string;
  rateTypeLabel: string;
  rateValueLabel: (type: SalaryType) => string;
  loadError: string;
  calcSuccess: (updated: number, skipped: number) => string;
  calcError: string;
  paySuccess: string;
  payError: string;
  saveSuccess: string;
  saveError: string;
  types: Record<SalaryType, string>;
}

const COPY: Record<Lang, SalariesCopy> = {
  uz: {
    title: "O'qituvchilar maoshi",
    subtitle:
      "Oylik vedomost, stavkalar va xarajatlar bilan avtomatik bog'lash",
    currency: "so'm",
    locale: "uz-UZ",
    calculateBtn: "Maosh hisoblash",
    tabPayrolls: "Oylik Vedomost",
    tabSettings: "Stavkalar",
    statTotal: "Jami maosh",
    statPaid: "To'langan",
    statPending: "Kutilmoqda",
    emptyPayrolls: "Bu oy uchun maosh hisoblanmagan",
    emptySettings: "O'qituvchilar topilmadi",
    colTeacher: "O'qituvchi",
    colType: "Turi",
    colRate: "Stavka",
    colLessons: "Darslar",
    colPayments: "Guruh to'lovlari",
    colAmount: "Yakuniy summa",
    colStatus: "Holat",
    colAction: "Amal",
    statusDraft: "Kutilmoqda",
    statusPaid: "To'langan",
    payBtn: "To'landi",
    payModalTitle: "To'lovni tasdiqlash",
    payConfirmBtn: "Tasdiqlash",
    payConfirm:
      "Maosh to'langan deb belgilansinmi? Xarajatlar bo'limiga avtomatik yoziladi.",
    editRateBtn: "Stavka",
    notConfigured: "Belgilanmagan",
    modalTitle: "Maosh stavkasini sozlash",
    modalDesc: (name) => `O'qituvchi: ${name}`,
    rateTypeLabel: "Hisoblash turi",
    rateValueLabel: (type) =>
      type === "percentage"
        ? "Foiz (0–100%)"
        : type === "per_lesson"
          ? "1 dars uchun (so'm)"
          : "Oylik qat'iy summa (so'm)",
    loadError: "Maosh ma'lumotlarini yuklashda xatolik.",
    calcSuccess: (updated, skipped) =>
      `${updated} ta o'qituvchi hisoblandi (${skipped} ta to'langan o'tkazib yuborildi).`,
    calcError: "Maosh hisoblashda xatolik.",
    paySuccess: "To'langan deb belgilandi va Xarajatlarga yozildi!",
    payError: "To'lashda xatolik.",
    saveSuccess: "Stavka saqlandi!",
    saveError: "Stavkani saqlashda xatolik.",
    types: {
      percentage: "Foizli",
      per_lesson: "Dars boshiga",
      fixed: "Qat'iy oylik",
    },
  },
  ru: {
    title: "Зарплата преподавателей",
    subtitle: "Ежемесячная ведомость, ставки и автозапись в расходы",
    currency: "сум",
    locale: "ru-RU",
    calculateBtn: "Рассчитать",
    tabPayrolls: "Ведомость",
    tabSettings: "Ставки",
    statTotal: "Всего начислено",
    statPaid: "Выплачено",
    statPending: "Ожидает",
    emptyPayrolls: "За этот месяц расчётов пока нет",
    emptySettings: "Преподаватели не найдены",
    colTeacher: "Преподаватель",
    colType: "Тип",
    colRate: "Ставка",
    colLessons: "Уроки",
    colPayments: "Оплаты групп",
    colAmount: "Итого",
    colStatus: "Статус",
    colAction: "Действие",
    statusDraft: "Ожидает",
    statusPaid: "Выплачено",
    payBtn: "Выплачено",
    payModalTitle: "Подтвердить выплату",
    payConfirmBtn: "Подтвердить",
    payConfirm:
      "Отметить как выплаченное? Сумма автоматически добавится в расходы.",
    editRateBtn: "Ставка",
    notConfigured: "Не задано",
    modalTitle: "Настройка ставки",
    modalDesc: (name) => `Преподаватель: ${name}`,
    rateTypeLabel: "Тип расчёта",
    rateValueLabel: (type) =>
      type === "percentage"
        ? "Процент (0–100%)"
        : type === "per_lesson"
          ? "За 1 урок (сум)"
          : "Фиксированный оклад (сум)",
    loadError: "Ошибка при загрузке данных по зарплате.",
    calcSuccess: (updated, skipped) =>
      `Рассчитано: ${updated} (пропущено выплаченных: ${skipped}).`,
    calcError: "Ошибка при расчёте зарплаты.",
    paySuccess: "Отмечено как выплаченное и добавлено в расходы!",
    payError: "Ошибка при выплате.",
    saveSuccess: "Ставка сохранена!",
    saveError: "Ошибка при сохранении ставки.",
    types: {
      percentage: "Процент",
      per_lesson: "За урок",
      fixed: "Фиксированная",
    },
  },
  en: {
    title: "Teacher salaries",
    subtitle: "Monthly payroll, rates, and automatic expense logging",
    currency: "UZS",
    locale: "en-US",
    calculateBtn: "Calculate",
    tabPayrolls: "Payroll",
    tabSettings: "Rates",
    statTotal: "Total payroll",
    statPaid: "Paid",
    statPending: "Pending",
    emptyPayrolls: "No payroll records for this month",
    emptySettings: "No teachers found",
    colTeacher: "Teacher",
    colType: "Type",
    colRate: "Rate",
    colLessons: "Lessons",
    colPayments: "Group payments",
    colAmount: "Total amount",
    colStatus: "Status",
    colAction: "Action",
    statusDraft: "Pending",
    statusPaid: "Paid",
    payBtn: "Mark paid",
    payModalTitle: "Confirm payout",
    payConfirmBtn: "Confirm",
    payConfirm: "Mark this salary as paid? It will be logged under Expenses.",
    editRateBtn: "Set rate",
    notConfigured: "Not set",
    modalTitle: "Configure salary rate",
    modalDesc: (name) => `Teacher: ${name}`,
    rateTypeLabel: "Calculation type",
    rateValueLabel: (type) =>
      type === "percentage"
        ? "Percentage (0–100%)"
        : type === "per_lesson"
          ? "Per lesson (UZS)"
          : "Monthly fixed (UZS)",
    loadError: "Failed to load salary data.",
    calcSuccess: (updated, skipped) =>
      `Calculated ${updated} teacher(s) (${skipped} paid skipped).`,
    calcError: "Failed to calculate salaries.",
    paySuccess: "Marked as paid and added to Expenses!",
    payError: "Failed to mark salary as paid.",
    saveSuccess: "Rate saved!",
    saveError: "Failed to save rate.",
    types: {
      percentage: "Percentage",
      per_lesson: "Per lesson",
      fixed: "Fixed monthly",
    },
  },
};

function extractErr(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<{ detail?: string } | string[]>;
  const data = axiosErr.response?.data;
  if (Array.isArray(data) && data.length > 0) return String(data[0]);
  if (data && typeof data === "object" && "detail" in data && data.detail) {
    return data.detail;
  }
  return fallback;
}

export function SalariesPage() {
  const { user } = useAuth();
  const { activeBranchId } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canManage = user?.role === "director" || user?.role === "accountant";

  const [tab, setTab] = useState<SalaryTab>("payrolls");
  const [month, setMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  const [payrolls, setPayrolls] = useState<TeacherPayroll[]>([]);
  const [settings, setSettings] = useState<TeacherSalarySettingItem[]>([]);

  // Rate modal
  const [editingTeacher, setEditingTeacher] =
    useState<TeacherSalarySettingItem | null>(null);
  const [salaryType, setSalaryType] = useState<SalaryType>("percentage");
  const [rate, setRate] = useState("40");
  const [savingRate, setSavingRate] = useState(false);

  // Pay confirmation modal
  const [payTarget, setPayTarget] = useState<TeacherPayroll | null>(null);
  const [paying, setPaying] = useState(false);

  const formatMoney = useCallback(
    (value: string | number): string =>
      `${Number(value || 0).toLocaleString(c.locale)} ${c.currency}`,
    [c.currency, c.locale],
  );

  const formatRate = useCallback(
    (type: SalaryType, value: string): string =>
      type === "percentage" ? `${Number(value)}%` : formatMoney(value),
    [formatMoney],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const payrollRes = await salaryApi.getPayrolls(month, activeBranchId);
      setPayrolls(payrollRes);
      if (canManage) {
        const settingsRes = await salaryApi.getSettings(activeBranchId);
        setSettings(settingsRes);
      }
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [month, activeBranchId, canManage, c.loadError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const totals = useMemo(() => {
    const total = payrolls.reduce((s, p) => s + Number(p.amount || 0), 0);
    const paid = payrolls
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    return { total, paid, pending: total - paid };
  }, [payrolls]);

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const res = await salaryApi.calculatePayrolls(month, activeBranchId);
      toast.success(c.calcSuccess(res.updated_count, res.skipped_paid));
      setTab("payrolls");
      await loadAll();
    } catch (err) {
      toast.error(extractErr(err, c.calcError));
    } finally {
      setCalculating(false);
    }
  };

  const handleConfirmPay = async () => {
    if (!payTarget) return;
    setPaying(true);
    try {
      await salaryApi.markPaid(payTarget.id);
      toast.success(c.paySuccess);
      setPayTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(extractErr(err, c.payError));
    } finally {
      setPaying(false);
    }
  };

  const openRateModal = (item: TeacherSalarySettingItem) => {
    setEditingTeacher(item);
    setSalaryType(item.salary_type ?? "percentage");
    setRate(item.rate ? String(Number(item.rate)) : "40");
  };

  const handleSaveRate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    setSavingRate(true);
    try {
      await salaryApi.saveSetting({
        teacher_id: editingTeacher.teacher_id,
        salary_type: salaryType,
        rate,
      });
      toast.success(c.saveSuccess);
      setEditingTeacher(null);
      await loadAll();
    } catch (err) {
      toast.error(extractErr(err, c.saveError));
    } finally {
      setSavingRate(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{c.subtitle}</p>
        </div>

        <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:items-center">
          <MonthPicker
            value={month}
            onChange={setMonth}
            className="w-full sm:w-48"
          />
          {canManage && (
            <Button
              onClick={() => void handleCalculate()}
              isLoading={calculating}
              className="w-full justify-center sm:w-auto"
            >
              <Calculator className="h-4 w-4" />
              {c.calculateBtn}
            </Button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Card className="p-4">
          <p className="text-xs font-semibold text-slate-500">{c.statTotal}</p>
          <p className="mt-1.5 text-xl font-extrabold tabular-nums text-slate-900">
            {formatMoney(totals.total)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-slate-500">{c.statPaid}</p>
          <p className="mt-1.5 text-xl font-extrabold tabular-nums text-emerald-600">
            {formatMoney(totals.paid)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-slate-500">
            {c.statPending}
          </p>
          <p className="mt-1.5 text-xl font-extrabold tabular-nums text-amber-600">
            {formatMoney(totals.pending)}
          </p>
        </Card>
      </div>

      {/* Tabs */}
      {canManage && (
        <div className="grid w-full grid-cols-2 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => setTab("payrolls")}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all ${
              tab === "payrolls"
                ? "bg-theme-gradient text-white shadow-theme"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <Wallet className="h-4 w-4 shrink-0" />
            <span className="truncate">{c.tabPayrolls}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all ${
              tab === "settings"
                ? "bg-theme-gradient text-white shadow-theme"
                : "text-slate-600 hover:bg-slate-100/80"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span className="truncate">{c.tabSettings}</span>
          </button>
        </div>
      )}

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
          ) : tab === "payrolls" || !canManage ? (
            payrolls.length === 0 ? (
              <p className="py-14 text-center text-sm font-medium text-slate-500">
                {c.emptyPayrolls}
              </p>
            ) : (
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colTeacher}
                    </th>
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colType}
                    </th>
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colLessons}
                    </th>
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colPayments}
                    </th>
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colAmount}
                    </th>
                    <th className="whitespace-nowrap px-6 py-3.5">
                      {c.colStatus}
                    </th>
                    {canManage && (
                      <th className="whitespace-nowrap px-6 py-3.5 text-right">
                        {c.colAction}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payrolls.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                        {p.teacher_name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {c.types[p.salary_type]} (
                        {formatRate(p.salary_type, p.rate)})
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 tabular-nums text-slate-700">
                        {p.lessons_count}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 tabular-nums text-slate-700">
                        {formatMoney(p.payments_sum)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-bold tabular-nums text-slate-900">
                        {formatMoney(p.amount)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge
                          variant={p.status === "paid" ? "success" : "warning"}
                          dot
                        >
                          {p.status === "paid" ? c.statusPaid : c.statusDraft}
                        </Badge>
                      </td>
                      {canManage && (
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          {p.status === "draft" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setPayTarget(p)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              {c.payBtn}
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : settings.length === 0 ? (
            <p className="py-14 text-center text-sm font-medium text-slate-500">
              {c.emptySettings}
            </p>
          ) : (
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-6 py-3.5">
                    {c.colTeacher}
                  </th>
                  <th className="whitespace-nowrap px-6 py-3.5">{c.colType}</th>
                  <th className="whitespace-nowrap px-6 py-3.5">{c.colRate}</th>
                  <th className="whitespace-nowrap px-6 py-3.5 text-right">
                    {c.colAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {settings.map((item) => (
                  <tr key={item.teacher_id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                      {item.teacher_name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {item.salary_type
                        ? c.types[item.salary_type]
                        : c.notConfigured}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold tabular-nums text-slate-900">
                      {item.salary_type && item.rate
                        ? formatRate(item.salary_type, item.rate)
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openRateModal(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {c.editRateBtn}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Rate Modal */}
      <Modal
        open={editingTeacher !== null}
        onClose={() => setEditingTeacher(null)}
        title={c.modalTitle}
        description={
          editingTeacher ? c.modalDesc(editingTeacher.teacher_name) : ""
        }
      >
        <form onSubmit={handleSaveRate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              {c.rateTypeLabel}
            </label>
            <Select
              value={salaryType}
              onChange={(val) => setSalaryType(val as SalaryType)}
              className="w-full"
              options={[
                { value: "percentage", label: c.types.percentage },
                { value: "per_lesson", label: c.types.per_lesson },
                { value: "fixed", label: c.types.fixed },
              ]}
            />
          </div>

          <Input
            id="salary-rate"
            type="number"
            min="0"
            max={salaryType === "percentage" ? "100" : undefined}
            step={salaryType === "percentage" ? "1" : "1000"}
            label={c.rateValueLabel(salaryType)}
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingTeacher(null)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={savingRate}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Pay Confirmation Modal */}
      <Modal
        open={payTarget !== null}
        onClose={() => {
          if (!paying) setPayTarget(null);
        }}
        title={c.payModalTitle}
        description={payTarget ? c.modalDesc(payTarget.teacher_name) : ""}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-1">
              {payTarget && (
                <p className="text-lg font-extrabold tabular-nums text-slate-900">
                  {formatMoney(payTarget.amount)}
                </p>
              )}
              <p className="text-sm leading-relaxed text-slate-600">
                {c.payConfirm}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={paying}
              onClick={() => setPayTarget(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              isLoading={paying}
              onClick={() => void handleConfirmPay()}
            >
              {c.payConfirmBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
