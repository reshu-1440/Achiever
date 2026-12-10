import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { computePlanDayNumber, getTodayLocalDate } from "@/lib/date";
import { DsaSeedItem } from "@/lib/planner/generator";
import { buildExtraLearningSuggestions } from "@/lib/planner/extraLearning";
import { getOrCreateDailyPlan, getOrCreateSettings } from "@/lib/planner/service";

const addExtraTaskSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  block: z.enum(["DSA", "AI_ML", "PROJECTS_CAREER", "ENGLISH", "REVISION"]),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(500).nullable().optional(),
  link: z.string().trim().max(400).nullable().optional(),
  timeBudgetMin: z.number().int().min(5).max(240),
  metadataJson: z.string().nullable().optional(),
});

function safeParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  try {
    const date = request.nextUrl.searchParams.get("date") ?? getTodayLocalDate();
    const [{ plan }, settings, weakRows, templates, nextAiml] = await Promise.all([
      getOrCreateDailyPlan(date),
      getOrCreateSettings(),
      prisma.dsaProblem.findMany({
        where: { status: { in: ["NEEDED_HINT", "COULDNT_SOLVE"] } },
        select: { topic: true },
      }),
      prisma.roadmapWeekTemplate.findMany({ orderBy: { weekNumber: "asc" } }),
      prisma.aiMlTopic.findFirst({
        where: { status: { in: ["NOT_STARTED", "IN_PROGRESS"] } },
        orderBy: [{ month: "asc" }, { sortOrder: "asc" }],
      }),
    ]);

    const weakTopics = Array.from(new Set(weakRows.map((w) => w.topic)));
    const candidateDsa: DsaSeedItem[] = templates.flatMap((tpl) =>
      safeParse<DsaSeedItem[]>(tpl.dsaProblemsJson, [])
    );
    const dayNumber = computePlanDayNumber(settings.startDate, date);

    const suggestions = buildExtraLearningSuggestions({
      existingTitles: plan.tasks.map((t) => t.title),
      weakTopics,
      candidateDsa,
      nextAimlTopic: nextAiml
        ? { title: nextAiml.title, category: nextAiml.category, month: nextAiml.month }
        : null,
      dayNumber,
    });

    return NextResponse.json({ suggestions });
  } catch (err) {
    console.error("GET /api/today/extra failed:", err);
    return NextResponse.json(
      { error: "Failed to load extra learning options" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = addExtraTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid extra task" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const plan = await prisma.dailyPlan.findUnique({
      where: { date: d.date },
      include: { tasks: { select: { sortOrder: true } } },
    });
    if (!plan) {
      return NextResponse.json({ error: "Daily plan not found" }, { status: 404 });
    }

    const maxOrder = plan.tasks.reduce((max, t) => Math.max(max, t.sortOrder), 0);

    const task = await prisma.dailyTask.create({
      data: {
        dailyPlanId: plan.id,
        block: d.block,
        title: d.title,
        description: d.description ?? null,
        link: d.link ?? null,
        timeBudgetMin: d.timeBudgetMin,
        sortOrder: maxOrder + 1,
        isMandatory: false,
        isCarriedOver: false,
        metadataJson: d.metadataJson ?? JSON.stringify({ isExtra: true }),
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    console.error("POST /api/today/extra failed:", err);
    return NextResponse.json({ error: "Failed to add extra task" }, { status: 500 });
  }
}
