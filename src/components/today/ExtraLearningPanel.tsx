"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Plus, Sparkles } from "lucide-react";
import { ExtraLearningOption } from "@/lib/planner/extraLearning";
import { TodayTaskDTO } from "@/types/today";
import { CopyStudyPromptButton } from "@/components/ui/CopyStudyPromptButton";

interface ExtraLearningPanelProps {
  date: string;
  onTaskAdded: (task: TodayTaskDTO) => void;
}

export function ExtraLearningPanel({
  date,
  onTaskAdded,
}: ExtraLearningPanelProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<ExtraLearningOption[]>([]);
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [addedKeys, setAddedKeys] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function toggleOpen() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && suggestions.length === 0) {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`/api/today/extra?date=${encodeURIComponent(date)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load");
        const data = (await res.json()) as { suggestions: ExtraLearningOption[] };
        setSuggestions(data.suggestions);
      } catch {
        setErrorMsg("Could not load extra learning suggestions.");
      } finally {
        setLoading(false);
      }
    }
  }

  async function handleAdd(item: ExtraLearningOption) {
    if (addingKey) return;
    setAddingKey(item.key);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/today/extra", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          block: item.block,
          title: item.title,
          description: item.description,
          link: item.link,
          timeBudgetMin: item.timeBudgetMin,
          metadataJson: item.metadataJson,
        }),
      });
      if (!res.ok) throw new Error("Failed to add task");
      const { task } = (await res.json()) as { task: TodayTaskDTO };
      onTaskAdded(task);
      setAddedKeys((prev) => [...prev, item.key]);
    } catch {
      setErrorMsg("Could not add extra task right now.");
    } finally {
      setAddingKey(null);
    }
  }

  return (
    <section className="rounded-[8px] border border-border bg-surface overflow-hidden">
      <button
        type="button"
        onClick={toggleOpen}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-surface-2/50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-accent shrink-0" strokeWidth={1.75} />
          <div>
            <div className="text-sm font-semibold text-text">
              Have extra time today? Explore Extra Learning (Optional)
            </div>
            <div className="text-xs text-text-3">
              Pick a bonus weak-topic DSA problem, AI/ML concept, CS core topic, or mini-project sprint.
            </div>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-text-3 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-text-3 shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-border p-4 sm:p-5 space-y-3 bg-surface-2/30">
          {errorMsg && (
            <div className="text-xs text-hard">{errorMsg}</div>
          )}

          {loading ? (
            <div className="text-xs text-text-3 py-3 font-mono">
              Loading personalized extra options...
            </div>
          ) : suggestions.length === 0 ? (
            <div className="text-xs text-text-3 py-2">
              All suggested extra options are already in today&apos;s plan!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {suggestions.map((item) => {
                const alreadyAdded = addedKeys.includes(item.key);
                return (
                  <div
                    key={item.key}
                    className="rounded-[6px] border border-border bg-surface p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent">
                          {item.categoryLabel}
                        </span>
                        <span className="font-mono text-[11px] text-text-3">
                          +{item.timeBudgetMin}m
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-text">{item.title}</h4>
                      <p className="text-xs text-text-2 leading-relaxed">
                        {item.description}
                      </p>
                      {item.hasStudyPrompt && (
                        <CopyStudyPromptButton
                          title={item.title}
                          description={item.description}
                          area="CS & AI/ML"
                        />
                      )}
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={alreadyAdded || addingKey === item.key}
                        onClick={() => handleAdd(item)}
                        className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors ${
                          alreadyAdded
                            ? "bg-accent-soft text-accent"
                            : "bg-accent text-white dark:text-[#141413] hover:opacity-90"
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {alreadyAdded
                          ? "Added to Today"
                          : addingKey === item.key
                            ? "Adding..."
                            : "Add to Today"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
