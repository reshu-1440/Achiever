import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { saveWeeklyReviewSchema } from "@/lib/validators/phase3";

export async function GET() {
  try {
    const reviews = await prisma.weeklyReview.findMany({
      orderBy: [{ weekStartDate: "desc" }],
    });
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to load weekly reviews" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = saveWeeklyReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid weekly review" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const review = await prisma.weeklyReview.upsert({
      where: { weekStartDate: d.weekStartDate },
      update: {
        wentWell: d.wentWell,
        wasHard: d.wasHard,
        toChange: d.toChange,
      },
      create: {
        weekStartDate: d.weekStartDate,
        wentWell: d.wentWell,
        wasHard: d.wasHard,
        toChange: d.toChange,
      },
    });

    return NextResponse.json({ review });
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to save weekly review" }, { status: 500 });
  }
}
