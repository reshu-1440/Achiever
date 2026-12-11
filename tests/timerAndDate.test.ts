import { describe, expect, it } from "vitest";
import { getTodayLocalDate } from "@/lib/date";
import { computeInitialDurationSec, resolveRemainingSec } from "@/lib/timer";

describe("5:00 AM IST study-day rollover", () => {
  it("keeps late-night times between 00:00 and 04:59 IST on the previous study day", () => {
    const beforeMidnight = new Date("2026-12-11T23:59:59+05:30");
    const afterMidnight = new Date("2026-12-12T00:47:36+05:30");
    const rightBeforeCutoff = new Date("2026-12-12T04:59:59+05:30");

    expect(getTodayLocalDate(beforeMidnight)).toBe("2026-12-11");
    expect(getTodayLocalDate(afterMidnight)).toBe("2026-12-11");
    expect(getTodayLocalDate(rightBeforeCutoff)).toBe("2026-12-11");
  });

  it("rolls over to the new calendar day cleanly at 05:00:00 IST", () => {
    const atCutoff = new Date("2026-12-12T05:00:00+05:30");
    const laterMorning = new Date("2026-12-12T09:15:00+05:30");

    expect(getTodayLocalDate(atCutoff)).toBe("2026-12-12");
    expect(getTodayLocalDate(laterMorning)).toBe("2026-12-12");
  });

  it("handles month/year boundary cleanly at 03:30 IST on Jan 1", () => {
    const newYearLateNight = new Date("2027-01-01T03:30:00+05:30");
    const newYearMorning = new Date("2027-01-01T05:00:00+05:30");

    expect(getTodayLocalDate(newYearLateNight)).toBe("2026-12-31");
    expect(getTodayLocalDate(newYearMorning)).toBe("2027-01-01");
  });
});

describe("Wall-clock background timer resolution", () => {
  it("computes remaining seconds accurately even when tab was backgrounded", () => {
    const startMs = 1_700_000_000_000;
    const totalSec = computeInitialDurationSec("pomodoro", 90);
    expect(totalSec).toBe(1500);

    const state = {
      mode: "pomodoro" as const,
      running: true,
      remainingSec: totalSec,
      endAtMs: startMs + totalSec * 1000,
    };

    // Simulate returning from LeetCode 12 minutes and 15 seconds later
    const afterBgMs = startMs + (12 * 60 + 15) * 1000;
    expect(resolveRemainingSec(state, afterBgMs)).toEqual({
      remainingSec: 12 * 60 + 45,
      completed: false,
    });
  });

  it("marks timer completed cleanly if target deadline elapsed in background", () => {
    const startMs = 1_700_000_000_000;
    const state = {
      mode: "pomodoro" as const,
      running: true,
      remainingSec: 1500,
      endAtMs: startMs + 1500 * 1000,
    };

    expect(resolveRemainingSec(state, startMs + 1600 * 1000)).toEqual({
      remainingSec: 0,
      completed: true,
    });
  });

  it("preserves paused remaining seconds without drifting", () => {
    const state = {
      mode: "block" as const,
      running: false,
      remainingSec: 2430,
      endAtMs: null,
    };
    expect(computeInitialDurationSec("block", 90)).toBe(5400);
    expect(resolveRemainingSec(state, Date.now() + 999_999)).toEqual({
      remainingSec: 2430,
      completed: false,
    });
  });
});
