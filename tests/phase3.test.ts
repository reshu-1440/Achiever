import { describe, expect, it } from "vitest";
import { buildStudyPrompt } from "@/lib/studyPrompt";
import {
  computeHoursByArea,
  computeWeeklyCompletionPct,
} from "@/lib/stats/progressStats";
import {
  createInternshipSchema,
  createProjectSchema,
  saveWeeklyReviewSchema,
} from "@/lib/validators/phase3";

describe("buildStudyPrompt", () => {
  it("strips Learn: prefix and includes context for LLM tutoring", () => {
    const prompt = buildStudyPrompt({
      title: "Learn: NumPy Vectorization & Broadcasting",
      description: "Understand broadcasting rules and axis operations.",
    });

    expect(prompt).toContain('Teach me "NumPy Vectorization & Broadcasting" step by step.');
    expect(prompt).toContain("Specific focus: Understand broadcasting rules and axis operations.");
    expect(prompt).toContain("practice questions");
  });
});

describe("progressStats helpers", () => {
  const tasks = [
    { block: "DSA", timeBudgetMin: 90, isCompleted: true, date: "2026-12-09" },
    { block: "AI_ML", timeBudgetMin: 60, isCompleted: true, date: "2026-12-10" },
    { block: "AI_ML", timeBudgetMin: 30, isCompleted: false, date: "2026-12-10" },
    { block: "ENGLISH", timeBudgetMin: 30, isCompleted: true, date: "2026-12-18" },
  ];

  it("computes weekly completion percentage within the target week", () => {
    expect(computeWeeklyCompletionPct(tasks, "2026-12-07", "2026-12-13")).toEqual({
      completed: 2,
      total: 3,
      pct: 67,
    });
  });

  it("aggregates completed study hours per area", () => {
    const areas = computeHoursByArea(tasks);
    const dsa = areas.find((a) => a.block === "DSA");
    const aiml = areas.find((a) => a.block === "AI_ML");
    expect(dsa?.hours).toBe(1.5);
    expect(aiml?.hours).toBe(1);
  });
});

describe("Phase 3 validators", () => {
  it("validates projects, internships, and weekly reviews", () => {
    expect(
      createProjectSchema.safeParse({
        title: "ML Predictor",
        idea: "Predict house prices",
        stack: "Python, scikit-learn",
      }).success
    ).toBe(true);

    expect(
      createInternshipSchema.safeParse({
        company: "Sarvam AI",
        role: "ML Intern",
        stage: "APPLIED",
      }).success
    ).toBe(true);

    expect(
      saveWeeklyReviewSchema.safeParse({
        weekStartDate: "2026-12-07",
        wentWell: "Solved hashing problems",
        wasHard: "Sliding window edge cases",
        toChange: "Dry-run on paper first",
      }).success
    ).toBe(true);

    expect(
      saveWeeklyReviewSchema.safeParse({
        weekStartDate: "bad-date",
        wentWell: "x",
        wasHard: "y",
        toChange: "z",
      }).success
    ).toBe(false);
  });
});
