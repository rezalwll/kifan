import { PrismaPg } from "@prisma/adapter-pg";

export * from "./generated/client.js";

export function databaseAdapter(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL is required for database access");
  const parsed = new URL(url);
  const schema = parsed.searchParams.get("schema") ?? "public";
  parsed.searchParams.delete("schema");
  return new PrismaPg(
    { connectionString: parsed.toString(), connectionTimeoutMillis: 10_000 },
    { schema },
  );
}
