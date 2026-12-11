"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Brain,
  Check,
  Code2,
  FolderGit2,
  MessageSquare,
  RotateCw,
} from "lucide-react";
import { TodayTaskDTO } from "@/types/today";
import { FocusTimer } from "@/components/today/FocusTimer";
import { SpeakingCountdown } from "@/components/today/SpeakingCountdown";
import { CopyStudyPromptButton } from "@/components/ui/CopyStudyPromptButton";

export type BlockKey = "DSA" | "AI_ML" | "PROJECTS_CAREER" | "ENGLISH" | "REVISION";

interface BlockMeta {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const BLOCK_META: Record<BlockKey, BlockMeta> = {
  DSA: {
    title: "DSA (C++)",
    subtitle: "Solve problems, mark outcome, write 2-line pattern note",
    icon: Code2,
  },
  AI_ML: {
    title: "AI / ML (Python)",
    subtitle: "Concept + hands-on coding",
    icon: Brain,
  },
  PROJECTS_CAREER: {
    title: "Projects & Career",
    subtitle: "Build, GitHub, resume, LinkedIn, applications",
    icon: FolderGit2,
  },
  ENGLISH: {
    title: "English & Communication",
    subtitle: "Daily speaking, reading, vocabulary & mistake tracking",
    icon: MessageSquare,
  },
  REVISION: {
    title: "Revision (Spaced Repetition)",
    subtitle: "Revisit yesterday's tricky problems & due reviews",
    icon: RotateCw,
  },
};

interface ParsedTaskMeta {
  leetcodeNum?: number | null;
  topic?: string;
  difficulty?: string;
  englishType?: string;
  topicPrompt?: string;
  kind?: "LEARN" | "CODE";
  isNonProblem?: boolean;
  isContest?: boolean;
  isExtra?: boolean;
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
  planDate: string;
  tasks: TodayTaskDTO[];
  isReadOnly?: boolean;
  onToggleTask: (taskId: number, nextCompleted: boolean) => void;
  onDismissCarryOver?: (taskId: number) => void;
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
  planDate,
  tasks,
  isReadOnly = false,
  onToggleTask,
  onDismissCarryOver,
  onUpdateDsa,
}: BlockCardProps) {
  const meta = BLOCK_META[block];
  const Icon = meta.icon;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.timeBudgetMin, 0);
  const doneCount = tasks.filter((t) => t.isCompleted).length;
  const blockNumber = String(index + 1).padStart(2, "0");

  return (
    <section
      id={`block-${block}`}
      tabIndex={-1}
      className="rounded-[8px] border border-border bg-surface overflow-hidden"
    >
      {/* Block Header */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-border">
        <div className="flex items-start gap-3 min-w-0">
          <Icon className="h-4 w-4 text-text-3 shrink-0 mt-1.5" strokeWidth={1.5} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-[12px] text-text-3 tracking-[0.06em]">
                {blockNumber}
              </span>
              <h2 className="font-serif text-[22px] leading-snug font-medium text-text">
                {meta.title}
              </h2>
              <span className="font-mono text-[12px] text-text-3">
                {totalMinutes} min
              </span>
            </div>
            <p className="mt-0.5 text-[13px] text-text-2">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 ml-auto shrink-0">
          <span
            className={`font-mono text-[12px] ${
              doneCount === tasks.length && tasks.length > 0
                ? "text-accent font-medium"
                : "text-text-3"
            }`}
          >
            {doneCount}/{tasks.length}
          </span>
          <FocusTimer
            blockMinutes={totalMinutes}
            storageKey={`${planDate}:${block}`}
            blockLabel={meta.title}
          />
        </div>
      </div>

      {/* Task Rows */}
      <div className="divide-y divide-border">
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            isReadOnly={isReadOnly}
            onToggleTask={onToggleTask}
            onDismissCarryOver={onDismissCarryOver}
            onUpdateDsa={onUpdateDsa}
          />
        ))}
      </div>
    </section>
  );
}

