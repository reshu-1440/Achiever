"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Flame,
  GraduationCap,
  Keyboard,
  Sparkles,
} from "lucide-react";
import { formatReadableDate } from "@/lib/date";
import { TodayResponseDTO } from "@/types/today";
import { BlockCard, BlockKey } from "@/components/today/BlockCard";
import { ReflectionModal } from "@/components/today/ReflectionModal";

const BLOCK_ORDER: BlockKey[] = [
  "DSA",
  "AI_ML",
  "PROJECTS_CAREER",
  "ENGLISH",
  "REVISION",
];

const DAY_TYPE_LABEL: Record<string, { text: string; className: string }> = {
  WEEKDAY: {
    text: "Standard Split",
    className: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  },
  SATURDAY: {
    text: "Saturday Contest + Sprint",
    className: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  },
  SUNDAY: {
    text: "Sunday Review & Rest",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  LIGHT: {
    text: "Exam / Light Mode (~2h)",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
};

export function TodayDashboard({ initialData }: { initialData: TodayResponseDTO }) {
  const [data, setData] = useState<TodayResponseDTO>(initialData);
  const [reflectionOpen, setReflectionOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const refreshPlan = useCallback(async () => {
    try {
      const res = await fetch(`/api/today?date=${encodeURIComponent(data.plan.date)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const fresh = (await res.json()) as TodayResponseDTO;
        setData(fresh);
      }
    } catch (err) {
      console.error("Failed to refresh plan:", err);
    }
  }, [data.plan.date]);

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

  const totalTasks = data.plan.tasks.length;
  const completedTasks = data.plan.tasks.filter((t) => t.isCompleted).length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const remainingMin = data.plan.tasks
    .filter((t) => !t.isCompleted)
    .reduce((sum, t) => sum + t.timeBudgetMin, 0);
  const hasCarryOver = data.plan.tasks.some((t) => t.isCarriedOver);
  const dayTypeStyle = DAY_TYPE_LABEL[data.plan.dayType] ?? DAY_TYPE_LABEL.WEEKDAY;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0e1526] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                {formatReadableDate(data.plan.date)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-600 text-white">
                Day {data.meta.dayNumber} of {data.meta.totalDays}
              </span>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${dayTypeStyle.className}`}>
                {dayTypeStyle.text}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight pt-1">
              Month {data.meta.monthNumber} · Week {data.meta.weekNumber} Focus
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              One step at a time. Follow today’s blocks and keep your streak alive.
            </p>
          </div>

          {/* Streak Pill */}
          <div className="flex items-center gap-3 self-start sm:self-center rounded-2xl border border-orange-200/80 dark:border-orange-500/25 bg-orange-50/70 dark:bg-orange-500/10 px-4 py-3">
            <Flame className="h-6 w-6 text-orange-500 shrink-0" />
            <div>
              <div className="text-lg font-bold leading-none text-orange-700 dark:text-orange-300">
                {data.meta.currentStreak} day{data.meta.currentStreak === 1 ? "" : "s"}
              </div>
              <div className="text-[11px] text-orange-600/80 dark:text-orange-400/80 mt-0.5">
                Best streak: {data.meta.longestStreak}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-600 dark:text-slate-300">
              Today’s progress: <strong className="text-slate-900 dark:text-white">{completedTasks}/{totalTasks}</strong> tasks ({completionPct}%)
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {remainingMin > 0 ? `~${remainingMin} min remaining` : "All blocks done!"}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Contextual Banners */}
      {data.meta.isExamModeActive && (
        <div className="rounded-xl border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          <GraduationCap className="h-4 w-4 shrink-0" />
          <span>
            <strong>{data.meta.activeExamLabel ?? "Exam Mode"} active:</strong> Today’s plan is trimmed to ~2 hours (1 DSA, 30m AI/ML, 15m English) so you can focus on college exams without losing momentum.
          </span>
        </div>
      )}

      {hasCarryOver && (
        <div className="rounded-xl border border-sky-300/60 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-500/10 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-sky-800 dark:text-sky-200">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>
            <strong>Gentle catch-up plan:</strong> Up to 2 high-priority tasks from your last missed day were brought forward cleanly—no backlog pile-up.
          </span>
        </div>
      )}

      {bannerMsg && (
        <div className="rounded-xl border border-emerald-300/60 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
          {bannerMsg}
        </div>
      )}

      {/* Task Blocks */}
      <div className="space-y-4">
        {groupedBlocks.map((group, idx) => (
          <BlockCard
            key={group.block}
            block={group.block}
            index={idx}
            tasks={group.tasks}
            onToggleTask={handleToggleTask}
            onUpdateDsa={handleUpdateDsa}
          />
        ))}
      </div>

      {/* Mark Day Complete Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0e1526] p-5 shadow-sm">
        {data.plan.isCompleted ? (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-base text-emerald-700 dark:text-emerald-300">
                  Day {data.meta.dayNumber} Completed
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Difficulty rated <strong>{data.plan.reflectionRating ?? "-"}/5</strong>
                  {data.plan.reflectionNote ? ` — “${data.plan.reflectionNote}”` : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReflectionOpen(true)}
              className="self-start sm:self-center px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Edit Reflection
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-semibold text-base flex items-center gap-2">
                <Award className="h-4 w-4 text-indigo-500" />
                Ready to wrap up today?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Log a quick 1–5 difficulty rating and 1-line reflection to lock in your streak.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReflectionOpen(true)}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              Mark Day Complete
            </button>
          </div>
        )}
      </section>

      {/* Desktop Keyboard Shortcuts Footer */}
      <div className="hidden md:flex items-center justify-between text-xs text-slate-400 px-1">
        <button
          type="button"
          onClick={() => setShowShortcuts((s) => !s)}
          className="inline-flex items-center gap-1.5 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <Keyboard className="h-3.5 w-3.5" />
          Keyboard shortcuts (?)
        </button>
        {showShortcuts && (
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">1</kbd>–
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">5</kbd> jump to block ·{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">c</kbd> complete day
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
