"use client";

import React, { useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Flame,
  FolderGit2,
  History,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import {
  AreaHoursItem,
  SIX_MONTH_MILESTONES,
} from "@/lib/stats/progressStats";
import { ConfidenceEntry } from "@/components/english/EnglishTrackerClient";

export interface WeeklyReviewDTO {
  id: number;
  weekStartDate: string;
  wentWell: string;
  wasHard: string;
  toChange: string;
}

interface DashboardClientProps {
  dayNumber: number;
  totalDays: number;
  monthNumber: number;
  weekNumber: number;
  isSunday: boolean;
  currentWeekStart: string;
  currentStreak: number;
  longestStreak: number;
  weeklyCompletion: { completed: number; total: number; pct: number };
  areaHours: AreaHoursItem[];
  dsaStats: { totalSolved: number; easy: number; medium: number; hard: number };
  projectsStats: { completed: number; total: number };
  appsStats: { sent: number; interviews: number; offers: number; weeklyTarget: number };
  englishTrend: ConfidenceEntry[];
  initialReviews: WeeklyReviewDTO[];
}

export function DashboardClient({
  dayNumber,
  totalDays,
  monthNumber,
  weekNumber,
  isSunday,
  currentWeekStart,
  currentStreak,
  longestStreak,
  weeklyCompletion,
  areaHours,
  dsaStats,
  projectsStats,
  appsStats,
  englishTrend,
  initialReviews,
}: DashboardClientProps) {
  const [reviews, setReviews] = useState<WeeklyReviewDTO[]>(initialReviews);

  const currentReview = reviews.find((r) => r.weekStartDate === currentWeekStart) ?? null;
  const previousReview =
    reviews.find((r) => r.weekStartDate < currentWeekStart) ?? null;

  const [wentWell, setWentWell] = useState(currentReview?.wentWell ?? "");
  const [wasHard, setWasHard] = useState(currentReview?.wasHard ?? "");
  const [toChange, setToChange] = useState(currentReview?.toChange ?? "");
  const [savingReview, setSavingReview] = useState(false);
  const [reviewSavedMsg, setReviewSavedMsg] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const maxAreaMinutes = Math.max(60, ...areaHours.map((a) => a.minutes));
  const totalHoursStudied = areaHours
    .reduce((sum, a) => sum + a.minutes / 60, 0)
    .toFixed(1);

  async function handleSaveReview(e: React.FormEvent) {
    e.preventDefault();
    if (savingReview) return;
    setSavingReview(true);
    setReviewError(null);
    setReviewSavedMsg(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekStartDate: currentWeekStart,
          wentWell,
          wasHard,
          toChange,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setReviewError(err.error ?? "Failed to save weekly review");
        return;
      }
      const { review } = (await res.json()) as { review: WeeklyReviewDTO };
      setReviews((prev) => {
        const others = prev.filter((r) => r.weekStartDate !== review.weekStartDate);
        return [review, ...others].sort((a, b) =>
          b.weekStartDate.localeCompare(a.weekStartDate)
        );
      });
      setReviewSavedMsg("Weekly review saved! It will be surfaced for you next Sunday.");
    } finally {
      setSavingReview(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-border">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
            Progress & Weekly Review
          </h1>
          <p className="text-[14px] text-text-2 mt-1">
            Month {monthNumber} · Week {weekNumber} · Day {dayNumber} of {totalDays}
          </p>
        </div>
        <div className="font-mono text-xs px-3 py-1.5 rounded-[6px] border border-border bg-surface text-text-2">
          Total logged study: {totalHoursStudied} hrs
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard
          icon={Flame}
          label="Streak"
          value={`${currentStreak}d`}
          sub={`Best: ${longestStreak}d`}
        />
        <KpiCard
          icon={CheckCircle2}
          label="This Week"
          value={`${weeklyCompletion.pct}%`}
          sub={`${weeklyCompletion.completed}/${weeklyCompletion.total} tasks`}
        />
        <KpiCard
          icon={Code2}
          label="DSA Solved"
          value={`${dsaStats.totalSolved}`}
          sub={`E:${dsaStats.easy} · M:${dsaStats.medium} · H:${dsaStats.hard}`}
        />
        <KpiCard
          icon={FolderGit2}
          label="Projects Done"
          value={`${projectsStats.completed}/${projectsStats.total}`}
          sub="Portfolio builds"
        />
        <KpiCard
          icon={Briefcase}
          label="Applications"
          value={`${appsStats.sent}`}
          sub={`${appsStats.interviews} interviews · ${appsStats.offers} offers`}
        />
      </div>

      {/* Hours Studied by Area + English Score Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-text">Hours Studied per Area</h2>
            <span className="font-mono text-xs text-text-3">From completed tasks</span>
          </div>
          <div className="space-y-3">
            {areaHours.map((area) => (
              <div key={area.block} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text">{area.label}</span>
                  <span className="font-mono text-text-2">
                    {area.hours} hrs ({area.minutes}m)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{
                      width: `${Math.round((area.minutes / maxAreaMinutes) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[8px] border border-border bg-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-text">
                English Confidence Trend (1–5)
              </h2>
            </div>
            <span className="font-mono text-xs text-text-3">Weekly rating</span>
          </div>

          {englishTrend.length === 0 ? (
            <div className="py-10 text-center text-xs text-text-3 border border-dashed border-border rounded-[6px]">
              Log your weekly 1–5 speaking confidence score on the English page to see the trend.
            </div>
          ) : (
            <div className="flex items-end gap-3 h-36 pt-4">
              {englishTrend.slice(-10).map((entry) => (
                <div
                  key={entry.weekStart}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="font-mono text-xs font-semibold text-text">
                    {entry.rating}
                  </span>
                  <div
                    className="w-full max-w-[32px] rounded-t-[4px] bg-accent"
                    style={{ height: `${(entry.rating / 5) * 100}%` }}
                  />
                  <span className="font-mono text-[10px] text-text-3">
                    {entry.weekStart.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 6-Month Timeline with Current Position */}
      <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-accent" strokeWidth={1.75} />
            <h2 className="font-serif text-xl font-medium text-text">
              6-Month Internship Roadmap
            </h2>
          </div>
          <span className="font-mono text-xs text-accent">
            Currently in Month {monthNumber} ({Math.min(100, Math.round((dayNumber / totalDays) * 100))}% elapsed)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SIX_MONTH_MILESTONES.map((m) => {
            const isCurrent = m.month === monthNumber;
            const isPast = m.month < monthNumber;
            return (
              <div
                key={m.month}
                className={`rounded-[6px] border p-3.5 space-y-1.5 ${
                  isCurrent
                    ? "border-accent bg-accent-soft/50"
                    : isPast
                      ? "border-border bg-surface-2/60 opacity-85"
                      : "border-border bg-surface-2/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-text">
                    Month {m.month} · {m.period}
                  </span>
                  {isCurrent && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-accent text-white dark:text-[#141413]">
                      YOU ARE HERE
                    </span>
                  )}
                  {isPast && (
                    <span className="font-mono text-[10px] text-easy">Done</span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-text-2">{m.focus}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sunday Weekly Review + Previous Week Callback */}
      <section id="weekly-review" className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <h2 className="font-serif text-xl font-medium text-text">
                Sunday Weekly Review
              </h2>
            </div>
            <span className="font-mono text-xs px-2 py-0.5 rounded-[4px] bg-surface-2 border border-border text-text-2">
              Week of {currentWeekStart} {isSunday ? "· Today is Sunday" : ""}
            </span>
          </div>

          {reviewError && (
            <div className="rounded-[6px] border border-hard/40 bg-hard/10 px-3 py-2 text-xs text-hard">
              {reviewError}
            </div>
          )}
          {reviewSavedMsg && (
            <div className="rounded-[6px] border border-accent/40 bg-accent-soft px-3 py-2 text-xs text-accent">
              {reviewSavedMsg}
            </div>
          )}

          <form onSubmit={handleSaveReview} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-text-2 mb-1">
                1. What went well this week?
              </label>
              <textarea
                rows={2}
                required
                value={wentWell}
                onChange={(e) => setWentWell(e.target.value)}
                placeholder="e.g. Solved hashing problems cleanly; stayed consistent with 2-min speaking..."
                className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-2 mb-1">
                2. What was hard?
              </label>
              <textarea
                rows={2}
                required
                value={wasHard}
                onChange={(e) => setWasHard(e.target.value)}
                placeholder="e.g. Two Pointers edge cases took >40 mins; felt tired after college labs..."
                className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-2 mb-1">
                3. What will I change next week?
              </label>
              <textarea
                rows={2}
                required
                value={toChange}
                onChange={(e) => setToChange(e.target.value)}
                placeholder="e.g. Start DSA before 7 PM while energy is high; dry-run on paper first..."
                className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingReview}
              className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-sm font-medium hover:opacity-90"
            >
              {savingReview
                ? "Saving..."
                : currentReview
                  ? "Update Weekly Review"
                  : "Save Weekly Review"}
            </button>
          </form>
        </div>

        {/* Last Sunday Callback ("Show it back to me next Sunday") */}
        <div className="lg:col-span-2 rounded-[8px] border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-streak" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-text">
              Last Week&apos;s Note to Yourself
            </h2>
          </div>

          {!previousReview ? (
            <div className="rounded-[6px] border border-dashed border-border p-4 text-xs text-text-3 leading-relaxed">
              Once you complete your first weekly review, your reflection from last Sunday will appear right here so you can check if your changes worked.
            </div>
          ) : (
            <div className="space-y-3 rounded-[6px] border border-border bg-surface-2/60 p-4 text-xs">
              <div className="font-mono text-[11px] text-text-3">
                Week of {previousReview.weekStartDate}
              </div>
              <div>
                <div className="font-semibold text-easy">Went well</div>
                <p className="text-text-2 mt-0.5">{previousReview.wentWell}</p>
              </div>
              <div>
                <div className="font-semibold text-medium">Was hard</div>
                <p className="text-text-2 mt-0.5">{previousReview.wasHard}</p>
              </div>
              <div>
                <div className="font-semibold text-accent">Planned change</div>
                <p className="text-text mt-0.5 font-medium">{previousReview.toChange}</p>
              </div>
            </div>
          )}

          {reviews.length > 1 && (
            <div className="pt-2 border-t border-border space-y-1.5">
              <div className="text-xs font-medium text-text-3">All Past Reviews ({reviews.length})</div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {reviews.map((r) => (
                  <div key={r.id} className="text-[11px] text-text-2 flex justify-between gap-2">
                    <span className="font-mono text-text-3 shrink-0">{r.weekStartDate}</span>
                    <span className="truncate">{r.toChange}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-[8px] border border-border bg-surface p-4 space-y-1">
      <div className="flex items-center gap-1.5 text-xs text-text-2">
        <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
        <span>{label}</span>
      </div>
      <div className="font-mono text-2xl font-semibold text-text">{value}</div>
      <div className="font-mono text-[11px] text-text-3 truncate">{sub}</div>
    </div>
  );
}