function renderTaskTitle(title: string) {
  const match = title.match(/^(#\d+)\s+(.+)$/);
  if (!match) {
    return title;
  }
  return (
    <>
      <span className="font-mono text-text-3 mr-1.5">{match[1]}</span>
      <span>{match[2]}</span>
    </>
  );
}

function TaskRow({
  task,
  isReadOnly,
  onToggleTask,
  onDismissCarryOver,
  onUpdateDsa,
}: {
  task: TodayTaskDTO;
  isReadOnly: boolean;
  onToggleTask: (taskId: number, nextCompleted: boolean) => void;
  onDismissCarryOver?: (taskId: number) => void;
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
  const isLearningTask =
    task.block === "AI_ML" &&
    (parsed.kind === "LEARN" || /^Learn:/i.test(task.title));

  const [note, setNote] = useState(task.dsaPatternNote ?? "");
  const [savedNotice, setSavedNotice] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [note]);

  async function saveNote() {
    if (note === (task.dsaPatternNote ?? "")) return;
    await onUpdateDsa(task.id, { dsaPatternNote: note });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  const diffColorClass =
    parsed.difficulty === "Easy"
      ? "text-easy"
      : parsed.difficulty === "Hard"
        ? "text-hard"
        : "text-medium";

  const diffDotClass =
    parsed.difficulty === "Easy"
      ? "bg-easy"
      : parsed.difficulty === "Hard"
        ? "bg-hard"
        : "bg-medium";

  return (
    <div className="px-5 sm:px-6 py-5 transition-colors duration-120 ease-out hover:bg-surface-2/40">
      <div className="flex items-start gap-3.5">
        {/* 18px Square Checkbox */}
        <button
          type="button"
          role="checkbox"
          disabled={isReadOnly}
          aria-checked={task.isCompleted}
          aria-label={`Mark "${task.title}" as ${task.isCompleted ? "incomplete" : "complete"}`}
          onClick={() => !isReadOnly && onToggleTask(task.id, !task.isCompleted)}
          className={`mt-0.5 h-[18px] w-[18px] shrink-0 rounded-[4px] border-[1.5px] flex items-center justify-center transition-colors duration-120 ease-out disabled:opacity-50 ${
            task.isCompleted
              ? "bg-accent border-accent text-white dark:text-[#141413]"
              : "border-border-strong bg-transparent hover:border-accent"
          }`}
        >
          {task.isCompleted && <Check className="h-3 w-3" strokeWidth={2.5} />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
            <span
              className={`text-[16px] font-medium leading-snug transition-colors duration-120 ease-out ${
                task.isCompleted ? "text-text-3" : "text-text"
              }`}
            >
              {renderTaskTitle(task.title)}
            </span>

            {parsed.topic && (
              <span className="text-[12px] px-2 py-0.5 rounded-[4px] border border-border text-text-2">
                {parsed.topic}
              </span>
            )}

            {parsed.difficulty && (
              <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${diffColorClass}`}>
                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${diffDotClass}`} aria-hidden="true" />
                {parsed.difficulty}
              </span>
            )}

            {task.isCarriedOver && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2 py-0.5 rounded-[4px] border border-border text-accent">
                Catch-up {task.carriedFromDate ? `(${task.carriedFromDate})` : ""}
                {onDismissCarryOver && (
                  <button
                    type="button"
                    onClick={() => onDismissCarryOver(task.id)}
                    className="text-text-3 hover:text-text underline underline-offset-2"
                    title="Dismiss catch-up task without guilt"
                  >
                    skip
                  </button>
                )}
              </span>
            )}

            {parsed.isExtra && (
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-accent-soft text-accent">
                Extra
              </span>
            )}

            {task.link &&
              (task.link.startsWith("/") ? (
                <Link
                  href={task.link}
                  className="inline-flex items-center gap-1 text-[13px] text-accent hover:underline underline-offset-4 ml-auto transition-colors duration-120 ease-out"
                >
                  Open <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              ) : (
                <a
                  href={task.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] text-text-2 hover:text-accent hover:underline underline-offset-4 ml-auto transition-colors duration-120 ease-out"
                >
                  Open <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              ))}
          </div>

          {task.description && !isSpeakingTask && (
            <p className="mt-1.5 text-[14px] leading-relaxed text-text-2">
              {task.description}
            </p>
          )}

          {/* Copyable LLM Study Prompt for AI/ML Learning Tasks */}
          {isLearningTask && (
            <CopyStudyPromptButton
              title={task.title}
              description={task.description}
              area="AI & ML (Python)"
            />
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
            <div className="mt-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex flex-wrap sm:flex-nowrap items-center rounded-[6px] border border-border divide-x divide-border overflow-hidden">
                  {(
                    [
                      {
                        key: "SOLVED",
                        label: "Solved",
                        activeClass: "bg-accent text-white dark:text-[#141413]",
                      },
                      {
                        key: "NEEDED_HINT",
                        label: "Needed hint",
                        activeClass: "bg-[var(--medium-soft)] text-medium",
                      },
                      {
                        key: "COULDNT_SOLVE",
                        label: "Couldn't solve",
                        activeClass: "bg-[var(--hard-soft)] text-hard",
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = task.dsaStatus === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={isReadOnly}
                        aria-pressed={selected}
                        onClick={() => !isReadOnly && onUpdateDsa(task.id, { dsaStatus: opt.key })}
                        className={`h-8 px-3 text-[13px] font-medium transition-colors duration-120 ease-out whitespace-nowrap disabled:opacity-50 ${
                          selected
                            ? opt.activeClass
                            : "bg-transparent text-text-2 hover:bg-surface-2 hover:text-text"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {savedNotice && (
                  <span className="font-mono text-[12px] text-accent">
                    Note saved
                  </span>
                )}
              </div>

              <textarea
                ref={textareaRef}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onBlur={saveNote}
                placeholder="2-line pattern note (e.g. Use unordered_map to store seen complements in O(n); check duplicate edge cases)..."
                className="w-full rounded-[6px] border border-transparent focus:border-border-strong bg-surface-2 px-3.5 py-2.5 text-[14px] leading-relaxed text-text placeholder:text-text-3 resize-none overflow-hidden transition-colors duration-120 ease-out"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
