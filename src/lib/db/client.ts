import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import type { Db } from "./state-sync";

const g = globalThis as unknown as { __gpPool?: Pool; __gpDb?: Db };

/**
 * Shared Drizzle client (Node runtime: `next dev` / `next start` on Render).
 * One pool per process; survives dev hot-reloads via globalThis.
 */
export function getDb(): Db {
  if (g.__gpDb) return g.__gpDb;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Local: run `npm run db:start` and copy .env.example to .env.local. Production: set it on Render (Neon connection string)."
    );
  }
  g.__gpPool ??= new Pool({ connectionString: url, max: 10 });
  g.__gpDb = drizzle({ client: g.__gpPool, schema });
  return g.__gpDb;
}
