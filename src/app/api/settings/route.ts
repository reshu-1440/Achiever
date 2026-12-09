import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { getOrCreateDailyPlan, getOrCreateSettings } from "@/lib/planner/service";
import { quickThemeSchema } from "@/lib/validators/today";

export async function GET() {
  try {
    const settings = await getOrCreateSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("GET /api/settings failed:", err);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = quickThemeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings update" },
        { status: 400 }
      );
    }

    const current = await getOrCreateSettings();
    const updated = await prisma.appSettings.update({
      where: { id: 1 },
      data: {
        theme: parsed.data.theme ?? current.theme,
        lightMode:
          parsed.data.lightMode !== undefined ? parsed.data.lightMode : current.lightMode,
      },
    });

    // If exam/light mode changed today and today's plan has no completed tasks yet,
    // regenerate today's plan immediately so the user sees the 2-hour exam plan right away.
    if (
      parsed.data.lightMode !== undefined &&
      parsed.data.lightMode !== current.lightMode
    ) {
      const today = getTodayLocalDate();
      const existingToday = await prisma.dailyPlan.findUnique({
        where: { date: today },
        include: { tasks: true },
      });

      if (existingToday && !existingToday.isCompleted) {
        const anyCompleted = existingToday.tasks.some((t) => t.isCompleted);
        if (!anyCompleted) {
          await prisma.dailyPlan.delete({ where: { id: existingToday.id } });
          await getOrCreateDailyPlan(today);
        }
      }
    }

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("PATCH /api/settings failed:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
