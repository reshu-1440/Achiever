import { z } from "zod";

// --- Projects Tracker Validators ---
export const projectStatusEnum = z.enum(["IDEA", "IN_PROGRESS", "COMPLETED"]);

const optionalUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .nullable()
  .optional()
  .or(z.literal(""));

export const createProjectSchema = z.object({
  title: z.string().trim().min(1, "Project title is required").max(120),
  idea: z.string().trim().min(1, "Project idea is required").max(800),
  stack: z.string().trim().min(1, "Tech stack is required").max(200),
  status: projectStatusEnum.default("IDEA"),
  githubUrl: optionalUrl,
  deployUrl: optionalUrl,
  resumeBullets: z.array(z.string().trim().min(1).max(280)).max(8).default([]),
});

export const updateProjectSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1).max(120).optional(),
  idea: z.string().trim().min(1).max(800).optional(),
  stack: z.string().trim().min(1).max(200).optional(),
  status: projectStatusEnum.optional(),
  githubUrl: optionalUrl,
  deployUrl: optionalUrl,
  resumeBullets: z.array(z.string().trim().min(1).max(280)).max(8).optional(),
});

// --- Internship Kanban Validators ---
export const internshipStageEnum = z.enum([
  "WISHLIST",
  "APPLIED",
  "OA_TEST",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
]);

const optionalDateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .nullable()
  .optional()
  .or(z.literal(""));

export const createInternshipSchema = z.object({
  company: z.string().trim().min(1, "Company is required").max(120),
  role: z.string().trim().min(1, "Role is required").max(120),
  link: optionalUrl,
  stage: internshipStageEnum.default("WISHLIST"),
  appliedDate: optionalDateStr,
  referral: z.string().trim().max(120).nullable().optional().or(z.literal("")),
  followUpDate: optionalDateStr,
  notes: z.string().trim().max(1000).nullable().optional().or(z.literal("")),
});

export const updateInternshipSchema = z.object({
  id: z.number().int().positive(),
  company: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  link: optionalUrl,
  stage: internshipStageEnum.optional(),
  appliedDate: optionalDateStr,
  referral: z.string().trim().max(120).nullable().optional().or(z.literal("")),
  followUpDate: optionalDateStr,
  notes: z.string().trim().max(1000).nullable().optional().or(z.literal("")),
});

// --- Resume & Profile Checklist Validators ---
export const createChecklistSchema = z.object({
  title: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(50).default("Profile"),
  url: optionalUrl,
});

export const updateChecklistSchema = z.object({
  id: z.number().int().positive(),
  isDone: z.boolean().optional(),
  url: optionalUrl,
  notes: z.string().max(400).nullable().optional(),
});

// --- Sunday Weekly Review Validators ---
export const saveWeeklyReviewSchema = z.object({
  weekStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Week start must be YYYY-MM-DD"),
  wentWell: z.string().trim().min(1, "Share at least one win").max(1500),
  wasHard: z.string().trim().min(1, "Share what felt hard").max(1500),
  toChange: z.string().trim().min(1, "Share what to adjust").max(1500),
});
