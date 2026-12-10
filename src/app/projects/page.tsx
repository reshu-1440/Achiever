import { prisma } from "@/lib/prisma";
import { ProjectsTrackerClient } from "@/components/projects/ProjectsTrackerClient";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ status: "asc" }, { id: "asc" }],
  });

  return <ProjectsTrackerClient initialProjects={projects} />;
}
