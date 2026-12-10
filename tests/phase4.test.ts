import { describe, expect, it } from "vitest";
import {
  backupPayloadSchema,
  examRangeSchema,
  updateSettingsSchema,
} from "@/lib/validators/phase4";

describe("Phase 4 settings & exam range validators", () => {
  it("accepts valid exam range and rejects endDate before startDate", () => {
    expect(
      examRangeSchema.safeParse({
        id: "exam-1",
        label: "Mid-Sem",
        startDate: "2027-02-15",
        endDate: "2027-02-22",
      }).success
    ).toBe(true);

    expect(
      examRangeSchema.safeParse({
        id: "exam-2",
        label: "Invalid",
        startDate: "2027-02-22",
        endDate: "2027-02-15",
      }).success
    ).toBe(false);
  });

  it("validates reminder time format HH:MM", () => {
    expect(
      updateSettingsSchema.safeParse({
        reminderEnabled: true,
        reminderTime: "18:00",
        fullWeekendMode: true,
      }).success
    ).toBe(true);

    expect(
      updateSettingsSchema.safeParse({
        reminderTime: "6pm",
      }).success
    ).toBe(false);
  });
});

describe("backupPayloadSchema", () => {
  it("validates a version 1 JSON backup snapshot and rejects unknown versions", () => {
    const valid = {
      version: 1,
      settings: {
        startDate: "2026-12-09",
        planDays: 180,
        theme: "dark",
        lightMode: false,
        examRangesJson: "[]",
        reminderTime: "18:00",
        reminderEnabled: false,
        weeklyAppTarget: 5,
        geminiApiKey: null,
        currentStreak: 2,
        longestStreak: 2,
        lastCompletedDate: "2026-12-10",
      },
      dailyPlans: [],
      dsaProblems: [],
      aimlTopics: [],
      projects: [],
      englishVocab: [],
      englishMistakes: [],
      speakingPrompts: [],
      englishProfile: null,
      internshipApplications: [],
      profileChecklist: [],
      weeklyReviews: [],
    };

    expect(backupPayloadSchema.safeParse(valid).success).toBe(true);
    expect(backupPayloadSchema.safeParse({ ...valid, version: 2 }).success).toBe(false);
  });
});
