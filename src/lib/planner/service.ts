import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  addDays,
  computePlanDayNumber,
  getTodayLocalDate,
} from "@/lib/date";
import {
  buildPlanBlueprint,
  ExamRange,
  findActiveExamRange,
  RoadmapDayData,
  RoadmapWeekTemplateData,
} from "@/lib/planner/generator";
import {
  computeNextDayLoadAdjustment,
  computeUpdatedStreak,
} from "@/lib/planner/adaptiveLoad";
import { computeNextRevisit, DsaSolveStatus } from "@/lib/planner/spacedRepetition";

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Deduplicate AppSettings lookups within the same server request (layout + page)
// and avoid write-locking `upsert` on every read.
export const getOrCreateSettings = cache(async () => {
  const existing = await prisma.appSettings.findUnique({ where: { id: 1 } });
  if (existing) return existing;

  return prisma.appSettings.create({
    data: {
      id: 1,
      startDate: "2026-12-09",
      planDays: 180,
      theme: "dark",
      lightMode: false,
      examRangesJson: "[]",
      reminderTime: "18:00",
      reminderEnabled: false,
      weeklyAppTarget: 5,
    },
  });
});

/**
 * Loads or generates the DailyPlan for `targetDate` (defaults to local today).
 * Pass `settingsOverride` after mutating AppSettings within the same request to bypass React.cache.
 */
