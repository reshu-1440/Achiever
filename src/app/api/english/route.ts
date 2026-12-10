import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayLocalDate } from "@/lib/date";
import { englishActionSchema } from "@/lib/validators/phase2";

interface ConfidenceEntry {
  weekStart: string;
  rating: number;
}

async function getOrCreateEnglishProfile() {
  return prisma.englishProfile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      selfIntroScript:
        "Hi, I am a 3rd-year B.Tech CSE student specializing in AI & Machine Learning.",
      weeklyConfidenceJson: "[]",
    },
  });
}

export async function GET() {
  try {
    const [vocab, mistakes, prompts, profile] = await Promise.all([
      prisma.englishVocab.findMany({ orderBy: [{ date: "desc" }, { id: "desc" }] }),
      prisma.englishMistake.findMany({ orderBy: [{ resolved: "asc" }, { date: "desc" }, { id: "desc" }] }),
      prisma.speakingPrompt.findMany({ orderBy: [{ category: "asc" }, { id: "asc" }] }),
      getOrCreateEnglishProfile(),
    ]);

    return NextResponse.json({
      vocab,
      mistakes,
      prompts,
      profile,
      today: getTodayLocalDate(),
    });
  } catch (err) {
    console.error("GET /api/english failed:", err);
    return NextResponse.json({ error: "Failed to load English tracker" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = englishActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid English tracker payload" },
        { status: 400 }
      );
    }

    const today = getTodayLocalDate();
    const payload = parsed.data;

    switch (payload.action) {
      case "add_vocab": {
        const item = await prisma.englishVocab.create({
          data: {
            word: payload.word,
            meaning: payload.meaning,
            sentence: payload.sentence,
            date: payload.date ?? today,
          },
        });
        return NextResponse.json({ vocab: item }, { status: 201 });
      }
      case "delete_vocab": {
        await prisma.englishVocab.delete({ where: { id: payload.id } });
        return NextResponse.json({ deletedId: payload.id });
      }
      case "add_mistake": {
        const item = await prisma.englishMistake.create({
          data: {
            mistake: payload.mistake,
            correction: payload.correction,
            note: payload.note ?? null,
            date: payload.date ?? today,
          },
        });
        return NextResponse.json({ mistake: item }, { status: 201 });
      }
      case "toggle_mistake": {
        const item = await prisma.englishMistake.update({
          where: { id: payload.id },
          data: { resolved: payload.resolved },
        });
        return NextResponse.json({ mistake: item });
      }
      case "delete_mistake": {
        await prisma.englishMistake.delete({ where: { id: payload.id } });
        return NextResponse.json({ deletedId: payload.id });
      }
      case "add_prompt": {
        const item = await prisma.speakingPrompt.create({
          data: {
            category: payload.category,
            prompt: payload.prompt,
          },
        });
        return NextResponse.json({ prompt: item }, { status: 201 });
      }
      case "mark_prompt_used": {
        const item = await prisma.speakingPrompt.update({
          where: { id: payload.id },
          data: { lastUsedDate: payload.date ?? today },
        });
        return NextResponse.json({ prompt: item });
      }
      case "save_intro": {
        await getOrCreateEnglishProfile();
        const profile = await prisma.englishProfile.update({
          where: { id: 1 },
          data: { selfIntroScript: payload.selfIntroScript },
        });
        return NextResponse.json({ profile });
      }
      case "log_confidence": {
        const current = await getOrCreateEnglishProfile();
        let entries: ConfidenceEntry[] = [];
        try {
          entries = JSON.parse(current.weeklyConfidenceJson) as ConfidenceEntry[];
        } catch {
          entries = [];
        }
        const idx = entries.findIndex((e) => e.weekStart === payload.weekStart);
        if (idx >= 0) {
          entries[idx].rating = payload.rating;
        } else {
          entries.push({ weekStart: payload.weekStart, rating: payload.rating });
        }
        entries.sort((a, b) => a.weekStart.localeCompare(b.weekStart));

        const profile = await prisma.englishProfile.update({
          where: { id: 1 },
          data: { weeklyConfidenceJson: JSON.stringify(entries) },
        });
        return NextResponse.json({ profile });
      }
    }
  } catch (err) {
    console.error("POST /api/english failed:", err);
    return NextResponse.json({ error: "Failed to save English tracker action" }, { status: 500 });
  }
}
