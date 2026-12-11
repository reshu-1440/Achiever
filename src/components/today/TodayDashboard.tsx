"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  GraduationCap,
  History,
  Keyboard,
  Sparkles,
} from "lucide-react";
import { addDays, formatReadableDate } from "@/lib/date";
import { TodayResponseDTO, TodayTaskDTO } from "@/types/today";
import { BlockCard, BlockKey } from "@/components/today/BlockCard";
import { ReflectionModal } from "@/components/today/ReflectionModal";
import { ExtraLearningPanel } from "@/components/today/ExtraLearningPanel";
import { AiAssistantBar } from "@/components/ai/AiAssistantBar";

const BLOCK_ORDER: BlockKey[] = [
  "DSA",
  "AI_ML",
  "PROJECTS_CAREER",
  "ENGLISH",
  "REVISION",
];

const DAY_TYPE_LABEL: Record<string, string> = {
  WEEKDAY: "Standard Split",
  SATURDAY: "Saturday Contest + Sprint",
  SUNDAY: "Sunday Review & Rest",
  LIGHT: "Exam / Light Mode (~2h)",
};

export function TodayDashboard({ initialData }: { initialData: TodayResponseDTO }) {
  const [data, setData] = useState<TodayResponseDTO>(initialData);
  const [reflectionOpen, setReflectionOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [loadingDate, setLoadingDate] = useState(false);

  const loadPlanForDate = useCallback(async (targetDate: string) => {
    setLoadingDate(true);
    setBannerMsg(null);
    try {
      const res = await fetch(`/api/today?date=${encodeURIComponent(targetDate)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const fresh = (await res.json()) as TodayResponseDTO;
        setData(fresh);
      }
    } catch (err) {
      console.error("Failed to load plan:", err);
    } finally {
      setLoadingDate(false);
    }
  }, []);

  const refreshPlan = useCallback(async () => {
    await loadPlanForDate(data.plan.date);
  }, [data.plan.date, loadPlanForDate]);

  useEffect(() => {
    const handler = () => {
      void refreshPlan();
    };
    window.addEventListener("achiever:plan-updated", handler);
    return () => window.removeEventListener("achiever:plan-updated", handler);
  }, [refreshPlan]);

  // Visible blocks in deterministic order
  const groupedBlocks = useMemo(() => {
    return BLOCK_ORDER.map((block) => ({
      block,
      tasks: data.plan.tasks.filter((t) => t.block === block),
    })).filter((group) => group.tasks.length > 0);
  }, [data.plan.tasks]);

  // Desktop keyboard shortcuts: 1-5 focus block, c open completion, ? toggle help
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key >= "1" && e.key <= "5") {
        const idx = Number(e.key) - 1;
        const targetBlock = groupedBlocks[idx]?.block;
        if (targetBlock) {
          const el = document.getElementById(`block-${targetBlock}`);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
          el?.focus({ preventScroll: true });
        }
      } else if (e.key.toLowerCase() === "c" && !data.plan.isCompleted) {
        setReflectionOpen(true);
      } else if (e.key === "?") {
        setShowShortcuts((s) => !s);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [groupedBlocks, data.plan.isCompleted]);

  async function handleToggleTask(taskId: number, nextCompleted: boolean) {
    // Optimistic update
    setData((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        tasks: prev.plan.tasks.map((t) =>
          t.id === taskId ? { ...t, isCompleted: nextCompleted } : t
        ),
      },
    }));

    try {
      const res = await fetch("/api/today", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, isCompleted: nextCompleted }),
      });
      if (!res.ok) throw new Error("Failed to toggle");
    } catch {
      void refreshPlan();
    }
  }

  async function handleUpdateDsa(
    taskId: number,
    payload: {
      dsaStatus?: "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE";
      dsaPatternNote?: string;
    }
  ) {
    setData((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        tasks: prev.plan.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                dsaStatus: payload.dsaStatus ?? t.dsaStatus,
                dsaPatternNote: payload.dsaPatternNote ?? t.dsaPatternNote,
                isCompleted: payload.dsaStatus !== undefined ? true : t.isCompleted,
              }
            : t
        ),
      },
    }));

    try {
      const res = await fetch("/api/today", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, ...payload }),
      });
      if (!res.ok) throw new Error("Failed to save DSA update");
    } catch {
      void refreshPlan();
    }
  }

  async function handleDismissCarryOver(taskId: number) {
    setData((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        tasks: prev.plan.tasks.filter((t) => t.id !== taskId),
      },
    }));
    try {
      const res = await fetch(`/api/today?taskId=${taskId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to dismiss");
    } catch {
      void refreshPlan();
    }
  }

  async function handleCompleteDay(rating: number, note: string) {
    const res = await fetch("/api/today", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: data.plan.date,
        rating,
        note,
      }),
    });

    if (!res.ok) {
      setBannerMsg("Could not mark day complete. Please try again.");
      return;
    }

    const result = (await res.json()) as {
      plan: TodayResponseDTO["plan"];
      streak: { currentStreak: number; longestStreak: number };
      nextLoadAdjustment: number;
    };

    setData((prev) => ({
      ...prev,
      plan: result.plan,
      meta: {
        ...prev.meta,
        currentStreak: result.streak.currentStreak,
        longestStreak: result.streak.longestStreak,
        lastCompletedDate: result.plan.date,
      },
    }));

    if (result.nextLoadAdjustment === -1) {
      setBannerMsg("Day saved! Two 5/5 days in a row detected — tomorrow's plan will be lighter.");
    } else if (result.nextLoadAdjustment === 1) {
      setBannerMsg("Day saved! Felt smooth — tomorrow will include 1 bonus DSA problem.");
    } else {
      setBannerMsg("Day complete! Streak updated. Rest well and come back tomorrow.");
    }
  }

  function handleExtraTaskAdded(newTask: TodayTaskDTO) {
    setData((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        tasks: [...prev.plan.tasks, newTask],
      },
    }));
  }

  const totalTasks = data.plan.tasks.length;
  const completedTasks = data.plan.tasks.filter((t) => t.isCompleted).length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const remainingMin = data.plan.tasks
    .filter((t) => !t.isCompleted)
    .reduce((sum, t) => sum + t.timeBudgetMin, 0);
  const hasCarryOver = data.plan.tasks.some((t) => t.isCarriedOver);
  const isFuturePreview = data.plan.date > data.meta.today;
  const isViewingToday = data.plan.date === data.meta.today;
  const showSundayGoal =
    data.plan.dayType === "SUNDAY" && data.meta.lastWeeklyReview !== null;
  const dayTypeLabel = DAY_TYPE_LABEL[data.plan.dayType] ?? DAY_TYPE_LABEL.WEEKDAY;
  const hasBanners =
    isFuturePreview ||
    showSundayGoal ||
    data.meta.isExamModeActive ||
    hasCarryOver ||
    Boolean(bannerMsg);

  const blockIndexByKey = useMemo(() => {
    const map = new Map<BlockKey, number>();
    groupedBlocks.forEach((g, idx) => map.set(g.block, idx));
    return map;
  }, [groupedBlocks]);

  const leftBlocks = groupedBlocks.filter(
    (g) => g.block === "DSA" || g.block === "REVISION"
  );
  const rightBlocks = groupedBlocks.filter(
    (g) => g.block !== "DSA" && g.block !== "REVISION"
  );

  return (
    <div className="space-y-10">
      {/* Page Header (sits directly on page background) */}
      <header className="pb-8 border-b border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{formatReadableDate(data.plan.date)}</span>
            <span aria-hidden="true">·</span>
            <span className="text-accent font-medium">
              Day {data.meta.dayNumber} of {data.meta.totalDays}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dayTypeLabel}</span>
          </div>

          {/* Date Switcher (< Prev | Today | Next >) */}
          <div className="inline-flex items-center rounded-[6px] border border-border bg-surface divide-x divide-border text-xs">
            <button
              type="button"
              disabled={loadingDate}
              onClick={() => void loadPlanForDate(addDays(data.plan.date, -1))}
              aria-label="Previous day"
              className="px-2.5 py-1.5 text-text-2 hover:text-text hover:bg-surface-2 disabled:opacity-50 inline-flex items-center gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={loadingDate || isViewingToday}
              onClick={() => void loadPlanForDate(data.meta.today)}
              className={`px-3 py-1.5 font-mono font-medium ${
                isViewingToday
                  ? "text-accent bg-accent-soft/50"
                  : "text-text-2 hover:text-text hover:bg-surface-2"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              disabled={loadingDate}
              onClick={() => void loadPlanForDate(addDays(data.plan.date, 1))}
              aria-label="Next day"
              className="px-2.5 py-1.5 text-text-2 hover:text-text hover:bg-surface-2 disabled:opacity-50 inline-flex items-center gap-1"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-[32px] sm:text-[40px] leading-[1.1] tracking-[-0.01em] font-medium text-text">
              Month {data.meta.monthNumber} · Week {data.meta.weekNumber} Focus
            </h1>
            <p className="mt-2.5 text-[15px] sm:text-[16px] text-text-2 leading-relaxed">
              One step at a time. Follow today’s blocks and keep your streak alive.
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="inline-flex items-baseline gap-2">
              <Flame className="h-4 w-4 text-streak self-center shrink-0" strokeWidth={1.5} />
              <span className="font-mono text-[32px] leading-none font-medium text-streak">
                {data.meta.currentStreak}
              </span>
              <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-text-2">
                day{data.meta.currentStreak === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1 font-mono text-[12px] uppercase tracking-[0.06em] text-text-3">
              Best streak: {data.meta.longestStreak}
            </div>
          </div>
        </div>

        {/* Segmented Daily Progress */}
        <div className="mt-7 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] uppercase tracking-[0.06em]">
            <span className="text-text-2">
              Today’s progress: <span className="text-text font-medium">{completedTasks}/{totalTasks}</span> tasks ({completionPct}%)
            </span>
            <span className="text-text-3">
              {remainingMin > 0 ? `~${remainingMin} min remaining` : "All blocks done!"}
            </span>
          </div>

          <div
            className="flex gap-[2px] h-1 w-full"
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily task progress"
          >
            {totalTasks > 0 ? (
              Array.from({ length: totalTasks }).map((_, idx) => (
                <div
                  key={idx}
                  className={`flex-1 h-full rounded-[1px] transition-colors duration-120 ease-out ${
                    idx < completedTasks ? "bg-accent" : "bg-surface-2"
                  }`}
                />
              ))
            ) : (
              <div className="flex-1 h-full rounded-[1px] bg-surface-2" />
            )}
          </div>
        </div>
      </header>

      {/* Contextual Banners */}
      {hasBanners && (
        <div className="space-y-4">
          {isFuturePreview && (
            <div className="rounded-[6px] border border-border border-l-2 border-l-accent bg-surface px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-[14px] text-text-2">
                <strong className="font-mono text-[12px] uppercase tracking-wider text-accent mr-2">
                  Future Preview (Read-only):
                </strong>
                Inspecting {formatReadableDate(data.plan.date)}. Jump back to Today to log progress.
              </span>
              <button
                type="button"
                onClick={() => void loadPlanForDate(data.meta.today)}
                className="shrink-0 text-xs font-medium text-accent hover:underline"
              >
                Back to Today
              </button>
            </div>
          )}

          {showSundayGoal && data.meta.lastWeeklyReview && (
            <div className="rounded-[6px] border border-border border-l-2 border-l-accent bg-surface px-4 py-3.5 flex items-start gap-3">
              <History className="h-[14px] w-[14px] text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent font-medium">
                  Last Sunday’s Goal (Week of {data.meta.lastWeeklyReview.weekStartDate}):
                </div>
                <p className="mt-1 text-[14px] text-text-2 leading-relaxed">
                  “{data.meta.lastWeeklyReview.toChange}”
                </p>
              </div>
            </div>
          )}

          {data.meta.isExamModeActive && (
            <div className="rounded-[6px] border border-border border-l-2 border-l-streak bg-surface px-4 py-3.5 flex items-start gap-3">
              <GraduationCap className="h-[14px] w-[14px] text-text-3 shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-streak font-medium">
                  {data.meta.activeExamLabel ?? "Exam Mode"} active:
                </div>
                <p className="mt-1 text-[14px] text-text-2 leading-relaxed">
                  Today’s plan is trimmed to ~2 hours (1 DSA, 30m AI/ML, 15m English) so you can focus on college exams without losing momentum.
                </p>
              </div>
            </div>
          )}

          {hasCarryOver && (
            <div className="rounded-[6px] border border-border border-l-2 border-l-accent bg-surface px-4 py-3.5 flex items-start gap-3">
              <Sparkles className="h-[14px] w-[14px] text-text-3 shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent font-medium">
                  Gentle catch-up plan:
                </div>
                <p className="mt-1 text-[14px] text-text-2 leading-relaxed">
                  Up to 2 high-priority tasks from your last missed day were brought forward cleanly—no backlog pile-up.
                </p>
              </div>
            </div>
          )}

          {bannerMsg && (
            <div className="rounded-[6px] border border-border border-l-2 border-l-accent bg-surface px-4 py-3 text-[14px] text-text-2">
              {bannerMsg}
            </div>
          )}
        </div>
      )}

      {/* Task Blocks & Completion: full-width single flow below 1280px, balanced 2-column notebook spread on >=1280px */}
      <div className="flex flex-col gap-6 xl:grid xl:grid-cols-2 xl:items-start xl:gap-6">
        <div className="contents xl:flex xl:flex-col xl:gap-6">
          {leftBlocks.map((group) => {
            const idx = blockIndexByKey.get(group.block) ?? 0;
            const orderClass = group.block === "DSA" ? "order-1" : "order-5";
            return (
              <div key={group.block} className={orderClass}>
                <BlockCard
                  block={group.block}
                  index={idx}
                  planDate={data.plan.date}
                  tasks={group.tasks}
                  isReadOnly={isFuturePreview}
                  onToggleTask={handleToggleTask}
                  onDismissCarryOver={handleDismissCarryOver}
                  onUpdateDsa={handleUpdateDsa}
                />
              </div>
            );
          })}
        </div>

        <div className="contents xl:flex xl:flex-col xl:gap-6">
          {rightBlocks.map((group) => {
            const idx = blockIndexByKey.get(group.block) ?? 0;
            const orderClass =
              group.block === "AI_ML"
                ? "order-2"
                : group.block === "PROJECTS_CAREER"
                  ? "order-3"
                  : "order-4";
            return (
              <div key={group.block} className={orderClass}>
                <BlockCard
                  block={group.block}
                  index={idx}
                  planDate={data.plan.date}
                  tasks={group.tasks}
                  isReadOnly={isFuturePreview}
                  onToggleTask={handleToggleTask}
                  onDismissCarryOver={handleDismissCarryOver}
                  onUpdateDsa={handleUpdateDsa}
                />
              </div>
            );
          })}

          {/* Mark Day Complete Section */}
          <section className="order-6 rounded-[8px] border border-border bg-surface px-5 sm:px-6 py-5">
            {data.plan.isCompleted ? (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <h3 className="font-serif text-[20px] font-medium text-text leading-snug">
                      Day {data.meta.dayNumber} Completed
                    </h3>
                    <p className="text-[14px] text-text-2 mt-1">
                      Difficulty rated <span className="font-mono font-medium text-text">{data.plan.reflectionRating ?? "-"}/5</span>
                      {data.plan.reflectionNote ? ` — “${data.plan.reflectionNote}”` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReflectionOpen(true)}
                  className="self-start sm:self-center px-3.5 py-2 rounded-[6px] border border-border text-[13px] font-medium text-text-2 hover:bg-surface-2 hover:text-text transition-colors duration-120 ease-out"
                >
                  Edit Reflection
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-serif text-[20px] font-medium text-text leading-snug flex items-center gap-2">
                    <Award className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
                    Ready to wrap up today?
                  </h3>
                  <p className="text-[14px] text-text-2 mt-1">
                    Log a quick 1–5 difficulty rating and 1-line reflection to lock in your streak.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isFuturePreview}
                  onClick={() => setReflectionOpen(true)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-[6px] bg-accent text-white dark:text-[#141413] font-medium text-[14px] hover:opacity-90 disabled:opacity-50 transition-colors duration-120 ease-out shrink-0"
                >
                  Mark Day Complete
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Optional Extra Learning Picker when student has extra free time */}
      {!isFuturePreview && (
        <ExtraLearningPanel
          key={data.plan.date}
          date={data.plan.date}
          onTaskAdded={handleExtraTaskAdded}
        />
      )}

      {/* Optional Gemini AI Assistant (Regenerate Tomorrow + Ask Coach) */}
      <AiAssistantBar hasGeminiKey={data.meta.hasGeminiKey} />

      {/* Desktop Keyboard Shortcuts Footer */}
      <div className="hidden md:flex items-center justify-between font-mono text-[12px] text-text-3 pt-1">
        <button
          type="button"
          onClick={() => setShowShortcuts((s) => !s)}
          className="inline-flex items-center gap-1.5 hover:text-text-2 transition-colors duration-120 ease-out"
        >
          <Keyboard className="h-3.5 w-3.5" strokeWidth={1.5} />
          Keyboard shortcuts (?)
        </button>
        {showShortcuts && (
          <span>
            <kbd className="px-1.5 py-0.5 rounded-[4px] border border-border bg-surface-2 text-text-2">1</kbd>–
            <kbd className="px-1.5 py-0.5 rounded-[4px] border border-border bg-surface-2 text-text-2">5</kbd> jump to block ·{" "}
            <kbd className="px-1.5 py-0.5 rounded-[4px] border border-border bg-surface-2 text-text-2">c</kbd> complete day
          </span>
        )}
      </div>

      <ReflectionModal
        isOpen={reflectionOpen}
        onClose={() => setReflectionOpen(false)}
        onSubmit={handleCompleteDay}
      />
    </div>
  );
}
