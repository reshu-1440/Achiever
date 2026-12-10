import { prisma } from "@/lib/prisma";
import { computePlanDayNumber, getTodayLocalDate } from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import { InternshipsClient } from "@/components/internships/InternshipsClient";

export const dynamic = "force-dynamic";

export default async function InternshipsPage() {
  const today = getTodayLocalDate();
  const [applications, checklist, settings] = await Promise.all([
    prisma.internshipApplication.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    }),
    prisma.profileChecklistItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    getOrCreateSettings(),
  ]);

  const dayNumber = computePlanDayNumber(settings.startDate, today);
  const weekNumber = Math.max(1, Math.ceil(dayNumber / 7));
  const monthNumber = Math.min(6, Math.max(1, Math.ceil(weekNumber / 4.33)));

  return (
    <InternshipsClient
      initialApplications={applications}
      initialChecklist={checklist}
      today={today}
      monthNumber={monthNumber}
      weeklyTarget={settings.weeklyAppTarget}
    />
  );
}
