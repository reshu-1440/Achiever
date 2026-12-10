import { NextRequest, NextResponse } from "next/server";
import {
  completeDayWithReflection,
  dismissCarryOverTask,
  getOrCreateDailyPlan,
  updateDailyTask,
} from "@/lib/planner/service";
import {
  completeDaySchema,
  dateQuerySchema,
  updateTaskSchema,
} from "@/lib/validators/today";

export async function GET(request: NextRequest) {
  try {
    const rawDate = request.nextUrl.searchParams.get("date") ?? undefined;
    const parsedDate = dateQuerySchema.safeParse(rawDate);
    if (!parsedDate.success) {
      return NextResponse.json(
        { error: parsedDate.error.issues[0]?.message ?? "Invalid date" },
        { status: 400 }
      );
    }

    const data = await getOrCreateDailyPlan(parsedDate.data);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/today failed:", err);
    return NextResponse.json(
      { error: "Failed to load today's plan" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid task update" },
        { status: 400 }
      );
    }

    const updated = await updateDailyTask(parsed.data);
    return NextResponse.json({ task: updated });
  } catch (err) {
    console.error("PATCH /api/today failed:", err);
    const message = err instanceof Error ? err.message : "Failed to update task";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = completeDaySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid completion payload" },
        { status: 400 }
      );
    }

    const result = await completeDayWithReflection(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/today failed:", err);
    const message = err instanceof Error ? err.message : "Failed to complete day";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const taskId = Number(request.nextUrl.searchParams.get("taskId"));
    if (!Number.isInteger(taskId) || taskId <= 0) {
      return NextResponse.json({ error: "Valid taskId query param required" }, { status: 400 });
    }
    const result = await dismissCarryOverTask(taskId);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to dismiss catch-up task";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
