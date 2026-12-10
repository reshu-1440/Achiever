"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Plus,
  RotateCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { computeDsaChartsData } from "@/lib/stats/dsaStats";
import { DsaCharts } from "@/components/charts/DsaCharts";

export interface DsaProblemDTO {
  id: number;
  leetcodeNum: number | null;
  title: string;
  link: string | null;
  topic: string;
  difficulty: string;
  status: string;
  attempts: number;
  timeTakenMin: number | null;
  patternNote: string | null;
  codeSnippet: string | null;
  solvedDate: string | null;
  revisitOn: string | null;
  revisitStage: number;
  isPreloaded: boolean;
}

const CPP_TEMPLATES = [
  {
    name: "Sliding Window (Variable)",
    code: `int l = 0, ans = 0;\nfor (int r = 0; r < n; ++r) {\n  // add nums[r]\n  while (/* window invalid */) {\n    // remove nums[l++]\n  }\n  ans = max(ans, r - l + 1);\n}`,
  },
  {
    name: "Binary Search (Lower Bound)",
    code: `int l = 0, r = n - 1, ans = n;\nwhile (l <= r) {\n  int mid = l + (r - l) / 2;\n  if (ok(mid)) { ans = mid; r = mid - 1; }\n  else l = mid + 1;\n}`,
  },
  {
    name: "BFS on Grid",
    code: `queue<pair<int,int>> q;\nint dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};\nwhile (!q.empty()) {\n  auto [r, c] = q.front(); q.pop();\n  for (auto& d : dirs) { /* bounds + vis */ }\n}`,
  },
] as const;

const STAGE_LABEL: Record<number, string> = {
  0: "New",
  1: "+1d",
  2: "+3d",
  3: "+7d",
  4: "+21d",
};

const TOPIC_OPTIONS = [
  "Arrays",
  "Strings",
  "Hashing",
  "Two Pointers",
  "Sliding Window",
  "Linked List",
  "Stack",
  "Queue",
  "Binary Search",
  "Recursion",
  "Trees",
  "Heaps",
  "Graphs",
  "Greedy",
  "DP",
];

