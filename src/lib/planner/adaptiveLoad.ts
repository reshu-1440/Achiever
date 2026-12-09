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
 * Updates consecutive daily streak when marking a day complete.
 * Completing the same day twice is idempotent and preserves the current streak.
 */
export function computeUpdatedStreak(params: {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  completedDate: string;
  yesterdayDate: string;
}): {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
} {
  const { currentStreak, longestStreak, lastCompletedDate, completedDate, yesterdayDate } = params;

  if (lastCompletedDate === completedDate) {
    return {
      currentStreak,
      longestStreak,
      lastCompletedDate,
    };
  }

  const nextStreak = lastCompletedDate === yesterdayDate ? currentStreak + 1 : 1;
  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(longestStreak, nextStreak),
    lastCompletedDate: completedDate,
  };
}
