import { execSync } from "node:child_process";

const dbUrl = process.env.DATABASE_URL ?? "";
const usePostgres =
  process.env.VERCEL === "1" ||
  dbUrl.startsWith("postgres://") ||
  dbUrl.startsWith("postgresql://");

const schema = usePostgres ? "prisma/schema.postgres.prisma" : "prisma/schema.prisma";
console.log(`[prisma-generate] Using ${schema}`);

execSync(`npx prisma generate --schema=${schema}`, { stdio: "inherit" });
