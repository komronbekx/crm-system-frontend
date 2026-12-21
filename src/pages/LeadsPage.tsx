import { Phone, Plus, Search, Sparkles, Trash2, UserCheck } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { leadsApi } from "@/api/leads.api";
import { AiMessageModal } from "@/components/ai/AiMessageModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import type { Course, Group } from "@/types/academics";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  type Lead,
  type LeadSource,
  type LeadStatus,
} from "@/types/leads";

interface ColumnConfig {
  status: LeadStatus;
  dot: string;
  avatar: string;
  topBar: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: "new",
    dot: "bg-blue-500",
    avatar: "bg-blue-50 text-blue-600",
    topBar: "from-blue-500 to-indigo-500",
  },
  {
    status: "contacted",
    dot: "bg-amber-500",
    avatar: "bg-amber-50 text-amber-600",
    topBar: "from-amber-400 to-orange-500",
  },
  {
    status: "trial",
    dot: "bg-violet-500",
    avatar: "bg-violet-50 text-violet-600",
    topBar: "from-violet-500 to-purple-500",
  },
  {
    status: "enrolled",
    dot: "bg-emerald-500",
    avatar: "bg-emerald-50 text-emerald-600",
    topBar: "from-emerald-500 to-teal-500",
  },
  {
    status: "lost",
    dot: "bg-rose-400",
    avatar: "bg-rose-50 text-rose-600",
    topBar: "from-rose-400 to-red-500",
  },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function LeadsPage() {
  const { user } = useAuth();
  const { branches, activeBranchId, activeBranch } = useBranch();
  const canEdit = user?.role === "director" || user?.role === "admin";
  const isDirector = user?.role === "director";

  const [leads, setLeads] = useState<Lead[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // AI message modal
  const [aiLead, setAiLead] = useState<Lead | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998");
  const [source, setSource] = useState<LeadSource>("instagram");
  const [courseId, setCourseId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Convert modal
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [convertGroupId, setConvertGroupId] = useState("");
  const [convertDiscount, setConvertDiscount] = useState("0");
  const [convertStartDate, setConvertStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [converting, setConverting] = useState(false);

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
      toast.error("Lidlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }, [activeBranchId, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const openCreateModal = () => {
    setFullName("");
    setPhone("+998");
    setSource("instagram");
    setCourseId("");
    setBranchId(activeBranchId || branches[0]?.id || "");
    setNote("");
    setCreateOpen(true);
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\+998\d{9}$/.test(phone)) {
      toast.error("Telefon raqami +998XXXXXXXXX formatida bo'lishi kerak.");
      return;
    }
    setSubmitting(true);
    try {
      await leadsApi.createLead({
        full_name: fullName.trim(),
        phone_number: phone,
        status: "new",
        source,
        course_id: courseId || null,
        note: note.trim(),
        ...(isDirector && branchId ? { branch_id: branchId } : {}),
      });
      toast.success("Yangi lid qo'shildi!");
      setCreateOpen(false);
      await loadAll();
    } catch {
      toast.error("Lid yaratishda xatolik yuz berdi.");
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
      toast.success("Bosqich yangilandi!");
    } catch {
      toast.error("Holatni o'zgartirishda xatolik.");
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!window.confirm("Ushbu lidni o'chirmoqchimisiz?")) return;
    try {
      await leadsApi.deleteLead(leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      toast.success("Lid o'chirildi.");
    } catch {
      toast.error("O'chirishda xatolik.");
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
      toast.success(`${convertingLead.full_name} o'quvchiga aylantirildi!`);
      setConvertingLead(null);
      await loadAll();
    } catch {
      toast.error("O'quvchiga aylantirishda xatolik.");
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Lidlar (Qabul)
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            yangi murojaatlar va voronka boshqaruvi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Ism yoki telefon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-60 rounded-xl border border-slate-200/90 bg-white pl-10 pr-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/12"
            />
          </div>
          {canEdit && (
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Lid qo'shish
            </Button>
          )}
        </div>
      </div>

      {/* Pipeline Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Jami lidlar
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {totalCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Yangi
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {newCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            Sinov darsida
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
            {trialCount} ta
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            Konversiya
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600">
            {conversionRate}%
          </p>
        </div>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="h-72 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = leads.filter((l) => l.status === col.status);
            return (
              <div
                key={col.status}
                className="flex min-h-[320px] flex-col overflow-hidden rounded-2xl border border-slate-200/75 bg-slate-100/70"
              >
                {/* Thin Top Accent Bar */}
                <div className={`h-[3px] bg-gradient-to-r ${col.topBar}`} />

                {/* Column Header */}
                <div className="flex items-center justify-between px-3.5 pb-2.5 pt-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="text-[13px] font-bold text-slate-800">
                      {LEAD_STATUS_LABELS[col.status]}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 shadow-xs ring-1 ring-slate-200/70">
                    {items.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 space-y-2.5 px-2.5 pb-3">
                  {items.length === 0 ? (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-200/90 text-xs font-medium text-slate-400">
                      Hozircha bo'sh
                    </div>
                  ) : (
                    items.map((lead) => (
                      <div
                        key={lead.id}
                        className="group rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${col.avatar}`}
                            >
                              {getInitials(lead.full_name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-bold leading-snug text-slate-900">
                                {lead.full_name}
                              </p>
                              <a
                                href={`tel:${lead.phone_number}`}
                                className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 transition-colors hover:text-blue-600"
                              >
                                <Phone className="h-3 w-3 shrink-0" />
                                {lead.phone_number}
                              </a>
                            </div>
                          </div>

                          {canEdit && !lead.converted_student_id && (
                            <button
                              type="button"
                              onClick={() => handleDelete(lead.id)}
                              aria-label="O'chirish"
                              className="rounded-lg p-1 text-slate-400 opacity-70 transition-all hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <Badge variant="default">
                            {LEAD_SOURCE_LABELS[lead.source]}
                          </Badge>
                          {lead.course_title && (
                            <Badge variant="info">{lead.course_title}</Badge>
                          )}
                          {!activeBranchId && lead.branch_name && (
                            <Badge variant="default">{lead.branch_name}</Badge>
                          )}
                        </div>

                        {lead.note && (
                          <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-slate-600">
                            {lead.note}
                          </p>
                        )}

                        {canEdit && (
                          <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                            {lead.converted_student_id ? (
                              <Link
                                to={`/students/${lead.converted_student_id}`}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                O'quvchi profilini ochish
                              </Link>
                            ) : (
                              <>
                                <select
                                  value={lead.status}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      lead.id,
                                      e.target.value as LeadStatus,
                                    )
                                  }
                                  className="h-8 w-full rounded-lg border border-slate-200/90 bg-slate-50 px-2 text-xs font-semibold text-slate-700 outline-none transition-colors focus:border-blue-500"
                                >
                                  {COLUMNS.map((c) => (
                                    <option key={c.status} value={c.status}>
                                      {LEAD_STATUS_LABELS[c.status]}
                                    </option>
                                  ))}
                                </select>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="w-full"
                                  onClick={() => setAiLead(lead)}
                                >
                                  <Sparkles className="text-theme h-3.5 w-3.5" />
                                  AI xabar yozish
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="w-full"
                                  onClick={() => {
                                    setConvertingLead(lead);
                                    setConvertGroupId("");
                                    setConvertDiscount("0");
                                    setConvertStartDate(
                                      new Date().toISOString().slice(0, 10),
                                    );
                                  }}
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  O'quvchiga aylantirish
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Yangi lid qo'shish"
        description="Potensial o'quvchi ma'lumotlarini kiriting"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <Input
            id="lead-name"
            label="F.I.O"
            placeholder="Masalan: Jasur Karimov"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            id="lead-phone"
            label="Telefon raqami"
            placeholder="+998901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                Manba
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
              >
                {Object.entries(LEAD_SOURCE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                Kurs (ixtiyoriy)
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Tanlanmagan</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {isDirector && branches.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-slate-700">
                Filial
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
                required
              >
                <option value="">Filialni tanlang</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Izoh (ixtiyoriy)
            </label>
            <textarea
              rows={2}
              placeholder="Masalan: Kechki guruhga qiziqyapti"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={submitting}>
              Qo'shish
            </Button>
          </div>
        </form>
      </Modal>

      {/* Convert Lead Modal */}
      <Modal
        open={convertingLead !== null}
        onClose={() => setConvertingLead(null)}
        title="O'quvchiga aylantirish"
        description={
          convertingLead
            ? `${convertingLead.full_name} (${convertingLead.phone_number})`
            : ""
        }
      >
        <form onSubmit={handleConvert} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-slate-700">
              Guruhga biriktirish (ixtiyoriy)
            </label>
            <select
              value={convertGroupId}
              onChange={(e) => setConvertGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Hozircha guruhsiz qoldirish</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.course_title})
                </option>
              ))}
            </select>
          </div>
          {convertGroupId && (
            <>
              <Input
                id="convert-discount"
                label="Chegirma (so'm)"
                type="number"
                min="0"
                step="1000"
                value={convertDiscount}
                onChange={(e) => setConvertDiscount(e.target.value)}
              />
              <Input
                id="convert-date"
                label="Boshlanish sanasi"
                type="date"
                value={convertStartDate}
                onChange={(e) => setConvertStartDate(e.target.value)}
                required
              />
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConvertingLead(null)}
            >
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={converting}>
              Aylantirish
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Lead Message Modal */}
      <AiMessageModal
        open={Boolean(aiLead)}
        onClose={() => setAiLead(null)}
        messageType="lead"
        recipientName={aiLead?.full_name ?? ""}
        contextText={
          aiLead
            ? `Holat: ${LEAD_STATUS_LABELS[aiLead.status]}. Manba: ${LEAD_SOURCE_LABELS[aiLead.source]}.${aiLead.course_title ? ` Qiziqqan kurs: ${aiLead.course_title}.` : ""}${aiLead.note ? ` Izoh: ${aiLead.note}` : ""}`
            : ""
        }
      />
    </div>
  );
}
