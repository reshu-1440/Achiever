import { describe, expect, it } from "vitest";
import { computeNextRevisit } from "@/lib/planner/spacedRepetition";
import {
  computeNextDayLoadAdjustment,
  computeUpdatedStreak,
  didExamProtectGap,
} from "@/lib/planner/adaptiveLoad";

describe("computeNextRevisit (1, 3, 7, 21 days)", () => {
  it("resets COULDNT_SOLVE to +1 day (Stage 1)", () => {
    expect(computeNextRevisit("COULDNT_SOLVE", 3, "2026-12-09")).toEqual({
      revisitStage: 1,
      revisitOn: "2026-12-10",
    });
  });

  it("schedules NEEDED_HINT at +1 day on first attempt and +3 days on subsequent review", () => {
    expect(computeNextRevisit("NEEDED_HINT", 0, "2026-12-09")).toEqual({
      revisitStage: 1,
      revisitOn: "2026-12-10",
    });
    expect(computeNextRevisit("NEEDED_HINT", 1, "2026-12-10")).toEqual({
      revisitStage: 2,
      revisitOn: "2026-12-13",
    });
  });

  it("advances SOLVED through +7d, +21d, then mastery (revisitOn = null)", () => {
    expect(computeNextRevisit("SOLVED", 0, "2026-12-09")).toEqual({
      revisitStage: 3,
      revisitOn: "2026-12-16",
    });
    expect(computeNextRevisit("SOLVED", 3, "2026-12-16")).toEqual({
      revisitStage: 4,
      revisitOn: "2027-01-06",
    });
    expect(computeNextRevisit("SOLVED", 4, "2027-01-06")).toEqual({
      revisitStage: 4,
      revisitOn: null,
    });
  });
});

describe("computeNextDayLoadAdjustment", () => {
  it("reduces load (-1) when rated 5 twice in a row", () => {
    expect(computeNextDayLoadAdjustment([5, 5])).toBe(-1);
  });

  it("does not reduce load on a single 5", () => {
    expect(computeNextDayLoadAdjustment([5, 3])).toBe(0);
  });

  it("adds bonus load (+1) when latest rating is 1 or 2", () => {
    expect(computeNextDayLoadAdjustment([1, 4])).toBe(1);
    expect(computeNextDayLoadAdjustment([2, 3])).toBe(1);
  });
});

describe("computeUpdatedStreak", () => {
  it("increments streak on consecutive day completion", () => {
    expect(
      computeUpdatedStreak({
        currentStreak: 3,
        longestStreak: 5,
        lastCompletedDate: "2026-12-09",
        completedDate: "2026-12-10",
        yesterdayDate: "2026-12-09",
      })
    ).toEqual({
      currentStreak: 4,
      longestStreak: 5,
      lastCompletedDate: "2026-12-10",
    });
  });

  it("resets streak to 1 if a day was skipped", () => {
    expect(
      computeUpdatedStreak({
        currentStreak: 4,
        longestStreak: 4,
        lastCompletedDate: "2026-12-07",
        completedDate: "2026-12-09",
        yesterdayDate: "2026-12-08",
      })
    ).toEqual({
      currentStreak: 1,
      longestStreak: 4,
      lastCompletedDate: "2026-12-09",
    });
  });

  it("is idempotent when completing the same date twice", () => {
    expect(
      computeUpdatedStreak({
        currentStreak: 2,
        longestStreak: 2,
        lastCompletedDate: "2026-12-09",
        completedDate: "2026-12-09",
        yesterdayDate: "2026-12-08",
      })
    ).toEqual({
      currentStreak: 2,
      longestStreak: 2,
      lastCompletedDate: "2026-12-09",
    });
  });

  it("preserves and increments streak when skipped gap days are inside an exam range and freezeStreakOnExam is enabled", () => {
    const examRanges = [
      { id: "ex1", label: "End-Sem", startDate: "2026-12-13", endDate: "2026-12-18" },
    ];
    expect(didExamProtectGap("2026-12-12", "2026-12-15", examRanges)).toBe(true);
    expect(didExamProtectGap("2026-12-11", "2026-12-15", examRanges)).toBe(false); // 12th not in exam

    expect(
      computeUpdatedStreak({
        currentStreak: 4,
        longestStreak: 4,
        lastCompletedDate: "2026-12-12",
        completedDate: "2026-12-15",
        yesterdayDate: "2026-12-14",
        freezeStreakOnExam: true,
        examRanges,
      })
    ).toEqual({
      currentStreak: 5,
      longestStreak: 5,
      lastCompletedDate: "2026-12-15",
    });
  });
});
