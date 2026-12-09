import { addDays } from "@/lib/date";

export type DsaSolveStatus = "TODO" | "SOLVED" | "NEEDED_HINT" | "COULDNT_SOLVE";

// Spaced repetition intervals in days: Stage 1 -> +1d, Stage 2 -> +3d, Stage 3 -> +7d, Stage 4 -> +21d
export const SPACED_REPETITION_DAYS = [1, 3, 7, 21] as const;

export interface RevisitScheduleResult {
  revisitStage: number;
  revisitOn: string | null;
}

/**
 * Computes the next spaced-repetition revisit date for a DSA problem.
 *
 * Rules:
 * - COULDNT_SOLVE -> reset to Stage 1 (+1 day) so it appears in tomorrow's Revision block.
 * - NEEDED_HINT   -> Stage 1 (+1 day) on first try, or Stage 2 (+3 days) if already in review.
 * - SOLVED        -> If first clean solve (stage 0), schedule Stage 3 (+7 days) to lock it in.
 *                    If already in review (stages 1..3), advance to the next interval.
 *                    Once Stage 4 (+21 days) is solved cleanly, mark mastered (revisitOn = null).
 */
export function computeNextRevisit(
  status: DsaSolveStatus,
  currentStage: number,
  referenceDate: string
): RevisitScheduleResult {
  if (status === "TODO") {
    return { revisitStage: currentStage, revisitOn: null };
  }

  if (status === "COULDNT_SOLVE") {
    return {
      revisitStage: 1,
      revisitOn: addDays(referenceDate, SPACED_REPETITION_DAYS[0]),
    };
  }

  if (status === "NEEDED_HINT") {
    const nextStage = currentStage === 0 ? 1 : 2;
    const days = SPACED_REPETITION_DAYS[nextStage - 1];
    return {
      revisitStage: nextStage,
      revisitOn: addDays(referenceDate, days),
    };
  }

  // status === "SOLVED"
  if (currentStage <= 0) {
    return {
      revisitStage: 3,
      revisitOn: addDays(referenceDate, SPACED_REPETITION_DAYS[2]), // +7 days
    };
  }

  if (currentStage >= SPACED_REPETITION_DAYS.length) {
    // Mastered after completing the 21-day revisit
    return {
      revisitStage: SPACED_REPETITION_DAYS.length,
      revisitOn: null,
    };
  }

  const nextStage = currentStage + 1;
  const days = SPACED_REPETITION_DAYS[nextStage - 1];
  return {
    revisitStage: nextStage,
    revisitOn: addDays(referenceDate, days),
  };
}
