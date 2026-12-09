import { getOrCreateDailyPlan } from "@/lib/planner/service";
import { TodayDashboard } from "@/components/today/TodayDashboard";
import { TodayResponseDTO } from "@/types/today";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { plan, meta } = await getOrCreateDailyPlan();

  // Serialize Date fields cleanly for the Client Component
  const initialData: TodayResponseDTO = {
    plan: {
      ...plan,
      dayType: plan.dayType as TodayResponseDTO["plan"]["dayType"],
      completedAt: plan.completedAt ? plan.completedAt.toISOString() : null,
      tasks: plan.tasks.map((t) => ({
        ...t,
        block: t.block as TodayResponseDTO["plan"]["tasks"][number]["block"],
      })),
    },
    meta,
  };

  return <TodayDashboard initialData={initialData} />;
}
