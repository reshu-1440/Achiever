import { z } from "zod";

export const dateQuerySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .optional();

export const updateTaskSchema = z.object({
  taskId: z.number().int().positive(),
  isCompleted: z.boolean().optional(),
  dsaStatus: z.enum(["SOLVED", "NEEDED_HINT", "COULDNT_SOLVE"]).optional(),
  dsaPatternNote: z.string().max(400).optional(),
});

export const completeDaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  rating: z.number().int().min(1).max(5),
  note: z.string().max(280).default(""),
});

export const quickThemeSchema = z.object({
  theme: z.enum(["dark", "light"]).optional(),
  lightMode: z.boolean().optional(),
});
