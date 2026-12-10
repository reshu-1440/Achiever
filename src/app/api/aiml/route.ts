import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAimlSchema, updateAimlSchema } from "@/lib/validators/phase2";

export async function GET() {
  try {
    const topics = await prisma.aiMlTopic.findMany({
      orderBy: [{ month: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
    });
    return NextResponse.json({ topics });
  } catch (err) {
    console.error("GET /api/aiml failed:", err);
    return NextResponse.json({ error: "Failed to load AI/ML topics" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createAimlSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid AI/ML topic payload" },
        { status: 400 }
      );
    }

    const resources = parsed.data.resourceUrl ? [parsed.data.resourceUrl] : [];
    const maxOrder = await prisma.aiMlTopic.aggregate({ _max: { sortOrder: true } });

    const created = await prisma.aiMlTopic.create({
      data: {
        month: parsed.data.month,
        title: parsed.data.title,
        category: parsed.data.category,
        resourcesJson: JSON.stringify(resources),
        status: "NOT_STARTED",
        sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      },
    });

    return NextResponse.json({ topic: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/aiml failed:", err);
    return NextResponse.json({ error: "Failed to create AI/ML topic" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateAimlSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid AI/ML update" },
        { status: 400 }
      );
    }

    const existing = await prisma.aiMlTopic.findUnique({
      where: { id: parsed.data.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    let nextResourcesJson = existing.resourcesJson;
    if (parsed.data.addResourceUrl) {
      let current: string[] = [];
      try {
        current = JSON.parse(existing.resourcesJson) as string[];
      } catch {
        current = [];
      }
      if (!current.includes(parsed.data.addResourceUrl)) {
        current.push(parsed.data.addResourceUrl);
      }
      nextResourcesJson = JSON.stringify(current);
    }

    const updated = await prisma.aiMlTopic.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status ?? existing.status,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
        miniProjectLink:
          parsed.data.miniProjectLink !== undefined
            ? parsed.data.miniProjectLink || null
            : existing.miniProjectLink,
        resourcesJson: nextResourcesJson,
      },
    });

    return NextResponse.json({ topic: updated });
  } catch (err) {
    console.error("PATCH /api/aiml failed:", err);
    return NextResponse.json({ error: "Failed to update AI/ML topic" }, { status: 500 });
  }
}
