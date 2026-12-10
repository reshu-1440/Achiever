import { z } from "zod";

// --- DSA Tracker Validators ---
export const dsaStatusEnum = z.enum(["TODO", "SOLVED", "NEEDED_HINT", "COULDNT_SOLVE"]);
export const dsaDifficultyEnum = z.enum(["Easy", "Medium", "Hard"]);

export const createDsaSchema = z.object({
  leetcodeNum: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(1, "Title is required").max(160),
  link: z.string().trim().url("Must be a valid URL").nullable().optional().or(z.literal("")),
  topic: z.string().trim().min(1, "Topic is required").max(60),
  difficulty: dsaDifficultyEnum,
  status: dsaStatusEnum.default("SOLVED"),
  timeTakenMin: z.number().int().min(1).max(600).nullable().optional(),
  patternNote: z.string().trim().max(500).nullable().optional(),
  codeSnippet: z.string().max(4000).nullable().optional(),
  solvedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export const updateDsaSchema = z.object({
  id: z.number().int().positive(),
  status: dsaStatusEnum.optional(),
  attempts: z.number().int().min(1).max(100).optional(),
  timeTakenMin: z.number().int().min(1).max(600).nullable().optional(),
  patternNote: z.string().trim().max(500).nullable().optional(),
  codeSnippet: z.string().max(4000).nullable().optional(),
  revisitNow: z.boolean().optional(), // true when recording a spaced-repetition review
});

// --- AI/ML Tracker Validators ---
export const aimlStatusEnum = z.enum(["NOT_STARTED", "IN_PROGRESS", "DONE"]);

export const createAimlSchema = z.object({
  month: z.number().int().min(1).max(6),
  title: z.string().trim().min(1).max(140),
  category: z.string().trim().min(1).max(60),
  resourceUrl: z.string().trim().url().optional().or(z.literal("")),
});

export const updateAimlSchema = z.object({
  id: z.number().int().positive(),
  status: aimlStatusEnum.optional(),
  notes: z.string().max(1500).nullable().optional(),
  miniProjectLink: z.string().trim().url("Must be a valid URL").nullable().optional().or(z.literal("")),
  addResourceUrl: z.string().trim().url("Must be a valid URL").optional(),
});

// --- English & Communication Tracker Validators ---
export const englishActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_vocab"),
    word: z.string().trim().min(1).max(80),
    meaning: z.string().trim().min(1).max(200),
    sentence: z.string().trim().min(1).max(300),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
  z.object({
    action: z.literal("delete_vocab"),
    id: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("add_mistake"),
    mistake: z.string().trim().min(1).max(240),
    correction: z.string().trim().min(1).max(240),
    note: z.string().trim().max(300).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
  z.object({
    action: z.literal("toggle_mistake"),
    id: z.number().int().positive(),
    resolved: z.boolean(),
  }),
  z.object({
    action: z.literal("delete_mistake"),
    id: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("add_prompt"),
    category: z.enum(["SELF_INTRO", "PROJECT", "HR", "TECH"]),
    prompt: z.string().trim().min(3).max(300),
  }),
  z.object({
    action: z.literal("mark_prompt_used"),
    id: z.number().int().positive(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
  z.object({
    action: z.literal("save_intro"),
    selfIntroScript: z.string().max(3000),
  }),
  z.object({
    action: z.literal("log_confidence"),
    weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    rating: z.number().int().min(1).max(5),
  }),
]);
