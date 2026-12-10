import { describe, expect, it } from "vitest";
import { computeDsaChartsData } from "@/lib/stats/dsaStats";
import {
  createDsaSchema,
  englishActionSchema,
  updateAimlSchema,
} from "@/lib/validators/phase2";

describe("computeDsaChartsData", () => {
  it("aggregates problems by topic, difficulty, and week", () => {
    const data = computeDsaChartsData(
      [
        { topic: "Arrays", difficulty: "Easy", status: "SOLVED", solvedDate: "2026-12-08", revisitOn: null },
        { topic: "Arrays", difficulty: "Medium", status: "NEEDED_HINT", solvedDate: "2026-12-09", revisitOn: "2026-12-10" },
        { topic: "Hashing", difficulty: "Easy", status: "SOLVED", solvedDate: "2026-12-16", revisitOn: "2026-12-23" },
        { topic: "DP", difficulty: "Hard", status: "TODO", solvedDate: null, revisitOn: null },
      ],
      "2026-12-09"
    );

    expect(data.byTopic[0]).toEqual({ topic: "Arrays", total: 2, solved: 2 });
    expect(data.byDifficulty).toEqual([
      { difficulty: "Easy", count: 2 },
      { difficulty: "Medium", count: 1 },
      { difficulty: "Hard", count: 0 },
    ]);
    expect(data.perWeek).toEqual([
      { weekLabel: "Preloaded", count: 1 },
      { weekLabel: "W1", count: 1 },
      { weekLabel: "W2", count: 1 },
    ]);
  });
});

describe("Phase 2 validators", () => {
  it("validates DSA creation and rejects empty titles", () => {
    expect(
      createDsaSchema.safeParse({
        leetcodeNum: 49,
        title: "Group Anagrams",
        topic: "Hashing",
        difficulty: "Medium",
      }).success
    ).toBe(true);

    expect(
      createDsaSchema.safeParse({
        title: "",
        topic: "Hashing",
        difficulty: "Medium",
      }).success
    ).toBe(false);
  });

  it("validates AI/ML mini-project URLs and English confidence ratings", () => {
    expect(
      updateAimlSchema.safeParse({
        id: 1,
        status: "DONE",
        miniProjectLink: "https://github.com/example/ml-proj",
      }).success
    ).toBe(true);

    expect(
      englishActionSchema.safeParse({
        action: "log_confidence",
        weekStart: "2026-12-07",
        rating: 4,
      }).success
    ).toBe(true);

    expect(
      englishActionSchema.safeParse({
        action: "log_confidence",
        weekStart: "2026-12-07",
        rating: 6,
      }).success
    ).toBe(false);
  });
});