export async function getOrCreateDailyPlan(
  targetDate?: string,
  settingsOverride?: Awaited<ReturnType<typeof getOrCreateSettings>>
) {
  const today = getTodayLocalDate();
  const date = targetDate ?? today;

  // Fetch settings, existing plan, and latest weekly review in a single parallel batch
  const [settings, existingPlan, latestReview] = await Promise.all([
    settingsOverride ? Promise.resolve(settingsOverride) : getOrCreateSettings(),
    prisma.dailyPlan.findUnique({
      where: { date },
      include: {
        tasks: {
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.weeklyReview.findFirst({
      where: { weekStartDate: { lt: date } },
      orderBy: { weekStartDate: "desc" },
      select: { weekStartDate: true, toChange: true },
    }),
  ]);

  const examRanges = safeJsonParse<ExamRange[]>(settings.examRangesJson, []);
  const activeExam = findActiveExamRange(date, examRanges);
  const isExamModeActive = settings.lightMode || activeExam !== null;

  let plan = existingPlan;

  const dayNumber = computePlanDayNumber(settings.startDate, date);
  const weekNumber = Math.min(26, Math.max(1, Math.ceil(dayNumber / 7)));
  const monthNumber = Math.min(6, Math.max(1, Math.ceil(weekNumber / 4.33)));

  if (!plan) {
    // Determine adaptive load from the most recent 2 completed days
    const recentCompleted = await prisma.dailyPlan.findMany({
      where: { isCompleted: true, date: { lt: date } },
      orderBy: { date: "desc" },
      take: 2,
      select: { reflectionRating: true },
    });
    const loadAdjustment = computeNextDayLoadAdjustment(
      recentCompleted.map((r) => r.reflectionRating)
    );

    // Fetch Day 1-28 explicit roadmap or Week 5-26 template
    const rawRoadmapDay = await prisma.roadmapDay.findUnique({
      where: { dayNumber },
    });
    const rawWeekTemplate = await prisma.roadmapWeekTemplate.findUnique({
      where: { weekNumber },
    });

    const roadmapDay: RoadmapDayData | null = rawRoadmapDay
      ? {
          dayNumber: rawRoadmapDay.dayNumber,
          weekNumber: rawRoadmapDay.weekNumber,
          monthNumber: rawRoadmapDay.monthNumber,
          dsaTasks: safeJsonParse(rawRoadmapDay.dsaTasksJson, []),
          aimlTasks: safeJsonParse(rawRoadmapDay.aimlTasksJson, []),
          careerTask: safeJsonParse(rawRoadmapDay.careerTaskJson, {
            title: "Project & Career Progress",
            description: "Spend 45 minutes on projects, GitHub, or resume.",
          }),
          englishTopic: rawRoadmapDay.englishTopic,
        }
      : null;

    const weekTemplate: RoadmapWeekTemplateData | null = rawWeekTemplate
      ? {
          weekNumber: rawWeekTemplate.weekNumber,
          monthNumber: rawWeekTemplate.monthNumber,
          dsaTopic: rawWeekTemplate.dsaTopic,
          dsaProblems: safeJsonParse(rawWeekTemplate.dsaProblemsJson, []),
          aimlFocus: rawWeekTemplate.aimlFocus,
          careerFocus: rawWeekTemplate.careerFocus,
          englishFocus: rawWeekTemplate.englishFocus,
        }
      : null;

    // Pull due spaced-repetition DSA problems (revisitOn <= date) & weak topics
    const [revisitProblems, weakRows] = await Promise.all([
      prisma.dsaProblem.findMany({
        where: {
          revisitOn: { lte: date },
        },
        orderBy: [{ revisitOn: "asc" }, { id: "asc" }],
        take: 3,
      }),
      prisma.dsaProblem.findMany({
        where: { status: { in: ["NEEDED_HINT", "COULDNT_SOLVE"] } },
        select: { topic: true },
      }),
    ]);
    const weakTopics = Array.from(new Set(weakRows.map((w) => w.topic)));

    // Gentle missed-day carry-over:
    // 1) Check the most recent uncompleted DailyPlan before today
    // 2) If yesterday (>= startDate) had no plan generated at all (user skipped opening the app),
    //    surface up to 2 key tasks from yesterday's roadmap as a gentle catch-up.
    const yesterday = addDays(date, -1);
    const yesterdayPlan = await prisma.dailyPlan.findUnique({
      where: { date: yesterday },
      select: { id: true, isCompleted: true },
    });

    const lastMissedPlan = await prisma.dailyPlan.findFirst({
      where: {
        date: { lt: date },
        isCompleted: false,
      },
      orderBy: { date: "desc" },
      include: {
        tasks: {
          where: {
            isCompleted: false,
            isMandatory: true,
            isCarriedOver: false, // prevent endless cascading chains
          },
          orderBy: { sortOrder: "asc" },
          take: 2,
        },
      },
    });

    let carryOverTasks =
      lastMissedPlan?.tasks.map((t) => ({
        block: t.block as "DSA" | "AI_ML" | "PROJECTS_CAREER" | "ENGLISH" | "REVISION",
        title: t.title,
        description: t.description,
        link: t.link,
        timeBudgetMin: t.timeBudgetMin,
        carriedFromDate: lastMissedPlan.date,
        metadataJson: t.metadataJson,
      })) ?? [];

    if (carryOverTasks.length === 0 && !yesterdayPlan && yesterday >= settings.startDate) {
      const yDayNum = computePlanDayNumber(settings.startDate, yesterday);
      const yRoadmap = await prisma.roadmapDay.findUnique({
        where: { dayNumber: yDayNum },
      });
      if (yRoadmap) {
        const yDsa = safeJsonParse<Array<{ leetcodeNum: number; title: string; link: string; topic: string; difficulty: string }>>(
          yRoadmap.dsaTasksJson,
          []
        );
        const yAiml = safeJsonParse<Array<{ kind: string; title: string; description: string }>>(
          yRoadmap.aimlTasksJson,
          []
        );
        if (yDsa[0]) {
          carryOverTasks.push({
            block: "DSA",
            title: `#${yDsa[0].leetcodeNum} ${yDsa[0].title}`,
            description: `${yDsa[0].topic} · ${yDsa[0].difficulty}`,
            link: yDsa[0].link,
            timeBudgetMin: 45,
            carriedFromDate: yesterday,
            metadataJson: JSON.stringify({
              leetcodeNum: yDsa[0].leetcodeNum,
              rawTitle: yDsa[0].title,
              topic: yDsa[0].topic,
              difficulty: yDsa[0].difficulty,
            }),
          });
        }
        if (yAiml[0]) {
          carryOverTasks.push({
            block: "AI_ML",
            title: `${yAiml[0].kind === "LEARN" ? "Learn" : "Code"}: ${yAiml[0].title}`,
            description: yAiml[0].description,
            link: null,
            timeBudgetMin: 30,
            carriedFromDate: yesterday,
            metadataJson: JSON.stringify({ kind: yAiml[0].kind }),
          });
        }
        carryOverTasks = carryOverTasks.slice(0, 2);
      }
    }

    // Bonus problem from week template if loadAdjustment === +1 (prefer weak topics)
    let bonusProblem = null;
    if (loadAdjustment === 1 && weekTemplate && weekTemplate.dsaProblems.length > 0) {
      const weakMatch = weekTemplate.dsaProblems.find((p) => weakTopics.includes(p.topic));
      bonusProblem =
        weakMatch ?? weekTemplate.dsaProblems[(dayNumber + 2) % weekTemplate.dsaProblems.length];
    }

    const blueprint = buildPlanBlueprint({
      date,
      startDate: settings.startDate,
      lightMode: settings.lightMode,
      fullWeekendMode: settings.fullWeekendMode,
      examRanges,
      loadAdjustment,
      roadmapDay,
      weekTemplate,
      revisitProblems,
      weakTopics,
      carryOverTasks,
      bonusProblem,
    });

    plan = await prisma.dailyPlan.create({
      data: {
        date: blueprint.date,
        dayNumber: blueprint.dayNumber,
        dayType: blueprint.dayType,
        loadAdjustment: blueprint.loadAdjustment,
        tasks: {
          create: blueprint.tasks.map((t) => ({
            block: t.block,
            title: t.title,
            description: t.description,
            link: t.link,
            timeBudgetMin: t.timeBudgetMin,
            sortOrder: t.sortOrder,
            isMandatory: t.isMandatory,
            isCarriedOver: t.isCarriedOver,
            carriedFromDate: t.carriedFromDate,
            metadataJson: t.metadataJson,
          })),
        },
      },
      include: {
        tasks: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  }

  return {
    plan,
    meta: {
      dayNumber,
      totalDays: settings.planDays,
      weekNumber,
      monthNumber,
      isExamModeActive,
      activeExamLabel: activeExam?.label ?? (settings.lightMode ? "Exam / Light Mode" : null),
      currentStreak: settings.currentStreak,
      longestStreak: settings.longestStreak,
      lastCompletedDate: settings.lastCompletedDate,
      theme: settings.theme,
      hasGeminiKey: Boolean(settings.geminiApiKey),
      today,
      fullWeekendMode: settings.fullWeekendMode,
      lastWeeklyReview: latestReview,
    },
  };
}

/**
 * Updates a single task's completion checkbox, DSA status, and/or 2-line pattern note.
 * Also syncs the corresponding DsaProblem record and schedules spaced repetition.
 */
export async function updateDailyTask(params: {
  taskId: number;
  isCompleted?: boolean;
  dsaStatus?: "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE";
  dsaPatternNote?: string;
}) {
  const existing = await prisma.dailyTask.findUnique({
    where: { id: params.taskId },
    include: { dailyPlan: true },
  });

  if (!existing) {
    throw new Error("Task not found");
  }

  const meta = safeJsonParse<{
    leetcodeNum?: number | null;
    rawTitle?: string;
    topic?: string;
    difficulty?: string;
    dsaProblemId?: number;
    isNonProblem?: boolean;
    isContest?: boolean;
  }>(existing.metadataJson, {});

  // If user selected a DSA outcome (Solved / Needed hint / Couldn't solve), mark task complete too
  const nextCompleted =
    params.isCompleted !== undefined
      ? params.isCompleted
      : params.dsaStatus !== undefined
        ? true
        : existing.isCompleted;

  const updatedTask = await prisma.dailyTask.update({
    where: { id: params.taskId },
    data: {
      isCompleted: nextCompleted,
      dsaStatus: params.dsaStatus ?? existing.dsaStatus,
      dsaPatternNote: params.dsaPatternNote ?? existing.dsaPatternNote,
    },
  });

  // Sync with DsaProblem tracker when this task represents a LeetCode problem
  const isDsaProblemTask =
    (existing.block === "DSA" || existing.block === "REVISION") &&
    !meta.isNonProblem &&
    !meta.isContest &&
    (params.dsaStatus !== undefined || params.dsaPatternNote !== undefined);

  if (isDsaProblemTask) {
    const statusToSave: DsaSolveStatus =
      params.dsaStatus ?? (existing.dsaStatus as DsaSolveStatus | null) ?? "SOLVED";
    const noteToSave = params.dsaPatternNote ?? existing.dsaPatternNote ?? undefined;

    let problem = meta.dsaProblemId
      ? await prisma.dsaProblem.findUnique({ where: { id: meta.dsaProblemId } })
      : meta.leetcodeNum
        ? await prisma.dsaProblem.findFirst({ where: { leetcodeNum: meta.leetcodeNum } })
        : null;

    if (!problem) {
      const cleanTitle = meta.rawTitle ?? existing.title.replace(/^#\d+\s+/, "");
      const schedule = computeNextRevisit(statusToSave, 0, existing.dailyPlan.date);
      problem = await prisma.dsaProblem.create({
        data: {
          leetcodeNum: meta.leetcodeNum ?? null,
          title: cleanTitle,
          link: existing.link,
          topic: meta.topic ?? "Arrays",
          difficulty: meta.difficulty ?? "Medium",
          status: statusToSave,
          attempts: 1,
          patternNote: noteToSave ?? null,
          solvedDate: existing.dailyPlan.date,
          revisitOn: schedule.revisitOn,
          revisitStage: schedule.revisitStage,
          isPreloaded: false,
        },
      });
    } else {
      const shouldSchedule = params.dsaStatus !== undefined;
      const schedule = shouldSchedule
        ? computeNextRevisit(statusToSave, problem.revisitStage, existing.dailyPlan.date)
        : { revisitOn: problem.revisitOn, revisitStage: problem.revisitStage };

      problem = await prisma.dsaProblem.update({
        where: { id: problem.id },
        data: {
          status: params.dsaStatus ?? problem.status,
          attempts: params.dsaStatus !== undefined ? problem.attempts + 1 : problem.attempts,
          patternNote: noteToSave !== undefined ? noteToSave : problem.patternNote,
          solvedDate: existing.dailyPlan.date,
          revisitOn: schedule.revisitOn,
          revisitStage: schedule.revisitStage,
        },
      });
    }
  }

  return updatedTask;
}

/**
 * Marks a day complete, saves reflection (1-5 rating + note), updates streak,
 * and calculates adaptive load for tomorrow.
 */
export async function completeDayWithReflection(params: {
  date: string;
  rating: number;
  note: string;
}) {
  const { date, rating, note } = params;
  const settings = await getOrCreateSettings();

  const plan = await prisma.dailyPlan.findUnique({
    where: { date },
  });
  if (!plan) {
    throw new Error("Daily plan not found for date " + date);
  }

  const updatedPlan = await prisma.dailyPlan.update({
    where: { date },
    data: {
      isCompleted: true,
      completedAt: new Date(),
      reflectionRating: rating,
      reflectionNote: note.trim() || null,
    },
    include: {
      tasks: { orderBy: { sortOrder: "asc" } },
    },
  });

  const yesterday = addDays(date, -1);
  const examRanges = safeJsonParse<ExamRange[]>(settings.examRangesJson, []);
  const streak = computeUpdatedStreak({
    currentStreak: settings.currentStreak,
    longestStreak: settings.longestStreak,
    lastCompletedDate: settings.lastCompletedDate,
    completedDate: date,
    yesterdayDate: yesterday,
    freezeStreakOnExam: settings.freezeStreakOnExam,
    examRanges,
  });

  const updatedSettings = await prisma.appSettings.update({
    where: { id: 1 },
    data: {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastCompletedDate: streak.lastCompletedDate,
    },
  });

  // Compute adaptive load hint from the last 2 completed days
  const recentCompleted = await prisma.dailyPlan.findMany({
    where: { isCompleted: true },
    orderBy: { date: "desc" },
    take: 2,
    select: { reflectionRating: true },
  });
  const nextLoadAdjustment = computeNextDayLoadAdjustment(
    recentCompleted.map((r) => r.reflectionRating)
  );

  return {
    plan: updatedPlan,
    streak: {
      currentStreak: updatedSettings.currentStreak,
      longestStreak: updatedSettings.longestStreak,
    },
    nextLoadAdjustment,
  };
}

/**
 * Dismisses a gentle catch-up task without guilt.
 * Only carried-over tasks can be dismissed via this helper.
 */
export async function dismissCarryOverTask(taskId: number) {
  const existing = await prisma.dailyTask.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new Error("Task not found");
  }
  if (!existing.isCarriedOver) {
    throw new Error("Only catch-up tasks can be dismissed");
  }
  await prisma.dailyTask.delete({ where: { id: taskId } });
  return { dismissedId: taskId };
}
