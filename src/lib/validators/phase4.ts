import { z } from "zod";

export const examRangeSchema = z
  .object({
    id: z.string().min(1).max(60),
    label: z.string().trim().min(1, "Exam label is required").max(80),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be YYYY-MM-DD"),
  })
  .refine((r) => r.endDate >= r.startDate, {
    message: "End date must be on or after start date",
  });

export const updateSettingsSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  planDays: z.number().int().min(30).max(365).optional(),
  theme: z.enum(["dark", "light"]).optional(),
  lightMode: z.boolean().optional(),
  fullWeekendMode: z.boolean().optional(),
  freezeStreakOnExam: z.boolean().optional(),
  examRanges: z.array(examRangeSchema).max(20).optional(),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM").optional(),
  reminderEnabled: z.boolean().optional(),
  weeklyAppTarget: z.number().int().min(1).max(50).optional(),
  geminiApiKey: z.string().trim().max(256).nullable().optional(),
});

// Strict schema for validating imported JSON backups before modifying SQLite
export const backupPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().optional(),
  settings: z.object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    planDays: z.number().int().min(30).max(365),
    theme: z.enum(["dark", "light"]),
    lightMode: z.boolean(),
    fullWeekendMode: z.boolean().default(true),
    freezeStreakOnExam: z.boolean().default(true),
    examRangesJson: z.string(),
    reminderTime: z.string().regex(/^\d{2}:\d{2}$/),
    reminderEnabled: z.boolean(),
    weeklyAppTarget: z.number().int().min(1).max(50),
    geminiApiKey: z.string().nullable().optional(),
    currentStreak: z.number().int().min(0),
    longestStreak: z.number().int().min(0),
    lastCompletedDate: z.string().nullable().optional(),
  }),
  dailyPlans: z.array(
    z.object({
      date: z.string(),
      dayNumber: z.number().int(),
      dayType: z.string(),
      isCompleted: z.boolean(),
      completedAt: z.string().nullable().optional(),
      reflectionRating: z.number().int().nullable().optional(),
      reflectionNote: z.string().nullable().optional(),
      loadAdjustment: z.number().int().default(0),
      tasks: z.array(
        z.object({
          block: z.string(),
          title: z.string(),
          description: z.string().nullable().optional(),
          link: z.string().nullable().optional(),
          timeBudgetMin: z.number().int(),
          sortOrder: z.number().int(),
          isCompleted: z.boolean(),
          isMandatory: z.boolean(),
          isCarriedOver: z.boolean(),
          carriedFromDate: z.string().nullable().optional(),
          metadataJson: z.string().nullable().optional(),
          dsaStatus: z.string().nullable().optional(),
          dsaPatternNote: z.string().nullable().optional(),
        })
      ),
    })
  ),
  dsaProblems: z.array(
    z.object({
      leetcodeNum: z.number().int().nullable().optional(),
      title: z.string(),
      link: z.string().nullable().optional(),
      topic: z.string(),
      difficulty: z.string(),
      status: z.string(),
      attempts: z.number().int(),
      timeTakenMin: z.number().int().nullable().optional(),
      patternNote: z.string().nullable().optional(),
      codeSnippet: z.string().nullable().optional(),
      solvedDate: z.string().nullable().optional(),
      revisitOn: z.string().nullable().optional(),
      revisitStage: z.number().int(),
      isPreloaded: z.boolean(),
    })
  ),
  aimlTopics: z.array(
    z.object({
      month: z.number().int(),
      title: z.string(),
      category: z.string(),
      resourcesJson: z.string(),
      status: z.string(),
      notes: z.string().nullable().optional(),
      miniProjectLink: z.string().nullable().optional(),
      sortOrder: z.number().int(),
    })
  ),
  projects: z.array(
    z.object({
      title: z.string(),
      idea: z.string(),
      stack: z.string(),
      status: z.string(),
      githubUrl: z.string().nullable().optional(),
      deployUrl: z.string().nullable().optional(),
      resumeBulletsJson: z.string(),
      isSuggested: z.boolean(),
    })
  ),
  englishVocab: z.array(
    z.object({
      word: z.string(),
      meaning: z.string(),
      sentence: z.string(),
      date: z.string(),
    })
  ),
  englishMistakes: z.array(
    z.object({
      mistake: z.string(),
      correction: z.string(),
      note: z.string().nullable().optional(),
      date: z.string(),
      resolved: z.boolean(),
    })
  ),
  speakingPrompts: z.array(
    z.object({
      category: z.string(),
      prompt: z.string(),
      lastUsedDate: z.string().nullable().optional(),
    })
  ),
  englishProfile: z
    .object({
      selfIntroScript: z.string(),
      weeklyConfidenceJson: z.string(),
    })
    .nullable()
    .optional(),
  internshipApplications: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      link: z.string().nullable().optional(),
      stage: z.string(),
      appliedDate: z.string().nullable().optional(),
      referral: z.string().nullable().optional(),
      followUpDate: z.string().nullable().optional(),
      notes: z.string().nullable().optional(),
    })
  ),
  profileChecklist: z.array(
    z.object({
      title: z.string(),
      category: z.string(),
      url: z.string().nullable().optional(),
      isDone: z.boolean(),
      notes: z.string().nullable().optional(),
      sortOrder: z.number().int(),
    })
  ),
  weeklyReviews: z.array(
    z.object({
      weekStartDate: z.string(),
      wentWell: z.string(),
      wasHard: z.string(),
      toChange: z.string(),
    })
  ),
});
