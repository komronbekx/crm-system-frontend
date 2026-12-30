import { LayoutGrid, List, Plus, QrCode, Search, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { academicsApi } from "@/api/academics.api";
import { leadsApi } from "@/api/leads.api";
import { AiMessageModal } from "@/components/ai/AiMessageModal";
import { LeadsBoardAndTable } from "@/components/leads/LeadsBoardAndTable";
import {
  COLUMN_PAGE_SIZE,
  COLUMNS,
  COPY,
  INITIAL_LIMITS,
  type ViewMode,
} from "@/components/leads/leadsData";
import { PublicApplyLinkModal } from "@/components/leads/PublicApplyLinkModal";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatUzPhone, isValidUzPhone, normalizeUzPhone } from "@/lib/phone";
import type { Course, Group } from "@/types/academics";
import {
  LEAD_SOURCE_LABELS,
  type Lead,
  type LeadSource,
  type LeadStatus,
} from "@/types/leads";

export function LeadsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const { lang, t } = useLanguage();
  const c = COPY[lang];

  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [leads, setLeads] = useState<Lead[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [columnLimits, setColumnLimits] =
    useState<Record<LeadStatus, number>>(INITIAL_LIMITS);

  // AI message modal
  const [aiLead, setAiLead] = useState<Lead | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [source, setSource] = useState<LeadSource>("instagram");
  const [courseId, setCourseId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Convert modal
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [convertGroupId, setConvertGroupId] = useState("");
  const [convertDiscount, setConvertDiscount] = useState("0");
  const [convertStartDate, setConvertStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [converting, setConverting] = useState(false);

  const getSourceLabel = useCallback(
    (src: LeadSource): string => c.sources[src] ?? LEAD_SOURCE_LABELS[src],
    [c.sources],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const branchParam = activeBranchId ?? undefined;
      const [leadsRes, coursesRes, groupsRes] = await Promise.all([
        leadsApi.getLeads({ branch_id: branchParam, search }),
        academicsApi.getCourses(1, branchParam),
        academicsApi.getGroups(1, branchParam),
      ]);
      setLeads(leadsRes);
      setCourses(coursesRes.results);
      setGroups(groupsRes.results);
    } catch {
      toast.error(c.loadError);
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, search, c.loadError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const openCreateModal = () => {
    setFullName("");
    setPhone("+998 ");
    setSource("instagram");
    setCourseId("");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setNote("");
    setCreateOpen(true);
  };

  const openConvertModal = (lead: Lead) => {
    setConvertingLead(lead);
    setConvertGroupId("");
    setConvertDiscount("0");
    setConvertStartDate(new Date().toISOString().slice(0, 10));
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidUzPhone(phone)) {
      toast.error(c.phoneFormatError);
      return;
    }
    setSubmitting(true);
    try {
      await leadsApi.createLead({
        full_name: fullName.trim(),
        phone_number: normalizeUzPhone(phone),
        status: "new",
        source,
        course_id: courseId || null,
        note: note.trim(),
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      });
      toast.success(c.leadCreated);
      setCreateOpen(false);
      await loadAll();
    } catch {
      toast.error(c.leadCreateError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    try {
      await leadsApi.updateLead(leadId, { status });
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status } : l)),
      );
      toast.success(c.statusUpdated);
    } catch {
      toast.error(c.statusUpdateError);
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!window.confirm(c.deleteConfirm)) return;
    try {
      await leadsApi.deleteLead(leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      toast.success(c.deletedSuccess);
    } catch {
      toast.error(c.deleteError);
    }
  };

  const handleConvert = async (e: FormEvent) => {
    e.preventDefault();
    if (!convertingLead) return;
    setConverting(true);
    try {
      await leadsApi.convertLead(convertingLead.id, {
        group_id: convertGroupId || null,
        discount: convertDiscount || "0",
        start_date: convertStartDate || null,
      });
      toast.success(c.convertedSuccess(convertingLead.full_name));
      setConvertingLead(null);
      await loadAll();
    } catch {
      toast.error(c.convertError);
    } finally {
      setConverting(false);
    }
  };

  const totalCount = leads.length;
  const newCount = leads.filter((l) => l.status === "new").length;
  const trialCount = leads.filter((l) => l.status === "trial").length;
  const enrolledCount = leads.filter((l) => l.status === "enrolled").length;
  const conversionRate =
    totalCount > 0 ? Math.round((enrolledCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
            {c.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeBranch ? `${activeBranch.name} — ` : `${c.allBranches} — `}
            {c.subtitleSuffix}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={c.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9.5 w-full rounded-full border border-white/80 bg-white/75 pl-9.5 pr-4 text-sm text-slate-900 shadow-xs backdrop-blur-md outline-none transition-all placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/65 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            {/* View Mode Toggle */}
            <div className="grid flex-1 grid-cols-2 rounded-full border border-white/80 bg-white/65 p-0.5 shadow-xs backdrop-blur-md sm:inline-flex sm:flex-none dark:border-white/[0.1] dark:bg-slate-900/60">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "kanban"
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                {c.viewKanban}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "table"
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5 shrink-0" />
                {c.viewTable}
              </button>
            </div>

            {canEdit && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => setQrModalOpen(true)}
                  size="sm"
                  className="h-9.5 shrink-0 justify-center whitespace-nowrap rounded-full px-3.5"
                >
                  <QrCode className="text-theme h-4 w-4 shrink-0" />
                  Ariza havolasi
                </Button>
                <Button
                  onClick={openCreateModal}
                  size="sm"
                  className="h-9.5 shrink-0 justify-center whitespace-nowrap rounded-full px-4"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  {c.addLeadBtn}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Summary Bento Strip */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {c.statTotal}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(totalCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            {c.statNew}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(newCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {c.statTrial}
          </p>
          <p className="font-num mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {c.countSuffix(trialCount)}
          </p>
        </div>

        <div className="glass-card rounded-[24px] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              {c.statConversion}
            </p>
            <span className="font-num text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              {conversionRate}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, conversionRate))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="glass-card h-80 animate-pulse rounded-[24px]"
            />
          ))}
        </div>
      ) : (
        <LeadsBoardAndTable
          viewMode={viewMode}
          copy={c}
          leads={leads}
          activeBranchId={activeBranchId}
          canEdit={canEdit}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          columnLimits={columnLimits}
          onShowMore={(status) =>
            setColumnLimits((prev) => ({
              ...prev,
              [status]: prev[status] + COLUMN_PAGE_SIZE,
            }))
          }
          getSourceLabel={getSourceLabel}
          onStatusChange={(id, status) => void handleStatusChange(id, status)}
          onDelete={(id) => void handleDelete(id)}
          onSelectAiLead={setAiLead}
          onOpenConvertModal={openConvertModal}
        />
      )}

      {/* Create Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={c.createModalTitle}
        description={c.createModalDesc}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <Input
            id="lead-name"
            label={c.nameLabel}
            placeholder={c.namePlaceholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="lead-phone"
            type="tel"
            inputMode="numeric"
            label={c.phoneLabel}
            placeholder="+998 90 123 45 67"
            maxLength={17}
            value={phone}
            onChange={(e) => setPhone(formatUzPhone(e.target.value))}
            className="tabular-nums"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.sourceLabel}
              </label>
              <Select
                value={source}
                onChange={(val) => setSource(val as LeadSource)}
                className="w-full"
                options={(Object.keys(LEAD_SOURCE_LABELS) as LeadSource[]).map(
                  (val) => ({
                    value: val,
                    label: getSourceLabel(val),
                  }),
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.courseLabel}
              </label>
              <Select
                value={courseId}
                onChange={setCourseId}
                placeholder={c.courseNotSelected}
                className="w-full"
                options={[
                  { value: "", label: c.courseNotSelected },
                  ...courses.map((course) => ({
                    value: course.id,
                    label: course.title,
                  })),
                ]}
              />
            </div>
          </div>
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.branchLabel}
              </label>
              <Select
                value={branchId}
                onChange={setBranchId}
                placeholder={c.selectBranch}
                className="w-full"
                options={[
                  { value: "", label: c.selectBranch },
                  ...branches.map((b) => ({
                    value: b.id,
                    label: b.name,
                  })),
                ]}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.noteLabel}
            </label>
            <textarea
              rows={2}
              placeholder={c.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-white/70 p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900/10 dark:border-white/[0.1] dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/25 dark:focus:ring-white/10"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setCreateOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              className="rounded-full"
            >
              {c.addBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Convert Lead Modal */}
      <Modal
        open={convertingLead !== null}
        onClose={() => setConvertingLead(null)}
        title={c.convertModalTitle}
        description={
          convertingLead
            ? `${convertingLead.full_name} (${convertingLead.phone_number})`
            : ""
        }
      >
        <form onSubmit={handleConvert} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
              {c.attachGroupLabel}
            </label>
            <Select
              value={convertGroupId}
              onChange={setConvertGroupId}
              placeholder={c.leaveWithoutGroup}
              className="w-full"
              options={[
                { value: "", label: c.leaveWithoutGroup },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.title,
                })),
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="convert-discount"
              type="number"
              min="0"
              label={c.discountLabel}
              value={convertDiscount}
              onChange={(e) => setConvertDiscount(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                {c.startDateLabel}
              </label>
              <DatePicker
                value={convertStartDate}
                onChange={setConvertStartDate}
                align="right"
                className="w-full"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
              onClick={() => setConvertingLead(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              isLoading={converting}
              className="rounded-full"
            >
              {c.convertSubmitBtn}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Message Modal */}
      {aiLead && (
        <AiMessageModal
          open={aiLead !== null}
          onClose={() => setAiLead(null)}
          messageType="lead"
          recipientName={aiLead.full_name}
          contextText={c.aiContext(
            aiLead,
            c.statuses[aiLead.status],
            getSourceLabel(aiLead.source),
          )}
        />
      )}

      {/* Public Lead Form & QR Modal */}
      <PublicApplyLinkModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />
    </div>
  );
}
