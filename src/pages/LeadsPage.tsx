import { Phone, Plus, Search, Trash2, UserCheck } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { academicsApi } from "@/api/academics.api";
import { leadsApi } from "@/api/leads.api";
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

const COLUMNS: { status: LeadStatus; accent: string }[] = [
  { status: "new", accent: "border-t-blue-500" },
  { status: "contacted", accent: "border-t-amber-500" },
  { status: "trial", accent: "border-t-indigo-500" },
  { status: "enrolled", accent: "border-t-emerald-500" },
  { status: "lost", accent: "border-t-rose-400" },
];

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
      loadAll();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Lidlar (Qabul)
          </h2>
          <p className="text-sm text-slate-500">
            {activeBranch ? `${activeBranch.name} — ` : "Barcha filiallar — "}
            yangi murojaatlar va voronka boshqaruvi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
          {canEdit && (
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Lid qo'shish
            </Button>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {COLUMNS.map((col) => (
            <div
              key={col.status}
              className="h-64 animate-pulse rounded-2xl bg-slate-200/70"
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
                className={`flex min-h-[260px] flex-col rounded-2xl border border-slate-200 border-t-4 bg-slate-100/70 p-3 ${col.accent}`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {LEAD_STATUS_LABELS[col.status]}
                  </h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-xs">
                    {items.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {items.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">
                      Bo'sh
                    </p>
                  ) : (
                    items.map((lead) => (
                      <div
                        key={lead.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-slate-900">
                            {lead.full_name}
                          </p>
                          {canEdit && !lead.converted_student_id && (
                            <button
                              type="button"
                              onClick={() => handleDelete(lead.id)}
                              className="rounded p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                          <Phone className="h-3 w-3" />
                          {lead.phone_number}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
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
                          <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                            {lead.note}
                          </p>
                        )}

                        {canEdit && (
                          <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                            {lead.converted_student_id ? (
                              <Link
                                to={`/students/${lead.converted_student_id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                O'quvchi profili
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
                                  className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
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
              <label className="block text-sm font-medium text-slate-700">
                Manba
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
              >
                {Object.entries(LEAD_SOURCE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Kurs (ixtiyoriy)
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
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
              <label className="block text-sm font-medium text-slate-700">
                Filial
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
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
            <label className="block text-sm font-medium text-slate-700">
              Izoh (ixtiyoriy)
            </label>
            <textarea
              rows={2}
              placeholder="Masalan: Kechki guruhga qiziqyapti"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-blue-600"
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
            <label className="block text-sm font-medium text-slate-700">
              Guruhga biriktirish (ixtiyoriy)
            </label>
            <select
              value={convertGroupId}
              onChange={(e) => setConvertGroupId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-600"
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
    </div>
  );
}
