import { addDays, diffDays } from "@/lib/date";
import { ExamRange, findActiveExamRange } from "@/lib/planner/generator";

/**
 * Adaptive load logic (Section 3.13):
 * - If the user rates difficulty 5 twice in a row -> return -1 (lighten tomorrow's load).
 * - If the user rates difficulty 1 or 2 -> return +1 (add 1 bonus DSA problem tomorrow).
 * - Otherwise -> return 0 (standard load).
 */
export function computeNextDayLoadAdjustment(
  recentRatings: Array<number | null | undefined>
): -1 | 0 | 1 {
  const valid = recentRatings.filter((r): r is number => typeof r === "number");
  if (valid.length === 0) return 0;

  const latest = valid[0];
  const previous = valid[1];

  if (latest === 5 && previous === 5) {
    return -1;
  }
  if (latest >= 1 && latest <= 2) {
    return 1;
  }
  return 0;
}

/**
 * Returns true if every skipped calendar day strictly between `lastCompletedDate`
 * and `completedDate` falls inside at least one configured exam range.
 */
export function didExamProtectGap(
  lastCompletedDate: string,
  completedDate: string,
  examRanges: ExamRange[]
): boolean {
  if (examRanges.length === 0) return false;
  const gapDays = diffDays(lastCompletedDate, completedDate) - 1;
  if (gapDays <= 0 || gapDays > 60) return false;

  for (let offset = 1; offset <= gapDays; offset++) {
    const skippedDate = addDays(lastCompletedDate, offset);
    if (!findActiveExamRange(skippedDate, examRanges)) {
      return false;
    }
  }
  return true;
}

/**
 * Updates consecutive daily streak when marking a day complete.
 * Completing the same day twice is idempotent and preserves the current streak.
 * If `freezeStreakOnExam` is enabled and all skipped gap days were inside an
 * active exam range, the streak continues instead of resetting to 1.
 */
export function computeUpdatedStreak(params: {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  completedDate: string;
  yesterdayDate: string;
  freezeStreakOnExam?: boolean;
  examRanges?: ExamRange[];
}): {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
} {
  const {
    currentStreak,
    longestStreak,
    lastCompletedDate,
    completedDate,
    yesterdayDate,
    freezeStreakOnExam = false,
    examRanges = [],
  } = params;

  if (lastCompletedDate === completedDate) {
    return {
      currentStreak,
      longestStreak,
      lastCompletedDate,
    };
  }

  const isConsecutive = lastCompletedDate === yesterdayDate;
  const isExamProtected =
    !isConsecutive &&
    lastCompletedDate !== null &&
    freezeStreakOnExam &&
    didExamProtectGap(lastCompletedDate, completedDate, examRanges);

  const nextStreak = isConsecutive || isExamProtected ? currentStreak + 1 : 1;
  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(longestStreak, nextStreak),
    lastCompletedDate: completedDate,
  };
}
