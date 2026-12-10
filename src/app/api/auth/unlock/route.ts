import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  constantTimeEqual,
  PASSCODE_COOKIE_NAME,
  signPasscodeToken,
} from "@/lib/auth/passcode";

const unlockSchema = z.object({
  passcode: z.string().min(1, "Passcode is required").max(128),
});

export async function POST(request: NextRequest) {
  const expected = process.env.APP_PASSCODE?.trim();
  if (!expected) {
    return NextResponse.json({ unlocked: true });
  }

  try {
    const body = await request.json();
    const parsed = unlockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid passcode" },
        { status: 400 }
      );
    }

    if (!constantTimeEqual(parsed.data.passcode.trim(), expected)) {
      return NextResponse.json({ error: "Incorrect passcode" }, { status: 401 });
    }

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const token = await signPasscodeToken(expected, process.env.AUTH_SECRET ?? "");
    const res = NextResponse.json({ unlocked: true });
    res.cookies.set(PASSCODE_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ unlocked: false });
  res.cookies.set(PASSCODE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return res;
}
