"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, ExternalLink, Link2, Plus } from "lucide-react";
import { CopyStudyPromptButton } from "@/components/ui/CopyStudyPromptButton";

export interface AiMlTopicDTO {
  id: number;
  month: number;
  title: string;
  category: string;
  resourcesJson: string;
  status: string;
  notes: string | null;
  miniProjectLink: string | null;
  sortOrder: number;
}

const MONTH_TITLES: Record<number, string> = {
  1: "Month 1 · Python, NumPy, Pandas & Linear/Logistic Regression",
  2: "Month 2 · scikit-learn, Trees, Metrics, CV & SQL",
  3: "Month 3 · PyTorch, Neural Networks & CNNs",
  4: "Month 4 · NLP, Transformers & Hugging Face",
  5: "Month 5 · LLM / RAG & FastAPI / Docker Deployment",
  6: "Month 6 · ML Theory & Interview Revision",
};

function parseResources(raw: string): string[] {
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function AiMlTrackerClient({
  initialTopics,
}: {
  initialTopics: AiMlTopicDTO[];
}) {
  const [topics, setTopics] = useState<AiMlTopicDTO[]>(initialTopics);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMonth, setNewMonth] = useState(1);
  const [newCategory, setNewCategory] = useState("Applied ML");
  const [newResource, setNewResource] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<number, AiMlTopicDTO[]>();
    for (let m = 1; m <= 6; m++) map.set(m, []);
    for (const t of topics) {
      const list = map.get(t.month) ?? [];
      list.push(t);
      map.set(t.month, list);
    }
    return Array.from(map.entries());
  }, [topics]);

  const doneCount = topics.filter((t) => t.status === "DONE").length;
  const pct = topics.length > 0 ? Math.round((doneCount / topics.length) * 100) : 0;

  async function patchTopic(
    id: number,
    payload: {
      status?: string;
      notes?: string | null;
      miniProjectLink?: string | null;
      addResourceUrl?: string;
    }
  ) {
    setErrorMsg(null);
    const res = await fetch("/api/aiml", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setErrorMsg(err.error ?? "Failed to update topic");
      return;
    }
    const { topic } = (await res.json()) as { topic: AiMlTopicDTO };
    setTopics((prev) => prev.map((t) => (t.id === id ? topic : t)));
  }

  async function handleAddTopic(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/aiml", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        month: newMonth,
        title: newTitle,
        category: newCategory,
        resourceUrl: newResource.trim() || undefined,
      }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setErrorMsg(err.error ?? "Could not add topic");
      return;
    }
    const { topic } = (await res.json()) as { topic: AiMlTopicDTO };
    setTopics((prev) => [...prev, topic]);
    setNewTitle("");
    setNewResource("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
            AI / ML Syllabus Tracker
          </h1>
          <p className="text-[14px] text-text-2 mt-1">
            Track Python, scikit-learn, PyTorch, NLP, LLM/RAG topics, notes, and mini-projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-[14px] font-medium hover:opacity-90"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Add Topic
        </button>
      </div>

      {/* Overall Syllabus Progress */}
      <div className="rounded-[8px] border border-border bg-surface p-5 space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-text">
            Syllabus Completion:{" "}
            <span className="font-mono">
              {doneCount}/{topics.length}
            </span>{" "}
            topics ({pct}%)
          </span>
          <span className="font-mono text-xs text-text-3">
            {topics.filter((t) => t.status === "IN_PROGRESS").length} in progress
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-2.5 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddTopic}
          className="rounded-[8px] border border-accent/40 bg-surface p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Topic title..."
            className="sm:col-span-2 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
          <select
            value={newMonth}
            onChange={(e) => setNewMonth(Number(e.target.value))}
            className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          >
            {[1, 2, 3, 4, 5, 6].map((m) => (
              <option key={m} value={m}>
                Month {m}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Category"
            className="rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
          <input
            type="url"
            value={newResource}
            onChange={(e) => setNewResource(e.target.value)}
            placeholder="Resource URL (optional)"
            className="sm:col-span-3 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
          <button
            type="submit"
            className="rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-sm font-medium hover:opacity-90"
          >
            Save Topic
          </button>
        </form>
      )}

      {/* Month Sections */}
      <div className="space-y-6">
        {grouped.map(([month, items]) => {
          if (items.length === 0) return null;
          const monthDone = items.filter((i) => i.status === "DONE").length;
          return (
            <section
              key={month}
              className="rounded-[8px] border border-border bg-surface overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-2 bg-surface-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-accent" strokeWidth={1.75} />
                  <h2 className="text-sm sm:text-base font-semibold text-text">
                    {MONTH_TITLES[month] ?? `Month ${month}`}
                  </h2>
                </div>
                <span className="font-mono text-xs font-medium px-2.5 py-0.5 rounded-[4px] bg-surface border border-border text-text-2">
                  {monthDone}/{items.length} done
                </span>
              </div>

              <div className="divide-y divide-border">
                {items.map((item) => (
                  <TopicCard key={item.id} topic={item} onPatch={patchTopic} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function TopicCard({
  topic,
  onPatch,
}: {
  topic: AiMlTopicDTO;
  onPatch: (
    id: number,
    payload: {
      status?: string;
      notes?: string | null;
      miniProjectLink?: string | null;
      addResourceUrl?: string;
    }
  ) => Promise<void>;
}) {
  const [notes, setNotes] = useState(topic.notes ?? "");
  const [miniLink, setMiniLink] = useState(topic.miniProjectLink ?? "");
  const [newResUrl, setNewResUrl] = useState("");
  const resources = parseResources(topic.resourcesJson);

  return (
    <div className="p-4 sm:px-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-sm sm:text-base text-text">{topic.title}</h3>
          <span className="text-[11px] px-2 py-0.5 rounded-[4px] bg-surface-2 border border-border text-text-2">
            {topic.category}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(
            [
              { key: "NOT_STARTED", label: "Not Started", active: "bg-text text-bg" },
              { key: "IN_PROGRESS", label: "In Progress", active: "bg-streak text-white" },
              { key: "DONE", label: "Done", active: "bg-accent text-white dark:text-[#141413]" },
            ] as const
          ).map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => onPatch(topic.id, { status: s.key })}
              className={`px-2.5 py-1 rounded-[6px] text-xs font-medium border transition-colors ${
                topic.status === s.key
                  ? `${s.active} border-transparent`
                  : "border-border text-text-2 hover:bg-surface-2"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Study Prompt & Resources */}
      <CopyStudyPromptButton
        title={topic.title}
        description={`Category: ${topic.category} (Month ${topic.month})`}
        area="AI & ML (Python)"
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-text-3">Resources:</span>
        {resources.map((url) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent hover:underline max-w-[240px] truncate"
          >
            {url.replace(/^https?:\/\//, "").split("/")[0]}
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newResUrl.trim()) return;
            void onPatch(topic.id, { addResourceUrl: newResUrl.trim() }).then(() =>
              setNewResUrl("")
            );
          }}
          className="inline-flex items-center gap-1"
        >
          <input
            type="url"
            value={newResUrl}
            onChange={(e) => setNewResUrl(e.target.value)}
            placeholder="+ Add resource URL"
            className="w-40 rounded-[6px] border border-border bg-surface-2 px-2 py-0.5 text-xs text-text placeholder:text-text-3"
          />
        </form>
      </div>

      {/* Notes & Mini-Project Link */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => {
            if (notes !== (topic.notes ?? "")) {
              void onPatch(topic.id, { notes: notes || null });
            }
          }}
          placeholder="Key formulas, intuition, or things to revise..."
          className="sm:col-span-2 rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text placeholder:text-text-3 resize-none"
        />
        <div className="flex flex-col justify-between gap-1.5">
          <div className="relative">
            <Link2 className="h-3.5 w-3.5 text-text-3 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              value={miniLink}
              onChange={(e) => setMiniLink(e.target.value)}
              onBlur={() => {
                if (miniLink !== (topic.miniProjectLink ?? "")) {
                  void onPatch(topic.id, { miniProjectLink: miniLink || null });
                }
              }}
              placeholder="Mini-project / Colab link..."
              className="w-full rounded-[6px] border border-border bg-surface-2 pl-8 pr-3 py-2 text-xs text-text placeholder:text-text-3"
            />
          </div>
          {topic.miniProjectLink && (
            <a
              href={topic.miniProjectLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-accent hover:underline self-start"
            >
              Open mini-project <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
