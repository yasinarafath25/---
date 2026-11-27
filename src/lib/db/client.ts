import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import type { Db } from "./state-sync";

const g = globalThis as unknown as { __gpPool?: Pool; __gpDb?: Db };

/**
 * Shared Drizzle client (Node runtime: `next dev` / `next start` on Render).
 * One pool per process; survives dev hot-reloads via globalThis.
 *
 * Neon: DATABASE_URL is the *pooled* (-pooler, PgBouncer transaction mode)
 * string — right for a long-running server with node-postgres. All our locks
 * are transaction-scoped (pg_advisory_xact_lock), so pooling is safe.
 * Migrations use DATABASE_URL_UNPOOLED (see drizzle.config.ts).
 */
export function getDb(): Db {
  if (g.__gpDb) return g.__gpDb;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Local: run `npm run db:start` and copy .env.example to .env.local. Production: set it on Render (Neon connection string)."
    );
  }
  g.__gpPool ??= new Pool({
    connectionString: url,
    max: 10,
    // Neon computes scale to zero; the first query after a suspend can take a
    // few hundred ms to wake it, so allow a generous connect timeout.
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 30_000,
  });
  // Neon may close idle connections; don't let that crash the process.
  g.__gpPool.on("error", (err) => console.error("[db] idle client error:", err.message));
  g.__gpDb = drizzle({ client: g.__gpPool, schema });
  return g.__gpDb;
}
