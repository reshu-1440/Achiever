export const PASSCODE_COOKIE_NAME = "achiever_session";
const PAYLOAD_TEXT = "achiever-unlocked-v1";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Constant-time string comparison to avoid timing side channels.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Signs an HMAC-SHA256 session token using Web Crypto (works in Node & Edge).
 */
export async function signPasscodeToken(
  passcode: string,
  extraSecret = ""
): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = encoder.encode(`${passcode}::${extraSecret}`);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    encoder.encode(PAYLOAD_TEXT)
  );
  return toHex(sig);
}

export async function verifyPasscodeToken(
  token: string | undefined,
  passcode: string,
  extraSecret = ""
): Promise<boolean> {
  if (!token || !passcode) return false;
  const expected = await signPasscodeToken(passcode, extraSecret);
  return constantTimeEqual(token, expected);
}
