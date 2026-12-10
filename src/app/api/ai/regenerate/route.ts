import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addDays, computePlanDayNumber, getTodayLocalDate } from "@/lib/date";
import {
  buildPlanBlueprint,
  ExamRange,
  RoadmapDayData,
} from "@/lib/planner/generator";
import { getOrCreateSettings } from "@/lib/planner/service";
import {
  buildStudentStatsSnapshot,
  callGeminiGenerate,
  parseAndValidateAiPlan,
} from "@/lib/ai/gemini";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function POST() {
  try {
    const settings = await getOrCreateSettings();
    if (!settings.geminiApiKey) {
      return NextResponse.json(
        { error: "Add a Gemini API key in Settings to use AI plan regeneration." },
        { status: 400 }
      );
    }

    const today = getTodayLocalDate();
    const tomorrow = addDays(today, 1);

    // Do not overwrite an already-completed tomorrow plan
    const existingTomorrow = await prisma.dailyPlan.findUnique({
      where: { date: tomorrow },
    });
    if (existingTomorrow?.isCompleted) {
      return NextResponse.json(
        { error: "Tomorrow's plan is already marked complete." },
        { status: 400 }
      );
    }

    const snapshot = await buildStudentStatsSnapshot();
    const tomorrowDayNumber = computePlanDayNumber(settings.startDate, tomorrow);

    const systemInstruction = [
      "You are an internship prep planner for a 3rd-year B.Tech CSE (AI & ML) student.",
      "Return ONLY valid JSON matching this exact schema:",
      "{",
      '  "rationale": "1 short sentence explaining adjustments",',
      '  "dsa": [{ "leetcodeNum": 49, "title": "Group Anagrams", "link": "https://leetcode.com/problems/group-anagrams/", "topic": "Hashing", "difficulty": "Medium" }],',
      '  "aiml": [{ "kind": "LEARN", "title": "...", "description": "..." }, { "kind": "CODE", "title": "...", "description": "..." }],',
      '  "career": { "title": "...", "description": "..." },',
      '  "englishTopic": "2-minute speaking prompt"',
      "}",
      "Constraints: 1-3 real LeetCode problems (C++ focus), 1-2 AI/ML tasks (Python), 1 career/project task, 1 speaking prompt.",
    ].join("\n");

    const aiRes = await callGeminiGenerate({
      apiKey: settings.geminiApiKey,
      systemInstruction,
      jsonMode: true,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Generate tomorrow's plan (Day ${tomorrowDayNumber}, date ${tomorrow}) based on my recent progress:\n${JSON.stringify(snapshot)}`,
            },
          ],
        },
      ],
    });

    if (!aiRes.ok) {
      return NextResponse.json({ error: aiRes.error }, { status: 502 });
    }

    const validated = parseAndValidateAiPlan(aiRes.text);
    if (!validated.ok) {
      return NextResponse.json(
        { error: `${validated.error} Existing seeded plan was kept safely.` },
        { status: 422 }
      );
    }

    const examRanges = safeParseJson<ExamRange[]>(settings.examRangesJson, []);
    const revisitProblems = await prisma.dsaProblem.findMany({
      where: { revisitOn: { lte: tomorrow } },
      orderBy: [{ revisitOn: "asc" }, { id: "asc" }],
      take: 3,
    });

    const aiRoadmapDay: RoadmapDayData = {
      dayNumber: tomorrowDayNumber,
      weekNumber: Math.min(26, Math.max(1, Math.ceil(tomorrowDayNumber / 7))),
      monthNumber: Math.min(6, Math.max(1, Math.ceil(tomorrowDayNumber / 30))),
      dsaTasks: validated.plan.dsa.map((d) => ({
        leetcodeNum: d.leetcodeNum ?? null,
        title: d.title,
        link: d.link ?? null,
        topic: d.topic,
        difficulty: d.difficulty,
      })),
      aimlTasks: validated.plan.aiml,
      careerTask: validated.plan.career,
      englishTopic: validated.plan.englishTopic,
    };

    const blueprint = buildPlanBlueprint({
      date: tomorrow,
      startDate: settings.startDate,
      lightMode: settings.lightMode,
      fullWeekendMode: settings.fullWeekendMode,
      examRanges,
      loadAdjustment: 0,
      roadmapDay: aiRoadmapDay,
      weekTemplate: null,
      revisitProblems,
    });

    // Replace tomorrow's uncompleted plan atomically
    const savedPlan = await prisma.$transaction(async (tx) => {
      if (existingTomorrow) {
        await tx.dailyPlan.delete({ where: { id: existingTomorrow.id } });
      }
      return tx.dailyPlan.create({
        data: {
          date: blueprint.date,
          dayNumber: blueprint.dayNumber,
          dayType: blueprint.dayType,
          loadAdjustment: blueprint.loadAdjustment,
          tasks: {
            create: blueprint.tasks.map((t) => ({
              block: t.block,
              title: t.title,
              description: t.description,
              link: t.link,
              timeBudgetMin: t.timeBudgetMin,
              sortOrder: t.sortOrder,
              isMandatory: t.isMandatory,
              isCarriedOver: t.isCarriedOver,
              carriedFromDate: t.carriedFromDate,
              metadataJson: t.metadataJson,
            })),
          },
        },
        include: {
          tasks: { orderBy: { sortOrder: "asc" } },
        },
      });
    });

    return NextResponse.json({
      plan: savedPlan,
      rationale: validated.plan.rationale ?? "Plan regenerated with Gemini based on your stats.",
    });
  } catch (err) {
    console.error("POST /api/ai/regenerate failed:", err);
    return NextResponse.json(
      { error: "Unexpected error regenerating tomorrow's plan. Seeded plan remains safe." },
      { status: 500 }
    );
  }
}
