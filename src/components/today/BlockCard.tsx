"use client";

import React, { useState } from "react";
import {
  Brain,
  Check,
  Code2,
  ExternalLink,
  FolderGit2,
  MessageSquare,
  RotateCw,
} from "lucide-react";
import { TodayTaskDTO } from "@/types/today";
import { FocusTimer } from "@/components/today/FocusTimer";
import { SpeakingCountdown } from "@/components/today/SpeakingCountdown";

export type BlockKey = "DSA" | "AI_ML" | "PROJECTS_CAREER" | "ENGLISH" | "REVISION";

interface BlockMeta {
  title: string;
  subtitle: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BLOCK_META: Record<BlockKey, BlockMeta> = {
  DSA: {
    title: "DSA (C++)",
    subtitle: "Solve problems, mark outcome, write 2-line pattern note",
    accent: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    icon: Code2,
  },
  AI_ML: {
    title: "AI / ML (Python)",
    subtitle: "Concept + hands-on coding",
    accent: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    icon: Brain,
  },
  PROJECTS_CAREER: {
    title: "Projects & Career",
    subtitle: "Build, GitHub, resume, LinkedIn, applications",
    accent: "text-sky-500 bg-sky-500/10 border-sky-500/20",
    icon: FolderGit2,
  },
  ENGLISH: {
    title: "English & Communication",
    subtitle: "Daily speaking, reading, vocabulary & mistake tracking",
    accent: "text-violet-500 bg-violet-500/10 border-violet-500/20",
    icon: MessageSquare,
  },
  REVISION: {
    title: "Revision (Spaced Repetition)",
    subtitle: "Revisit yesterday's tricky problems & due reviews",
    accent: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    icon: RotateCw,
  },
};

interface ParsedTaskMeta {
  leetcodeNum?: number | null;
  topic?: string;
  difficulty?: string;
  englishType?: string;
  topicPrompt?: string;
  isNonProblem?: boolean;
  isContest?: boolean;
}

function parseMeta(raw: string | null): ParsedTaskMeta {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as ParsedTaskMeta;
  } catch {
    return {};
  }
}

interface BlockCardProps {
  block: BlockKey;
  index: number;
  tasks: TodayTaskDTO[];
  onToggleTask: (taskId: number, nextCompleted: boolean) => void;
  onUpdateDsa: (
    taskId: number,
    payload: {
      dsaStatus?: "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE";
      dsaPatternNote?: string;
    }
  ) => Promise<void>;
}

export function BlockCard({
  block,
  index,
  tasks,
  onToggleTask,
  onUpdateDsa,
}: BlockCardProps) {
  const meta = BLOCK_META[block];
  const Icon = meta.icon;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.timeBudgetMin, 0);
  const doneCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <section
      id={`block-${block}`}
      tabIndex={-1}
      className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0e1526] shadow-sm overflow-hidden focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-xl border flex items-center justify-center ${meta.accent}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                {index + 1}
              </span>
              <h2 className="font-semibold text-sm sm:text-base">{meta.title}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                {totalMinutes} min
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
              doneCount === tasks.length && tasks.length > 0
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
            }`}
          >
            {doneCount}/{tasks.length}
          </span>
          <FocusTimer blockMinutes={totalMinutes} />
        </div>
      </div>

      {/* Task Rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onToggleTask={onToggleTask}
            onUpdateDsa={onUpdateDsa}
          />
        ))}
      </div>
    </section>
  );
}

function TaskRow({
  task,
  onToggleTask,
  onUpdateDsa,
}: {
  task: TodayTaskDTO;
  onToggleTask: (taskId: number, nextCompleted: boolean) => void;
  onUpdateDsa: (
    taskId: number,
    payload: {
      dsaStatus?: "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE";
      dsaPatternNote?: string;
    }
  ) => Promise<void>;
}) {
  const parsed = parseMeta(task.metadataJson);
  const isDsaProblem =
    (task.block === "DSA" || task.block === "REVISION") &&
    !parsed.isNonProblem &&
    !parsed.isContest;
  const isSpeakingTask =
    task.block === "ENGLISH" && parsed.englishType === "RECORDING";

  const [note, setNote] = useState(task.dsaPatternNote ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  async function saveNote() {
    if (note === (task.dsaPatternNote ?? "")) return;
    await onUpdateDsa(task.id, { dsaPatternNote: note });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  const diffBadgeClass =
    parsed.difficulty === "Easy"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : parsed.difficulty === "Hard"
        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
        : "bg-amber-500/15 text-amber-700 dark:text-amber-300";

  return (
    <div className="p-4 sm:px-5 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
      <div className="flex items-start gap-3.5">
        {/* Large Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.isCompleted}
          aria-label={`Mark "${task.title}" as ${task.isCompleted ? "incomplete" : "complete"}`}
          onClick={() => onToggleTask(task.id, !task.isCompleted)}
          className={`mt-0.5 h-6 w-6 shrink-0 rounded-lg border-2 flex items-center justify-center transition-all ${
            task.isCompleted
              ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
              : "border-slate-300 dark:border-slate-600 hover:border-indigo-500"
          }`}
        >
          {task.isCompleted && <Check className="h-4 w-4 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm sm:text-base font-medium leading-snug ${
                task.isCompleted
                  ? "line-through text-slate-400 dark:text-slate-500"
                  : "text-slate-900 dark:text-slate-100"
              }`}
            >
              {task.title}
            </span>

            {parsed.topic && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {parsed.topic}
              </span>
            )}

            {parsed.difficulty && (
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${diffBadgeClass}`}>
                {parsed.difficulty}
              </span>
            )}

            {task.isCarriedOver && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium">
                Catch-up {task.carriedFromDate ? `(${task.carriedFromDate})` : ""}
              </span>
            )}

            {task.link && (
              <a
                href={task.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline ml-auto"
              >
                Open <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {task.description && !isSpeakingTask && (
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {task.description}
            </p>
          )}

          {/* Mandatory 2-minute speaking countdown */}
          {isSpeakingTask && (
            <SpeakingCountdown
              topic={task.description ?? "Speak on today's topic for 2 minutes."}
              isCompleted={task.isCompleted}
              onComplete={() => onToggleTask(task.id, true)}
            />
          )}

          {/* DSA Quick Status & 2-Line Pattern Note */}
          {isDsaProblem && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: "SOLVED", label: "Solved", activeClass: "bg-emerald-600 text-white border-emerald-600" },
                    { key: "NEEDED_HINT", label: "Needed hint", activeClass: "bg-amber-500 text-white border-amber-500" },
                    { key: "COULDNT_SOLVE", label: "Couldn't solve", activeClass: "bg-rose-600 text-white border-rose-600" },
                  ] as const
                ).map((opt) => {
                  const selected = task.dsaStatus === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onUpdateDsa(task.id, { dsaStatus: opt.key })}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? opt.activeClass
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                {savedNotice && (
                  <span className="text-[11px] text-emerald-500 font-medium ml-1">
                    Note saved
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onBlur={saveNote}
                placeholder="2-line pattern note (e.g. Use unordered_map to store seen complements in O(n); check duplicate edge cases)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
