import { NextRequest, NextResponse } from "next/server";
import {
  PASSCODE_COOKIE_NAME,
  verifyPasscodeToken,
} from "@/lib/auth/passcode";

/**
 * Next.js 16 Proxy guard.
 * - Locally (when APP_PASSCODE env var is unset): completely transparent (1-click access).
 * - On Vercel (when APP_PASSCODE is set): protects all pages and APIs with an HMAC cookie.
 */
export async function proxy(request: NextRequest) {
  const passcode = process.env.APP_PASSCODE?.trim();
  if (!passcode) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  // Always allow unlock endpoint
  if (pathname.startsWith("/api/auth/unlock")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(PASSCODE_COOKIE_NAME)?.value;
  const extraSecret = process.env.AUTH_SECRET ?? "";
  const isUnlocked = await verifyPasscodeToken(token, passcode, extraSecret);

  if (pathname === "/unlock") {
    if (isUnlocked) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (!isUnlocked) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Passcode required" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/unlock", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|manifest\\.json|.*\\.svg$).*)",
  ],
};
