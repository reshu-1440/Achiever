import { NextRequest, NextResponse } from "next/server";
import { getOrCreateSettings } from "@/lib/planner/service";
import { buildStudentStatsSnapshot, callGeminiGenerate } from "@/lib/ai/gemini";
import { coachChatRequestSchema } from "@/lib/validators/phase5";

export async function POST(request: NextRequest) {
  try {
    const settings = await getOrCreateSettings();
    if (!settings.geminiApiKey) {
      return NextResponse.json(
        { error: "Add your Gemini API key in Settings to chat with your coach." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = coachChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message" },
        { status: 400 }
      );
    }

    const snapshot = await buildStudentStatsSnapshot();
    const systemInstruction = [
      "You are a concise, encouraging senior engineering mentor coaching a 3rd-year B.Tech CSE (AI & ML) student in India.",
      "Their stack: DSA in C++, AI/ML in Python, full-stack in React/Node, and daily English practice.",
      "Give practical, specific, actionable advice grounded in their live stats below:",
      JSON.stringify(snapshot),
    ].join("\n");

    const contents = [
      ...parsed.data.history.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      })),
      {
        role: "user" as const,
        parts: [{ text: parsed.data.message }],
      },
    ];

    const aiRes = await callGeminiGenerate({
      apiKey: settings.geminiApiKey,
      systemInstruction,
      contents,
    });

    if (!aiRes.ok) {
      return NextResponse.json({ error: aiRes.error }, { status: 502 });
    }

    return NextResponse.json({ reply: aiRes.text });
  } catch (err) {
    console.error("POST /api/ai/coach failed:", err);
    return NextResponse.json(
      { error: "Failed to get response from AI coach" },
      { status: 500 }
    );
  }
}
