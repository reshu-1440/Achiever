import { prisma } from "@/lib/prisma";
import { AiMlTrackerClient } from "@/components/aiml/AiMlTrackerClient";

export const dynamic = "force-dynamic";

export default async function AiMlPage() {
  const topics = await prisma.aiMlTopic.findMany({
    orderBy: [{ month: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
  });

  return <AiMlTrackerClient initialTopics={topics} />;
}
