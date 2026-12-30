import { Phone, Sparkles, Trash2, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import type { Lead, LeadSource, LeadStatus } from "@/types/leads";
import {
  COLUMN_PAGE_SIZE,
  COLUMNS,
  getInitials,
  type LeadsCopy,
  type ViewMode,
} from "./leadsData";

interface LeadsBoardAndTableProps {
  viewMode: ViewMode;
  copy: LeadsCopy;
  leads: Lead[];
  activeBranchId: string | null;
  canEdit: boolean;
  statusFilter: LeadStatus | "all";
  onStatusFilterChange: (status: LeadStatus | "all") => void;
  columnLimits: Record<LeadStatus, number>;
  onShowMore: (status: LeadStatus) => void;
  getSourceLabel: (src: LeadSource) => string;
  onStatusChange: (leadId: string, status: LeadStatus) => void;
  onDelete: (leadId: string) => void;
  onSelectAiLead: (lead: Lead) => void;
  onOpenConvertModal: (lead: Lead) => void;
}

export function LeadsBoardAndTable({
  viewMode,
  copy: c,
  leads,
  activeBranchId,
  canEdit,
  statusFilter,
  onStatusFilterChange,
  columnLimits,
  onShowMore,
  getSourceLabel,
  onStatusChange,
  onDelete,
  onSelectAiLead,
  onOpenConvertModal,
}: LeadsBoardAndTableProps) {
  const totalCount = leads.length;
  const filteredTableLeads =
    statusFilter === "all"
      ? leads
      : leads.filter((l) => l.status === statusFilter);

  if (viewMode === "kanban") {
    return (
      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map((col) => {
          const items = leads.filter((l) => l.status === col.status);
          const limit = columnLimits[col.status] ?? COLUMN_PAGE_SIZE;
          const visibleItems = items.slice(0, limit);
          const remaining = items.length - visibleItems.length;

          return (
            <div
              key={col.status}
              className="flex max-h-[calc(100vh-290px)] min-h-[380px] flex-col overflow-hidden rounded-[24px] border border-white/75 bg-white/45 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-900/45"
            >
              {/* Sticky Column Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-900/[0.06] px-3.5 py-3 dark:border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ring-2 ring-white/80 dark:ring-slate-900/80 ${col.dot}`}
                  />
                  <h3 className="text-[12.5px] font-bold tracking-tight text-slate-800 dark:text-slate-100">
                    {c.statuses[col.status]}
                  </h3>
                </div>
                <span className="font-num rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 shadow-xs ring-1 ring-slate-900/[0.06] dark:bg-white/[0.1] dark:text-slate-200 dark:ring-white/[0.1]">
                  {items.length}
                </span>
              </div>

              {/* Scrollable Cards */}
              <div className="flex-1 space-y-2.5 overflow-y-auto px-2.5 py-2.5">
                {items.length === 0 ? (
                  <div className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/30 text-xs font-medium text-slate-400 dark:border-white/[0.1] dark:bg-white/[0.02] dark:text-slate-500">
                    {c.emptyColumn}
                  </div>
                ) : (
                  <>
                    {visibleItems.map((lead) => (
                      <div
                        key={lead.id}
                        className="group rounded-[18px] border border-white/85 bg-white/85 p-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-150 hover:bg-white hover:shadow-[0_6px_18px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-slate-900/75 dark:hover:border-white/[0.15] dark:hover:bg-slate-900/95"
                      >
                        {/* Row 1: Avatar, Name/Phone, Delete */}
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${col.avatar}`}
                            >
                              {getInitials(lead.full_name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-bold leading-tight text-slate-900 dark:text-white">
                                {lead.full_name}
                              </p>
                              <a
                                href={`tel:${lead.phone_number}`}
                                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                              >
                                <Phone className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">
                                  {lead.phone_number}
                                </span>
                              </a>
                            </div>
                          </div>

                          {canEdit && !lead.converted_student_id && (
                            <button
                              type="button"
                              onClick={() => onDelete(lead.id)}
                              aria-label={c.deleteAria}
                              title={c.deleteAria}
                              className="shrink-0 cursor-pointer rounded-full p-1 text-slate-400 opacity-75 transition-all hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Row 2: Tags */}
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          <Badge variant="default">
                            {getSourceLabel(lead.source)}
                          </Badge>
                          {lead.course_title && (
                            <Badge variant="info">{lead.course_title}</Badge>
                          )}
                          {!activeBranchId && lead.branch_name && (
                            <Badge variant="default">{lead.branch_name}</Badge>
                          )}
                        </div>

                        {lead.note && (
                          <p
                            title={lead.note}
                            className="mt-2 line-clamp-1 rounded-xl bg-slate-900/[0.04] px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-white/[0.05] dark:text-slate-300"
                          >
                            {lead.note}
                          </p>
                        )}

                        {/* Row 3: Action Bar */}
                        {canEdit && (
                          <div className="mt-2.5 flex items-center gap-1.5 border-t border-slate-900/[0.06] pt-2.5 dark:border-white/[0.07]">
                            {lead.converted_student_id ? (
                              <Link
                                to={`/students/${lead.converted_student_id}`}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-500/12 py-1.5 text-[11.5px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300 dark:hover:bg-emerald-500/30"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                {c.openStudentProfile}
                              </Link>
                            ) : (
                              <>
                                <Select
                                  value={lead.status}
                                  onChange={(val) =>
                                    onStatusChange(lead.id, val as LeadStatus)
                                  }
                                  className="min-w-0 flex-1"
                                  options={COLUMNS.map((colItem) => ({
                                    value: colItem.status,
                                    label: c.statuses[colItem.status],
                                  }))}
                                />

                                <button
                                  type="button"
                                  onClick={() => onSelectAiLead(lead)}
                                  title={c.aiMessageBtn}
                                  aria-label={c.aiMessageBtn}
                                  className="text-theme flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 shadow-xs transition-all hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                                >
                                  <Sparkles className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenConvertModal(lead)}
                                  title={c.convertBtn}
                                  aria-label={c.convertBtn}
                                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50/80 text-emerald-600 shadow-xs transition-all hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => onShowMore(col.status)}
                        className="w-full cursor-pointer rounded-full border border-dashed border-slate-300/90 bg-white/60 py-2 text-[11.5px] font-semibold text-slate-600 transition-colors hover:bg-white hover:text-slate-900 dark:border-white/[0.14] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                      >
                        {c.showMore(remaining)}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Status Filter Pill Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.05]">
          <button
            type="button"
            onClick={() => onStatusFilterChange("all")}
            className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              statusFilter === "all"
                ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            {c.allStatuses} ({totalCount})
          </button>
          {COLUMNS.map((col) => {
            const count = leads.filter((l) => l.status === col.status).length;
            const active = statusFilter === col.status;
            return (
              <button
                key={col.status}
                type="button"
                onClick={() => onStatusFilterChange(col.status)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {!active && (
                  <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                )}
                {c.statuses[col.status]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-card overflow-hidden rounded-[26px]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-separate border-spacing-y-1 px-2 py-2 text-left text-sm">
            <thead>
              <tr className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                <th className="px-4 py-2.5">{c.colStudent}</th>
                <th className="px-3 py-2.5">{c.colSource}</th>
                <th className="px-3 py-2.5">{c.colCourse}</th>
                <th className="px-3 py-2.5">Ball</th>
                {!activeBranchId && (
                  <th className="px-3 py-2.5">{c.colBranch}</th>
                )}
                <th className="px-3 py-2.5">{c.colStatus}</th>
                {canEdit && (
                  <th className="px-4 py-2.5 text-right">{c.colActions}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredTableLeads.length === 0 ? (
                <tr>
                  <td
                    colSpan={canEdit ? 7 : 6}
                    className="px-4 py-12 text-center text-sm text-slate-400 dark:text-slate-500"
                  >
                    {c.emptyTable}
                  </td>
                </tr>
              ) : (
                filteredTableLeads.map((lead) => {
                  const colIndex = Math.max(
                    0,
                    COLUMNS.findIndex((item) => item.status === lead.status),
                  );
                  const colCfg = COLUMNS[colIndex] ?? COLUMNS[0];
                  const rawScore = lead.converted_student_id
                    ? 100
                    : Math.min(
                        96,
                        36 +
                          colIndex * 18 +
                          (lead.course_title ? 10 : 0) +
                          (lead.note ? 6 : 0),
                      );
                  const ringColor =
                    rawScore >= 80
                      ? "#10b981"
                      : rawScore >= 60
                        ? "var(--obsidian)"
                        : "#94a3b8";

                  return (
                    <tr
                      key={lead.id}
                      className="rounded-2xl transition-all duration-150 hover:bg-white/60 dark:hover:bg-white/[0.05]"
                    >
                      <td className="rounded-l-2xl px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${colCfg.avatar}`}
                          >
                            {getInitials(lead.full_name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                              {lead.full_name}
                            </p>
                            <p className="max-w-[220px] truncate text-[11.5px] tabular-nums text-slate-500 dark:text-slate-400">
                              {lead.phone_number}
                              {lead.note ? ` · ${lead.note}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant="default">
                          {getSourceLabel(lead.source)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        {lead.course_title ? (
                          <Badge variant="info">{lead.course_title}</Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-900/[0.08] xl:block dark:bg-white/[0.1]">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${rawScore}%`,
                                backgroundColor: ringColor,
                              }}
                            />
                          </div>
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full p-[2.5px]"
                            style={{
                              background: `conic-gradient(${ringColor} ${rawScore * 3.6}deg, rgba(148,163,184,0.22) 0deg)`,
                            }}
                          >
                            <div className="font-num flex h-full w-full items-center justify-center rounded-full bg-white text-[10.5px] font-extrabold text-slate-900 dark:bg-[#0e121c] dark:text-white">
                              {rawScore}
                            </div>
                          </div>
                        </div>
                      </td>
                      {!activeBranchId && (
                        <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                          {lead.branch_name ?? "—"}
                        </td>
                      )}
                      <td className="px-3 py-2.5">
                        {canEdit && !lead.converted_student_id ? (
                          <Select
                            value={lead.status}
                            onChange={(val) =>
                              onStatusChange(lead.id, val as LeadStatus)
                            }
                            className="w-36"
                            options={COLUMNS.map((colItem) => ({
                              value: colItem.status,
                              label: c.statuses[colItem.status],
                            }))}
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${colCfg.dot}`}
                            />
                            {c.statuses[lead.status]}
                          </span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="rounded-r-2xl px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {lead.converted_student_id ? (
                              <Link
                                to={`/students/${lead.converted_student_id}`}
                                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                {c.profileShort}
                              </Link>
                            ) : (
                              <>
                                <a
                                  href={`tel:${lead.phone_number}`}
                                  className="btn-obsidian inline-flex h-8 items-center gap-1.5 px-3 text-[11.5px] font-semibold"
                                >
                                  <Phone className="h-3 w-3" />
                                  Call
                                </a>
                                <button
                                  type="button"
                                  onClick={() => onSelectAiLead(lead)}
                                  title={c.aiMessageBtn}
                                  aria-label={c.aiMessageBtn}
                                  className="text-theme flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 shadow-xs hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                                >
                                  <Sparkles className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenConvertModal(lead)}
                                  title={c.convertBtn}
                                  aria-label={c.convertBtn}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50/80 text-emerald-600 shadow-xs hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(lead.id)}
                                  title={c.deleteAria}
                                  aria-label={c.deleteAria}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-400 shadow-xs hover:bg-rose-50 hover:text-rose-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
