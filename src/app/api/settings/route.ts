import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { getOrCreateDailyPlan, getOrCreateSettings } from "@/lib/planner/service";
import { updateSettingsSchema } from "@/lib/validators/phase4";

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
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings update" },
        { status: 400 }
      );
    }

    const current = await getOrCreateSettings();
    const d = parsed.data;

    const updated = await prisma.appSettings.update({
      where: { id: 1 },
      data: {
        startDate: d.startDate ?? current.startDate,
        planDays: d.planDays ?? current.planDays,
        theme: d.theme ?? current.theme,
        lightMode: d.lightMode !== undefined ? d.lightMode : current.lightMode,
        fullWeekendMode:
          d.fullWeekendMode !== undefined ? d.fullWeekendMode : current.fullWeekendMode,
        freezeStreakOnExam:
          d.freezeStreakOnExam !== undefined
            ? d.freezeStreakOnExam
            : current.freezeStreakOnExam,
        examRangesJson:
          d.examRanges !== undefined
            ? JSON.stringify(d.examRanges)
            : current.examRangesJson,
        reminderTime: d.reminderTime ?? current.reminderTime,
        reminderEnabled:
          d.reminderEnabled !== undefined ? d.reminderEnabled : current.reminderEnabled,
        weeklyAppTarget: d.weeklyAppTarget ?? current.weeklyAppTarget,
        geminiApiKey:
          d.geminiApiKey !== undefined
            ? d.geminiApiKey || null
            : current.geminiApiKey,
      },
    });

    // Regenerate today's plan if scheduling settings changed and no tasks are completed yet
    const scheduleChanged =
      (d.lightMode !== undefined && d.lightMode !== current.lightMode) ||
      (d.fullWeekendMode !== undefined && d.fullWeekendMode !== current.fullWeekendMode) ||
      d.examRanges !== undefined ||
      (d.startDate !== undefined && d.startDate !== current.startDate);

    if (scheduleChanged) {
      const today = getTodayLocalDate();
      const existingToday = await prisma.dailyPlan.findUnique({
        where: { date: today },
        include: { tasks: true },
      });

      if (existingToday && !existingToday.isCompleted) {
        const anyCompleted = existingToday.tasks.some((t) => t.isCompleted);
        if (!anyCompleted) {
          await prisma.dailyPlan.delete({ where: { id: existingToday.id } });
          await getOrCreateDailyPlan(today, updated);
        }
      }
    }

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("PATCH /api/settings failed:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
