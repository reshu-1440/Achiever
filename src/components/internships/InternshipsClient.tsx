"use client";

import React, { useMemo, useState } from "react";
import {
  BellRing,
  Briefcase,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { OutreachTemplates } from "@/components/internships/OutreachTemplates";

export interface InternshipDTO {
  id: number;
  company: string;
  role: string;
  link: string | null;
  stage: string;
  appliedDate: string | null;
  referral: string | null;
  followUpDate: string | null;
  notes: string | null;
}

export interface ChecklistItemDTO {
  id: number;
  title: string;
  category: string;
  url: string | null;
  isDone: boolean;
  notes: string | null;
  sortOrder: number;
}

const STAGES = [
  { key: "WISHLIST", label: "Wishlist" },
  { key: "APPLIED", label: "Applied" },
  { key: "OA_TEST", label: "OA / Test" },
  { key: "INTERVIEW", label: "Interview" },
  { key: "OFFER", label: "Offer" },
  { key: "REJECTED", label: "Rejected" },
] as const;

function getWeekStartDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const day = dt.getUTCDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMon);
  return dt.toISOString().slice(0, 10);
}

export function InternshipsClient({
  initialApplications,
  initialChecklist,
  today,
  monthNumber,
  weeklyTarget,
}: {
  initialApplications: InternshipDTO[];
  initialChecklist: ChecklistItemDTO[];
  today: string;
  monthNumber: number;
  weeklyTarget: number;
}) {
  const [apps, setApps] = useState<InternshipDTO[]>(initialApplications);
  const [checklist, setChecklist] = useState<ChecklistItemDTO[]>(initialChecklist);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<InternshipDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Application form state
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [link, setLink] = useState("");
  const [stage, setStage] = useState("WISHLIST");
  const [appliedDate, setAppliedDate] = useState("");
  const [referral, setReferral] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // New checklist item
  const [newCheckTitle, setNewCheckTitle] = useState("");
  const [newCheckCategory, setNewCheckCategory] = useState("Profile");

  const weekStart = useMemo(() => getWeekStartDate(today), [today]);

  const weeklyAppliedCount = useMemo(
    () =>
      apps.filter(
        (a) =>
          a.stage !== "WISHLIST" &&
          a.appliedDate !== null &&
          a.appliedDate >= weekStart
      ).length,
    [apps, weekStart]
  );

  const dueFollowUps = useMemo(
    () =>
      apps.filter(
        (a) =>
          a.followUpDate !== null &&
          a.followUpDate <= today &&
          a.stage !== "OFFER" &&
          a.stage !== "REJECTED"
      ),
    [apps, today]
  );

  function openNewModal(defaultStage = "WISHLIST") {
    setEditingApp(null);
    setCompany("");
    setRole("");
    setLink("");
    setStage(defaultStage);
    setAppliedDate(defaultStage !== "WISHLIST" ? today : "");
    setReferral("");
    setFollowUpDate("");
    setNotes("");
    setModalOpen(true);
  }

  function openEditModal(app: InternshipDTO) {
    setEditingApp(app);
    setCompany(app.company);
    setRole(app.role);
    setLink(app.link ?? "");
    setStage(app.stage);
    setAppliedDate(app.appliedDate ?? "");
    setReferral(app.referral ?? "");
    setFollowUpDate(app.followUpDate ?? "");
    setNotes(app.notes ?? "");
    setModalOpen(true);
  }

  async function handleSaveApp(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      const payload = {
        ...(editingApp ? { id: editingApp.id } : {}),
        company,
        role,
        link: link.trim() || null,
        stage,
        appliedDate: appliedDate || null,
        referral: referral.trim() || null,
        followUpDate: followUpDate || null,
        notes: notes.trim() || null,
      };

      const res = await fetch("/api/internships", {
        method: editingApp ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setErrorMsg(err.error ?? "Failed to save application");
        return;
      }

      const { application } = (await res.json()) as { application: InternshipDTO };
      if (editingApp) {
        setApps((prev) => prev.map((a) => (a.id === application.id ? application : a)));
      } else {
        setApps((prev) => [application, ...prev]);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleMoveStage(id: number, nextStage: string) {
    setErrorMsg(null);
    const res = await fetch("/api/internships", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage: nextStage }),
    });
    if (!res.ok) return;
    const { application } = (await res.json()) as { application: InternshipDTO };
    setApps((prev) => prev.map((a) => (a.id === id ? application : a)));
  }

  async function handleDeleteApp(id: number) {
    const res = await fetch(`/api/internships?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setApps((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleToggleCheck(
    id: number,
    patch: { isDone?: boolean; url?: string | null; notes?: string | null }
  ) {
    const res = await fetch("/api/checklist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!res.ok) return;
    const { item } = (await res.json()) as { item: ChecklistItemDTO };
    setChecklist((prev) => prev.map((c) => (c.id === id ? item : c)));
  }

  async function handleAddCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!newCheckTitle.trim()) return;
    const res = await fetch("/api/checklist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newCheckTitle.trim(),
        category: newCheckCategory,
      }),
    });
    if (!res.ok) return;
    const { item } = (await res.json()) as { item: ChecklistItemDTO };
    setChecklist((prev) => [...prev, item]);
    setNewCheckTitle("");
  }

  const checklistDone = checklist.filter((c) => c.isDone).length;
  const totalAppliedAllTime = apps.filter((a) => a.stage !== "WISHLIST").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
            Internships & Resume Readiness
          </h1>
          <p className="text-[14px] text-text-2 mt-1">
            Manage applications from Wishlist to Offer, track follow-ups, and polish your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewModal("WISHLIST")}
          className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-[14px] font-medium hover:opacity-90"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Add Role
        </button>
      </div>

      {/* Weekly Target + Follow-Up Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[8px] border border-border bg-surface p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <span className="text-sm font-semibold text-text">
                Weekly Applications Target
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-surface-2 border border-border text-text-2">
                {monthNumber >= 3
                  ? `Month ${monthNumber} · Applying Active`
                  : `Month ${monthNumber} · Starts Month 3 (Wishlist/Early OK)`}
              </span>
            </div>
            <span className="font-mono text-sm font-semibold text-text">
              {weeklyAppliedCount} / {weeklyTarget} this week
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.round((weeklyAppliedCount / Math.max(1, weeklyTarget)) * 100))}%`,
              }}
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-text-3 font-mono">
            <span>Total applied: {totalAppliedAllTime}</span>
            <span>Wishlist: {apps.filter((a) => a.stage === "WISHLIST").length}</span>
            <span>Interviews: {apps.filter((a) => a.stage === "INTERVIEW").length}</span>
            <span>Offers: {apps.filter((a) => a.stage === "OFFER").length}</span>
          </div>
        </div>

        <div
          className={`rounded-[8px] border p-4 sm:p-5 space-y-2 ${
            dueFollowUps.length > 0
              ? "border-streak/50 bg-[var(--medium-soft)]"
              : "border-border bg-surface"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-text">
            <BellRing
              className={`h-4 w-4 ${dueFollowUps.length > 0 ? "text-streak" : "text-text-3"}`}
              strokeWidth={1.75}
            />
            Follow-ups Due ({dueFollowUps.length})
          </div>
          {dueFollowUps.length === 0 ? (
            <p className="text-xs text-text-2">
              No overdue follow-ups today. Set follow-up dates on applied roles to stay proactive.
            </p>
          ) : (
            <ul className="space-y-1 text-xs text-text">
              {dueFollowUps.slice(0, 3).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">
                    {d.company} ({d.role})
                  </span>
                  <span className="font-mono text-[11px] text-streak shrink-0">
                    {d.followUpDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-2.5 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      {/* Kanban Board */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-text">Application Pipeline</h2>
          <span className="text-xs text-text-3">Scroll horizontally on smaller screens</span>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-3">
          {STAGES.map((col) => {
            const colApps = apps.filter((a) => a.stage === col.key);
            return (
              <div
                key={col.key}
                className="w-[270px] shrink-0 rounded-[8px] border border-border bg-surface-2/60 flex flex-col"
              >
                <div className="px-3.5 py-2.5 border-b border-border flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-2">
                    {col.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded-[4px] bg-surface border border-border text-text-2">
                      {colApps.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => openNewModal(col.key)}
                      className="p-1 rounded hover:bg-surface text-text-3 hover:text-text"
                      title={`Add to ${col.label}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-2.5 space-y-2.5 flex-1 min-h-[160px]">
                  {colApps.length === 0 ? (
                    <div className="text-xs text-text-3 text-center py-8 border border-dashed border-border rounded-[6px]">
                      Empty
                    </div>
                  ) : (
                    colApps.map((app) => {
                      const followUpDue =
                        app.followUpDate !== null &&
                        app.followUpDate <= today &&
                        app.stage !== "OFFER" &&
                        app.stage !== "REJECTED";

                      return (
                        <div
                          key={app.id}
                          className="rounded-[6px] border border-border bg-surface p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-text truncate">
                                {app.company}
                              </div>
                              <div className="text-xs text-text-2 truncate">{app.role}</div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditModal(app)}
                                className="p-1 text-text-3 hover:text-text"
                                title="Edit"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteApp(app.id)}
                                className="p-1 text-text-3 hover:text-hard"
                                title="Delete"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            {followUpDue && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[var(--medium-soft)] text-streak font-medium">
                                <BellRing className="h-2.5 w-2.5" />
                                Follow-up due
                              </span>
                            )}
                            {app.referral && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-accent-soft text-accent">
                                <UserCheck className="h-2.5 w-2.5" />
                                {app.referral}
                              </span>
                            )}
                            {app.appliedDate && (
                              <span className="font-mono text-text-3">{app.appliedDate}</span>
                            )}
                            {app.link && (
                              <a
                                href={app.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-accent hover:underline ml-auto"
                              >
                                Link <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                          </div>

                          {app.notes && (
                            <p className="text-[11px] text-text-2 line-clamp-2">{app.notes}</p>
                          )}

                          <select
                            value={app.stage}
                            onChange={(e) => handleMoveStage(app.id, e.target.value)}
                            aria-label={`Move ${app.company} stage`}
                            className="w-full rounded-[4px] border border-border bg-surface-2 px-2 py-1 text-[11px] text-text"
                          >
                            {STAGES.map((s) => (
                              <option key={s.key} value={s.key}>
                                Move to: {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Outreach & Referral Templates */}
      <OutreachTemplates applications={apps} />

      {/* Resume & Profile Checklist */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-text">
              Resume & Profile Checklist
            </h2>
            <p className="text-xs text-text-2">
              Keep your GitHub, LinkedIn, Resume v1/v2, and Portfolio ready before Month 3.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-[4px] bg-surface-2 border border-border text-text-2">
            {checklistDone}/{checklist.length} done
          </span>
        </div>

        <div className="divide-y divide-border">
          {checklist.map((item) => (
            <ChecklistRow key={item.id} item={item} onUpdate={handleToggleCheck} />
          ))}
        </div>

        <form onSubmit={handleAddCheck} className="flex flex-wrap gap-2 pt-2">
          <input
            type="text"
            value={newCheckTitle}
            onChange={(e) => setNewCheckTitle(e.target.value)}
            placeholder="Add checklist item (e.g. LeetCode Profile link)..."
            className="flex-1 min-w-[200px] rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text"
          />
          <select
            value={newCheckCategory}
            onChange={(e) => setNewCheckCategory(e.target.value)}
            className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs text-text"
          >
            <option value="Profile">Profile</option>
            <option value="Resume">Resume</option>
            <option value="Portfolio">Portfolio</option>
          </select>
          <button
            type="submit"
            className="rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3.5 py-2 text-xs font-medium text-text"
          >
            Add Item
          </button>
        </form>
      </section>

      {/* Add / Edit Internship Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-[8px] border border-border bg-surface p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-medium text-text">
                {editingApp ? "Edit Internship" : "Add Internship Role"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-[6px] text-text-3 hover:bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveApp} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Razorpay / Sarvam AI"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Role *</label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. ML / SWE Intern"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Stage</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Job Link</label>
                  <input
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Applied Date</label>
                  <input
                    type="date"
                    value={appliedDate}
                    onChange={(e) => setAppliedDate(e.target.value)}
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-xs font-mono text-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-xs font-mono text-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Referral</label>
                  <input
                    type="text"
                    value={referral}
                    onChange={(e) => setReferral(e.target.value)}
                    placeholder="Name or Cold"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Resume version sent, recruiter contact, interview topics..."
                  className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] text-sm font-medium text-text-2 hover:bg-surface-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-sm font-medium"
                >
                  {saving ? "Saving..." : "Save Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ChecklistRow({
  item,
  onUpdate,
}: {
  item: ChecklistItemDTO;
  onUpdate: (
    id: number,
    patch: { isDone?: boolean; url?: string | null; notes?: string | null }
  ) => Promise<void>;
}) {
  const [url, setUrl] = useState(item.url ?? "");

  return (
    <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onUpdate(item.id, { isDone: !item.isDone })}
          className={`h-[18px] w-[18px] shrink-0 rounded-[4px] border-[1.5px] flex items-center justify-center ${
            item.isDone
              ? "bg-accent border-accent text-white dark:text-[#141413]"
              : "border-border-strong hover:border-accent"
          }`}
        >
          {item.isDone && <Check className="h-3 w-3" strokeWidth={2.5} />}
        </button>
        <div>
          <span
            className={`text-sm font-medium ${
              item.isDone ? "line-through text-text-3" : "text-text"
            }`}
          >
            {item.title}
          </span>
          <span className="ml-2 text-[11px] px-2 py-0.5 rounded-[4px] bg-surface-2 border border-border text-text-3">
            {item.category}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:w-72">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => {
            if (url !== (item.url ?? "")) {
              void onUpdate(item.id, { url: url.trim() || null });
            }
          }}
          placeholder="Paste link (GitHub / Resume PDF)..."
          className="flex-1 rounded-[6px] border border-border bg-surface-2 px-2.5 py-1 text-xs text-text"
        />
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-[6px] border border-border text-accent hover:bg-surface-2"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
