import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  constantTimeEqual,
  signPasscodeToken,
  verifyPasscodeToken,
} from "@/lib/auth/passcode";

describe("passcode auth token helpers", () => {
  it("signs and verifies valid tokens and rejects wrong passcode or tampered tokens", async () => {
    const token = await signPasscodeToken("2468", "secret-salt");
    expect(await verifyPasscodeToken(token, "2468", "secret-salt")).toBe(true);
    expect(await verifyPasscodeToken(token, "9999", "secret-salt")).toBe(false);
    expect(await verifyPasscodeToken(`${token}x`, "2468", "secret-salt")).toBe(false);
    expect(await verifyPasscodeToken(undefined, "2468", "secret-salt")).toBe(false);
  });

  it("constantTimeEqual handles matching and differing strings safely", () => {
    expect(constantTimeEqual("abc123", "abc123")).toBe(true);
    expect(constantTimeEqual("abc123", "abc124")).toBe(false);
    expect(constantTimeEqual("abc", "abcd")).toBe(false);
  });
});

describe("Prisma SQLite and Postgres schema parity", () => {
  it("keeps all models identical between schema.prisma and schema.postgres.prisma", () => {
    const root = process.cwd();
    const sqliteRaw = fs.readFileSync(path.join(root, "prisma", "schema.prisma"), "utf8");
    const pgRaw = fs.readFileSync(path.join(root, "prisma", "schema.postgres.prisma"), "utf8");

    const stripHeader = (src: string) => {
      const idx = src.indexOf("model AppSettings");
      return idx >= 0
        ? src
            .slice(idx)
            .replace(/\r\n/g, "\n")
            .replace(/[ \t]+/g, " ")
            .trim()
        : "";
    };

    expect(stripHeader(sqliteRaw)).not.toBe("");
    expect(stripHeader(pgRaw)).toBe(stripHeader(sqliteRaw));
  });
});
