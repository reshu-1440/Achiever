import { prisma } from "@/lib/prisma";
import {
  addDays,
  computePlanDayNumber,
  getDayOfWeek,
  getTodayLocalDate,
} from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import {
  computeHoursByArea,
  computeWeeklyCompletionPct,
  PlanTaskSummary,
} from "@/lib/stats/progressStats";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { ConfidenceEntry } from "@/components/english/EnglishTrackerClient";

export const dynamic = "force-dynamic";

function getWeekStart(dateStr: string): string {
  const dow = getDayOfWeek(dateStr);
  const offset = dow === 0 ? -6 : 1 - dow;
  return addDays(dateStr, offset);
}

export default async function DashboardPage() {
  const today = getTodayLocalDate();
  const weekStart = getWeekStart(today);
  const weekEnd = addDays(weekStart, 6);

  const [settings, plans, dsaProblems, projects, applications, englishProfile, reviews] =
    await Promise.all([
      getOrCreateSettings(),
      prisma.dailyPlan.findMany({
        include: { tasks: { select: { block: true, timeBudgetMin: true, isCompleted: true } } },
      }),
      prisma.dsaProblem.findMany({ select: { difficulty: true, status: true } }),
      prisma.project.findMany({ select: { status: true } }),
      prisma.internshipApplication.findMany({ select: { stage: true } }),
      prisma.englishProfile.findUnique({ where: { id: 1 } }),
      prisma.weeklyReview.findMany({ orderBy: [{ weekStartDate: "desc" }] }),
    ]);

  const flatTasks: PlanTaskSummary[] = plans.flatMap((p) =>
    p.tasks.map((t) => ({
      block: t.block,
      timeBudgetMin: t.timeBudgetMin,
      isCompleted: t.isCompleted,
      date: p.date,
    }))
  );

  const weeklyCompletion = computeWeeklyCompletionPct(flatTasks, weekStart, weekEnd);
  const areaHours = computeHoursByArea(flatTasks);

  const solvedDsa = dsaProblems.filter((p) => p.status !== "TODO");
  const dsaStats = {
    totalSolved: solvedDsa.length,
    easy: solvedDsa.filter((p) => p.difficulty === "Easy").length,
    medium: solvedDsa.filter((p) => p.difficulty === "Medium").length,
    hard: solvedDsa.filter((p) => p.difficulty === "Hard").length,
  };

  const projectsStats = {
    completed: projects.filter((p) => p.status === "COMPLETED").length,
    total: projects.length,
  };

  const appsStats = {
    sent: applications.filter((a) => a.stage !== "WISHLIST").length,
    interviews: applications.filter((a) => a.stage === "INTERVIEW").length,
    offers: applications.filter((a) => a.stage === "OFFER").length,
    weeklyTarget: settings.weeklyAppTarget,
  };

  let englishTrend: ConfidenceEntry[] = [];
  if (englishProfile?.weeklyConfidenceJson) {
    try {
      englishTrend = JSON.parse(englishProfile.weeklyConfidenceJson) as ConfidenceEntry[];
    } catch {
      englishTrend = [];
    }
  }

  const dayNumber = computePlanDayNumber(settings.startDate, today);
  const weekNumber = Math.min(26, Math.max(1, Math.ceil(dayNumber / 7)));
  const monthNumber = Math.min(6, Math.max(1, Math.ceil(weekNumber / 4.33)));

  return (
    <DashboardClient
      dayNumber={dayNumber}
      totalDays={settings.planDays}
      monthNumber={monthNumber}
      weekNumber={weekNumber}
      isSunday={getDayOfWeek(today) === 0}
      currentWeekStart={weekStart}
      currentStreak={settings.currentStreak}
      longestStreak={settings.longestStreak}
      weeklyCompletion={weeklyCompletion}
      areaHours={areaHours}
      dsaStats={dsaStats}
      projectsStats={projectsStats}
      appsStats={appsStats}
      englishTrend={englishTrend}
      initialReviews={reviews}
    />
  );
}
