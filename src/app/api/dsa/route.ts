import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { computeNextRevisit, DsaSolveStatus } from "@/lib/planner/spacedRepetition";
import { createDsaSchema, updateDsaSchema } from "@/lib/validators/phase2";

export async function GET() {
  try {
    const problems = await prisma.dsaProblem.findMany({
      orderBy: [{ revisitOn: "asc" }, { solvedDate: "desc" }, { id: "desc" }],
    });
    return NextResponse.json({ problems, today: getTodayLocalDate() });
  } catch (err) {
    console.error("GET /api/dsa failed:", err);
    return NextResponse.json({ error: "Failed to load DSA problems" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createDsaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid DSA problem payload" },
        { status: 400 }
      );
    }

    const today = getTodayLocalDate();
    const data = parsed.data;
    const solvedDate = data.status === "TODO" ? null : data.solvedDate ?? today;
    const schedule =
      data.status === "TODO"
        ? { revisitStage: 0, revisitOn: null }
        : computeNextRevisit(data.status, 0, solvedDate ?? today);

    const created = await prisma.dsaProblem.create({
      data: {
        leetcodeNum: data.leetcodeNum ?? null,
        title: data.title,
        link: data.link ? data.link : null,
        topic: data.topic,
        difficulty: data.difficulty,
        status: data.status,
        attempts: 1,
        timeTakenMin: data.timeTakenMin ?? null,
        patternNote: data.patternNote ?? null,
        codeSnippet: data.codeSnippet ?? null,
        solvedDate,
        revisitOn: schedule.revisitOn,
        revisitStage: schedule.revisitStage,
        isPreloaded: false,
      },
    });

    return NextResponse.json({ problem: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dsa failed:", err);
    return NextResponse.json({ error: "Failed to create DSA problem" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateDsaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid DSA update" },
        { status: 400 }
      );
    }

    const existing = await prisma.dsaProblem.findUnique({
      where: { id: parsed.data.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const today = getTodayLocalDate();
    const nextStatus = (parsed.data.status ?? existing.status) as DsaSolveStatus;
    const shouldSchedule = parsed.data.status !== undefined || parsed.data.revisitNow === true;
    const schedule = shouldSchedule
      ? computeNextRevisit(nextStatus, existing.revisitStage, today)
      : { revisitStage: existing.revisitStage, revisitOn: existing.revisitOn };

    const nextAttempts =
      parsed.data.attempts !== undefined
        ? parsed.data.attempts
        : parsed.data.revisitNow
          ? existing.attempts + 1
          : existing.attempts;

    const updated = await prisma.dsaProblem.update({
      where: { id: existing.id },
      data: {
        status: nextStatus,
        attempts: nextAttempts,
        timeTakenMin:
          parsed.data.timeTakenMin !== undefined
            ? parsed.data.timeTakenMin
            : existing.timeTakenMin,
        patternNote:
          parsed.data.patternNote !== undefined
            ? parsed.data.patternNote
            : existing.patternNote,
        codeSnippet:
          parsed.data.codeSnippet !== undefined
            ? parsed.data.codeSnippet
            : existing.codeSnippet,
        solvedDate: nextStatus !== "TODO" ? existing.solvedDate ?? today : existing.solvedDate,
        revisitOn: schedule.revisitOn,
        revisitStage: schedule.revisitStage,
      },
    });

    return NextResponse.json({ problem: updated });
  } catch (err) {
    console.error("PATCH /api/dsa failed:", err);
    return NextResponse.json({ error: "Failed to update DSA problem" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const idParam = request.nextUrl.searchParams.get("id");
    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Valid id query param is required" }, { status: 400 });
    }

    await prisma.dsaProblem.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    console.error("DELETE /api/dsa failed:", err);
    return NextResponse.json({ error: "Failed to delete problem" }, { status: 500 });
  }
}
