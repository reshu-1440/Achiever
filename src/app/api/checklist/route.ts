import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createChecklistSchema,
  updateChecklistSchema,
} from "@/lib/validators/phase3";

export async function GET() {
  try {
    const items = await prisma.profileChecklistItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/checklist failed:", err);
    return NextResponse.json({ error: "Failed to load checklist" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createChecklistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checklist item" },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.profileChecklistItem.aggregate({
      _max: { sortOrder: true },
    });

    const item = await prisma.profileChecklistItem.create({
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        url: parsed.data.url || null,
        sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/checklist failed:", err);
    return NextResponse.json({ error: "Failed to add checklist item" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateChecklistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checklist update" },
        { status: 400 }
      );
    }

    const existing = await prisma.profileChecklistItem.findUnique({
      where: { id: parsed.data.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Checklist item not found" }, { status: 404 });
    }

    const item = await prisma.profileChecklistItem.update({
      where: { id: existing.id },
      data: {
        isDone: parsed.data.isDone ?? existing.isDone,
        url: parsed.data.url !== undefined ? parsed.data.url || null : existing.url,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      },
    });

    return NextResponse.json({ item });
  } catch (err) {
    console.error("PATCH /api/checklist failed:", err);
    return NextResponse.json({ error: "Failed to update checklist item" }, { status: 500 });
  }
}
