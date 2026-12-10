import { z } from "zod";

export const aiDsaTaskSchema = z.object({
  leetcodeNum: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(2).max(140),
  link: z.string().trim().url().nullable().optional(),
  topic: z.string().trim().min(1).max(60),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
});

export const aiAimlTaskSchema = z.object({
  kind: z.enum(["LEARN", "CODE"]),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(2).max(400),
});

export const aiCareerTaskSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(2).max(400),
});

export const aiGeneratedPlanSchema = z.object({
  rationale: z.string().trim().max(300).optional(),
  dsa: z.array(aiDsaTaskSchema).min(1).max(3),
  aiml: z.array(aiAimlTaskSchema).min(1).max(2),
  career: aiCareerTaskSchema,
  englishTopic: z.string().trim().min(5).max(300),
});

export type AiGeneratedPlan = z.infer<typeof aiGeneratedPlanSchema>;

export const coachChatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message is required").max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(2500),
      })
    )
    .max(12)
    .default([]),
});
