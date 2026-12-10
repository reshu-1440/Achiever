import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createProjectSchema, updateProjectSchema } from "@/lib/validators/phase3";

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ status: "asc" }, { id: "asc" }],
    });
    return NextResponse.json({ projects });
  } catch (err) {
    console.error("GET /api/projects failed:", err);
    return NextResponse.json({ error: "Failed to load projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const project = await prisma.project.create({
      data: {
        title: d.title,
        idea: d.idea,
        stack: d.stack,
        status: d.status,
        githubUrl: d.githubUrl || null,
        deployUrl: d.deployUrl || null,
        resumeBulletsJson: JSON.stringify(d.resumeBullets),
        isSuggested: false,
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("POST /api/projects failed:", err);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project update" },
        { status: 400 }
      );
    }

    const existing = await prisma.project.findUnique({ where: { id: parsed.data.id } });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const d = parsed.data;
    const project = await prisma.project.update({
      where: { id: existing.id },
      data: {
        title: d.title ?? existing.title,
        idea: d.idea ?? existing.idea,
        stack: d.stack ?? existing.stack,
        status: d.status ?? existing.status,
        githubUrl: d.githubUrl !== undefined ? d.githubUrl || null : existing.githubUrl,
        deployUrl: d.deployUrl !== undefined ? d.deployUrl || null : existing.deployUrl,
        resumeBulletsJson:
          d.resumeBullets !== undefined
            ? JSON.stringify(d.resumeBullets)
            : existing.resumeBulletsJson,
      },
    });

    return NextResponse.json({ project });
  } catch (err) {
    console.error("PATCH /api/projects failed:", err);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Valid id query param required" }, { status: 400 });
    }
    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    console.error("DELETE /api/projects failed:", err);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
