import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import {
  createInternshipSchema,
  updateInternshipSchema,
} from "@/lib/validators/phase3";

export async function GET() {
  try {
    const applications = await prisma.internshipApplication.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });
    return NextResponse.json({ applications, today: getTodayLocalDate() });
  } catch (err) {
    console.error("GET /api/internships failed:", err);
    return NextResponse.json(
      { error: "Failed to load internship applications" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createInternshipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid internship payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const today = getTodayLocalDate();
    const autoAppliedDate =
      d.appliedDate || (d.stage !== "WISHLIST" ? today : null);

    const application = await prisma.internshipApplication.create({
      data: {
        company: d.company,
        role: d.role,
        link: d.link || null,
        stage: d.stage,
        appliedDate: autoAppliedDate,
        referral: d.referral || null,
        followUpDate: d.followUpDate || null,
        notes: d.notes || null,
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    console.error("POST /api/internships failed:", err);
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = updateInternshipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid internship update" },
        { status: 400 }
      );
    }

    const existing = await prisma.internshipApplication.findUnique({
      where: { id: parsed.data.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const d = parsed.data;
    const nextStage = d.stage ?? existing.stage;
    const today = getTodayLocalDate();
    const nextAppliedDate =
      d.appliedDate !== undefined
        ? d.appliedDate || null
        : existing.appliedDate ?? (nextStage !== "WISHLIST" ? today : null);

    const application = await prisma.internshipApplication.update({
      where: { id: existing.id },
      data: {
        company: d.company ?? existing.company,
        role: d.role ?? existing.role,
        link: d.link !== undefined ? d.link || null : existing.link,
        stage: nextStage,
        appliedDate: nextAppliedDate,
        referral: d.referral !== undefined ? d.referral || null : existing.referral,
        followUpDate:
          d.followUpDate !== undefined ? d.followUpDate || null : existing.followUpDate,
        notes: d.notes !== undefined ? d.notes || null : existing.notes,
      },
    });

    return NextResponse.json({ application });
  } catch (err) {
    console.error("PATCH /api/internships failed:", err);
    return NextResponse.json(
      { error: "Failed to update application" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Valid id query param required" }, { status: 400 });
    }
    await prisma.internshipApplication.delete({ where: { id } });
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    console.error("DELETE /api/internships failed:", err);
    return NextResponse.json(
      { error: "Failed to delete application" },
      { status: 500 }
    );
  }
}
