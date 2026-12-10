import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import { DsaTrackerClient } from "@/components/dsa/DsaTrackerClient";

export const dynamic = "force-dynamic";

export default async function DsaPage() {
  const [problems, settings] = await Promise.all([
    prisma.dsaProblem.findMany({
      orderBy: [{ revisitOn: "asc" }, { solvedDate: "desc" }, { id: "desc" }],
    }),
    getOrCreateSettings(),
  ]);

  return (
    <DsaTrackerClient
      initialProblems={problems}
      today={getTodayLocalDate()}
      planStartDate={settings.startDate}
    />
  );
}