export function DsaTrackerClient({
  initialProblems,
  today,
  planStartDate,
}: {
  initialProblems: DsaProblemDTO[];
  today: string;
  planStartDate: string;
}) {
  const [problems, setProblems] = useState<DsaProblemDTO[]>(initialProblems);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dueOnly, setDueOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [leetcodeNum, setLeetcodeNum] = useState("");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [topic, setTopic] = useState("Arrays");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [status, setStatus] = useState<"SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE" | "TODO">("SOLVED");
  const [timeTakenMin, setTimeTakenMin] = useState("");
  const [patternNote, setPatternNote] = useState("");
  const [saving, setSaving] = useState(false);

  const dueQueue = useMemo(
    () => problems.filter((p) => p.revisitOn !== null && p.revisitOn <= today),
    [problems, today]
  );

  const chartsData = useMemo(
    () => computeDsaChartsData(problems, planStartDate),
    [problems, planStartDate]
  );

  const uniqueTopics = useMemo(() => {
    const set = new Set(problems.map((p) => p.topic));
    return Array.from(set).sort();
  }, [problems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (dueOnly && !(p.revisitOn && p.revisitOn <= today)) return false;
      if (topicFilter !== "ALL" && p.topic !== topicFilter) return false;
      if (difficultyFilter !== "ALL" && p.difficulty !== difficultyFilter) return false;
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.leetcodeNum ?? ""} ${p.title} ${p.topic} ${p.patternNote ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, search, topicFilter, difficultyFilter, statusFilter, dueOnly, today]);

  async function handleUpdateProblem(
    id: number,
    patch: {
      status?: string;
      attempts?: number;
      timeTakenMin?: number | null;
      patternNote?: string | null;
      codeSnippet?: string | null;
      revisitNow?: boolean;
    }
  ) {
    setErrorMsg(null);
    const res = await fetch("/api/dsa", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setErrorMsg(err.error ?? "Update failed");
      return;
    }
    const { problem } = (await res.json()) as { problem: DsaProblemDTO };
    setProblems((prev) => prev.map((p) => (p.id === id ? problem : p)));
  }

  async function handleCreateProblem(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/dsa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leetcodeNum: leetcodeNum ? Number(leetcodeNum) : null,
          title,
          link: link.trim() || null,
          topic,
          difficulty,
          status,
          timeTakenMin: timeTakenMin ? Number(timeTakenMin) : null,
          patternNote: patternNote.trim() || null,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setErrorMsg(err.error ?? "Failed to add problem");
        return;
      }
      const { problem } = (await res.json()) as { problem: DsaProblemDTO };
      setProblems((prev) => [problem, ...prev]);
      setLeetcodeNum("");
      setTitle("");
      setLink("");
      setTimeTakenMin("");
      setPatternNote("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/dsa?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProblems((prev) => prev.filter((p) => p.id !== id));
    }
  }

  const solvedCount = problems.filter((p) => p.status !== "TODO").length;
  const cleanSolvedCount = problems.filter((p) => p.status === "SOLVED").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
            DSA Tracker (C++)
          </h1>
          <p className="text-[14px] text-text-2 mt-1">
            Track every problem, pattern note, and 1 / 3 / 7 / 21-day spaced repetition schedule.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-text hover:bg-surface-2"
          >
            <Code2 className="h-4 w-4 text-accent" />
            {showTemplates ? "Hide C++ Templates" : "C++ Templates"}
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-[14px] font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Log Problem
          </button>
        </div>
      </div>

      {showTemplates && (
        <section className="rounded-[8px] border border-border bg-surface p-4 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-accent">
            Reusable C++ Pattern Templates
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {CPP_TEMPLATES.map((tpl) => (
              <div key={tpl.name} className="rounded-[6px] border border-border bg-surface-2 p-3 space-y-1.5">
                <div className="text-xs font-semibold text-text">{tpl.name}</div>
                <pre className="text-[11px] font-mono text-text-2 whitespace-pre-wrap leading-relaxed">
                  {tpl.code}
                </pre>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Attempted" value={solvedCount} />
        <StatCard label="Solved Cleanly" value={cleanSolvedCount} />
        <StatCard label="Due for Revision" value={dueQueue.length} highlight={dueQueue.length > 0} />
        <StatCard label="Total in Bank" value={problems.length} />
      </div>

      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-2.5 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      {/* Spaced Repetition Due Queue */}
      <section className="rounded-[8px] border border-border bg-surface p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RotateCw className="h-4 w-4 text-streak" strokeWidth={1.75} />
            <h2 className="text-sm sm:text-base font-semibold text-text">
              Spaced-Repetition Queue ({dueQueue.length} due)
            </h2>
          </div>
          <span className="font-mono text-xs text-text-3">1d → 3d → 7d → 21d</span>
        </div>

        {dueQueue.length === 0 ? (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-easy py-1">
            <CheckCircle2 className="h-4 w-4" />
            All caught up! No problems are overdue for revision today.
          </div>
        ) : (
          <div className="space-y-2.5">
            {dueQueue.map((prob) => (
              <div
                key={prob.id}
                className="rounded-[6px] border border-border bg-surface-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-text">
                      {prob.leetcodeNum ? `#${prob.leetcodeNum} ` : ""}
                      {prob.title}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-[4px] bg-surface border border-border text-text-2">
                      {prob.topic}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent">
                      Stage {STAGE_LABEL[prob.revisitStage] ?? prob.revisitStage} · Due {prob.revisitOn}
                    </span>
                    {prob.link && (
                      <a
                        href={prob.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                      >
                        LeetCode <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  {prob.patternNote && (
                    <p className="text-xs text-text-2 truncate">Note: {prob.patternNote}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateProblem(prob.id, { status: "SOLVED", revisitNow: true })
                    }
                    className="px-2.5 py-1.5 rounded-[6px] bg-accent text-white dark:text-[#141413] text-xs font-medium hover:opacity-90"
                  >
                    Solved (Advance)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateProblem(prob.id, { status: "NEEDED_HINT", revisitNow: true })
                    }
                    className="px-2.5 py-1.5 rounded-[6px] border border-border bg-surface text-text text-xs font-medium hover:bg-surface-2"
                  >
                    Needed Hint
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateProblem(prob.id, { status: "COULDNT_SOLVE", revisitNow: true })
                    }
                    className="px-2.5 py-1.5 rounded-[6px] border border-hard/40 text-hard text-xs font-medium hover:bg-hard/10"
                  >
                    Reset (+1d)
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Charts */}
      <DsaCharts
        byTopic={chartsData.byTopic}
        byDifficulty={chartsData.byDifficulty}
        perWeek={chartsData.perWeek}
      />

      {/* Search & Filters */}
      <div className="rounded-[8px] border border-border bg-surface p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-text-3 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by #number, title, topic, or pattern note..."
            className="w-full rounded-[6px] border border-border bg-surface-2 pl-9 pr-3 py-2 text-sm text-text placeholder:text-text-3"
          />
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text"
        >
          <option value="ALL">All Topics</option>
          {uniqueTopics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text"
        >
          <option value="ALL">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text"
        >
          <option value="ALL">All Statuses</option>
          <option value="SOLVED">Solved</option>
          <option value="NEEDED_HINT">Needed Hint</option>
          <option value="COULDNT_SOLVE">Couldn&apos;t Solve</option>
          <option value="TODO">To Do</option>
        </select>

        <button
          type="button"
          onClick={() => setDueOnly((d) => !d)}
          className={`px-3 py-2 rounded-[6px] text-xs sm:text-sm font-medium border transition-colors ${
            dueOnly
              ? "bg-accent-soft border-accent text-accent"
              : "border-border text-text-2 hover:bg-surface-2"
          }`}
        >
          Due Only
        </button>
      </div>

      {/* Problem Table */}
      <div className="rounded-[8px] border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-2 text-text-2">
                <th className="py-3 px-4 font-semibold">Problem</th>
                <th className="py-3 px-3 font-semibold">Topic</th>
                <th className="py-3 px-3 font-semibold">Diff</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold">Attempts / Min</th>
                <th className="py-3 px-3 font-semibold min-w-[220px]">Pattern Note</th>
                <th className="py-3 px-3 font-semibold">Revisit On</th>
                <th className="py-3 px-3 font-semibold text-right">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-text-3">
                    No matching problems found. Adjust filters or log a new problem.
                  </td>
                </tr>
              ) : (
                filtered.map((prob) => (
                  <DsaTableRow
                    key={prob.id}
                    prob={prob}
                    today={today}
                    onUpdate={handleUpdateProblem}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Problem Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-[8px] border border-border bg-surface p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-medium text-text">Log DSA Problem</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-[6px] text-text-3 hover:bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProblem} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">LC #</label>
                  <input
                    type="number"
                    min={1}
                    value={leetcodeNum}
                    onChange={(e) => setLeetcodeNum(e.target.value)}
                    placeholder="e.g. 49"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-text-2 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Group Anagrams"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">LeetCode Link</label>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://leetcode.com/problems/..."
                  className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-sm text-text"
                  >
                    {TOPIC_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(e.target.value as "Easy" | "Medium" | "Hard")
                    }
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-sm text-text"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(
                        e.target.value as "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE" | "TODO"
                      )
                    }
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-sm text-text"
                  >
                    <option value="SOLVED">Solved</option>
                    <option value="NEEDED_HINT">Needed Hint</option>
                    <option value="COULDNT_SOLVE">Couldn&apos;t Solve</option>
                    <option value="TODO">To Do</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Time (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={timeTakenMin}
                    onChange={(e) => setTimeTakenMin(e.target.value)}
                    placeholder="25"
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-2 text-sm text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">2-Line Pattern Note</label>
                <textarea
                  rows={2}
                  value={patternNote}
                  onChange={(e) => setPatternNote(e.target.value)}
                  placeholder="Key insight, C++ STL trick, or edge case..."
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
                  className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-sm font-medium hover:opacity-90"
                >
                  {saving ? "Saving..." : "Save Problem"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DsaTableRow({
  prob,
  today,
  onUpdate,
  onDelete,
}: {
  prob: DsaProblemDTO;
  today: string;
  onUpdate: (
    id: number,
    patch: {
      status?: string;
      attempts?: number;
      timeTakenMin?: number | null;
      patternNote?: string | null;
      codeSnippet?: string | null;
    }
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [note, setNote] = useState(prob.patternNote ?? "");
  const [snippet, setSnippet] = useState(prob.codeSnippet ?? "");
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [minutes, setMinutes] = useState(prob.timeTakenMin ? String(prob.timeTakenMin) : "");

  const isDue = prob.revisitOn !== null && prob.revisitOn <= today;
  const diffBadge =
    prob.difficulty === "Easy"
      ? "bg-accent-soft text-easy"
      : prob.difficulty === "Hard"
        ? "bg-surface-2 text-hard"
        : "bg-surface-2 text-medium";

  return (
    <tr className="hover:bg-surface-2/60 align-top">
      <td className="py-3 px-4">
        <div className="font-medium text-text">
          {prob.leetcodeNum ? `#${prob.leetcodeNum} ` : ""}
          {prob.title}
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-text-3 font-mono">
          {prob.solvedDate && <span>{prob.solvedDate}</span>}
          {prob.isPreloaded && (
            <span className="px-1.5 rounded-[4px] bg-surface-2 text-text-3">Baseline</span>
          )}
          {prob.link && (
            <a
              href={prob.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-accent hover:underline font-sans"
            >
              Open <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      </td>
      <td className="py-3 px-3 text-text-2">{prob.topic}</td>
      <td className="py-3 px-3">
        <span className={`text-[11px] px-2 py-0.5 rounded-[4px] font-medium ${diffBadge}`}>
          {prob.difficulty}
        </span>
      </td>
      <td className="py-3 px-3">
        <select
          value={prob.status}
          onChange={(e) => onUpdate(prob.id, { status: e.target.value })}
          className="rounded-[6px] border border-border bg-surface-2 px-2 py-1 text-xs text-text"
        >
          <option value="SOLVED">Solved</option>
          <option value="NEEDED_HINT">Needed Hint</option>
          <option value="COULDNT_SOLVE">Couldn&apos;t Solve</option>
          <option value="TODO">To Do</option>
        </select>
      </td>
      <td className="py-3 px-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdate(prob.id, { attempts: prob.attempts + 1 })}
            title="Increment attempts"
            className="px-2 py-1 rounded-[4px] bg-surface-2 hover:bg-border text-xs font-mono font-medium text-text"
          >
            {prob.attempts}x
          </button>
          <input
            type="number"
            min={1}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            onBlur={() => {
              const val = minutes ? Number(minutes) : null;
              if (val !== prob.timeTakenMin) {
                void onUpdate(prob.id, { timeTakenMin: val });
              }
            }}
            placeholder="min"
            className="w-14 rounded-[4px] border border-border bg-surface-2 px-1.5 py-1 text-xs font-mono text-text"
          />
        </div>
      </td>
      <td className="py-3 px-3 space-y-1.5">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => {
            if (note !== (prob.patternNote ?? "")) {
              void onUpdate(prob.id, { patternNote: note || null });
            }
          }}
          placeholder="Add pattern note..."
          className="w-full rounded-[6px] border border-transparent hover:border-border focus:border-accent bg-transparent focus:bg-surface-2 px-2 py-1 text-xs text-text"
        />
        <button
          type="button"
          onClick={() => setSnippetOpen((o) => !o)}
          className="font-mono text-[10px] text-accent hover:underline px-2"
        >
          {snippetOpen ? "Hide C++ snippet" : prob.codeSnippet ? "View/Edit C++ snippet" : "+ C++ snippet"}
        </button>
        {snippetOpen && (
          <textarea
            rows={4}
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            onBlur={() => {
              if (snippet !== (prob.codeSnippet ?? "")) {
                void onUpdate(prob.id, { codeSnippet: snippet || null });
              }
            }}
            placeholder="// Paste key C++ loop or trick for 15-min revision..."
            className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-1.5 text-[11px] font-mono text-text resize-y"
          />
        )}
      </td>
      <td className="py-3 px-3 whitespace-nowrap font-mono">
        {prob.revisitOn ? (
          <span
            className={`text-[11px] px-2 py-0.5 rounded-[4px] font-medium ${
              isDue ? "bg-accent-soft text-accent" : "bg-surface-2 text-text-2"
            }`}
          >
            {prob.revisitOn} ({STAGE_LABEL[prob.revisitStage] ?? ""})
          </span>
        ) : (
          <span className="text-[11px] text-easy font-medium">
            {prob.revisitStage >= 4 ? "Mastered" : "—"}
          </span>
        )}
      </td>
      <td className="py-3 px-3 text-right">
        <button
          type="button"
          onClick={() => onDelete(prob.id)}
          aria-label={`Delete ${prob.title}`}
          className="p-1.5 rounded-[6px] text-text-3 hover:text-hard hover:bg-hard/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-[8px] border p-4 ${
        highlight ? "border-accent bg-accent-soft/50" : "border-border bg-surface"
      }`}
    >
      <div className="text-xs text-text-2">{label}</div>
      <div className="font-mono text-2xl font-semibold mt-1 text-text">{value}</div>
    </div>
  );
}
