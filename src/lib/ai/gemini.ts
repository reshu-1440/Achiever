import { prisma } from "@/lib/prisma";
import { computePlanDayNumber, getTodayLocalDate } from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import { AiGeneratedPlan, aiGeneratedPlanSchema } from "@/lib/validators/phase5";

const GEMINI_MODEL = "gemini-2.5-flash";

/**
 * Strips optional ```json ... ``` fences that LLMs sometimes include,
 * parses JSON, and validates strictly against `aiGeneratedPlanSchema`.
 * Never throws unhandled parse errors—returns { ok: false, error } on failure.
 */
export function parseAndValidateAiPlan(rawText: string):
  | { ok: true; plan: AiGeneratedPlan }
  | { ok: false; error: string } {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: "AI returned malformed JSON." };
  }

  const validated = aiGeneratedPlanSchema.safeParse(parsedJson);
  if (!validated.success) {
    return {
      ok: false,
      error: `AI response failed schema check: ${validated.error.issues[0]?.message ?? "invalid shape"}`,
    };
  }

  return { ok: true, plan: validated.data };
}

/**
 * Collects a compact summary of the student's live SQLite progress
 * so Gemini prompts stay grounded in actual stats.
 */
export async function buildStudentStatsSnapshot() {
  const today = getTodayLocalDate();
  const [settings, recentPlans, dsaProblems, aimlTopics, projects, applications] =
    await Promise.all([
      getOrCreateSettings(),
      prisma.dailyPlan.findMany({
        orderBy: { date: "desc" },
        take: 5,
        select: {
          date: true,
          dayNumber: true,
          dayType: true,
          isCompleted: true,
          reflectionRating: true,
          reflectionNote: true,
        },
      }),
      prisma.dsaProblem.findMany({
        select: { title: true, topic: true, difficulty: true, status: true, revisitOn: true },
      }),
      prisma.aiMlTopic.findMany({ select: { title: true, status: true, month: true } }),
      prisma.project.findMany({ select: { title: true, status: true } }),
      prisma.internshipApplication.findMany({ select: { company: true, stage: true } }),
    ]);

  const dayNumber = computePlanDayNumber(settings.startDate, today);
  const weekNumber = Math.min(26, Math.max(1, Math.ceil(dayNumber / 7)));
  const monthNumber = Math.min(6, Math.max(1, Math.ceil(weekNumber / 4.33)));

  const weakTopics = Array.from(
    new Set(
      dsaProblems
        .filter((p) => p.status === "NEEDED_HINT" || p.status === "COULDNT_SOLVE")
        .map((p) => p.topic)
    )
  );
  const dueRevisits = dsaProblems.filter((p) => p.revisitOn && p.revisitOn <= today).length;

  return {
    today,
    dayNumber,
    totalDays: settings.planDays,
    weekNumber,
    monthNumber,
    currentStreak: settings.currentStreak,
    lightMode: settings.lightMode,
    dsaSolved: dsaProblems.filter((p) => p.status !== "TODO").length,
    weakTopics,
    dueRevisits,
    aimlDone: aimlTopics.filter((a) => a.status === "DONE").length,
    aimlTotal: aimlTopics.length,
    projects: projects.map((p) => `${p.title} (${p.status})`),
    applicationsSent: applications.filter((a) => a.stage !== "WISHLIST").length,
    recentPlans,
  };
}

export async function callGeminiGenerate(params: {
  apiKey: string;
  systemInstruction: string;
  contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>;
  jsonMode?: boolean;
}): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    params.apiKey
  )}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: params.systemInstruction }] },
        contents: params.contents,
        generationConfig: {
          temperature: 0.4,
          ...(params.jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        ok: false,
        error: `Gemini API returned ${res.status}: ${errBody.slice(0, 180)}`,
      };
    }

    const json = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return { ok: false, error: "Gemini API returned an empty response." };
    }

    return { ok: true, text };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Gemini API request timed out."
        : "Failed to reach Gemini API.";
    return { ok: false, error: msg };
  } finally {
    clearTimeout(timeoutId);
  }
}
