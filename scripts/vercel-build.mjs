import { execSync } from "node:child_process";

const dbUrl = process.env.DATABASE_URL ?? "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (!isPostgres) {
  console.error(
    "[vercel-build] ERROR: DATABASE_URL must be a PostgreSQL connection string (e.g. from Neon) on Vercel."
  );
  process.exit(1);
}

const schema = "prisma/schema.postgres.prisma";

console.log("[vercel-build] 1/4 Generating PostgreSQL Prisma Client...");
execSync(`npx prisma generate --schema=${schema}`, { stdio: "inherit" });

console.log("[vercel-build] 2/4 Syncing PostgreSQL schema with Neon...");
execSync(`npx prisma db push --schema=${schema} --skip-generate`, {
  stdio: "inherit",
});

console.log("[vercel-build] 3/4 Seeding starter data (idempotent)...");
execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });

console.log("[vercel-build] 4/4 Building Next.js production bundle...");
execSync("npx next build --webpack", { stdio: "inherit" });
