import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";

/**
 * Fixed-window rate limiter stored in PostgreSQL (`rate_limits` table), so the
 * limit holds across every server instance and restart — same approach as
 * FreshMart / Bangal Footwear.
 */
export async function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const windowSec = Math.max(1, Math.ceil(params.windowMs / 1000));
  const res = await getDb().execute<{ count: number; reset_at: Date | string }>(sql`
    INSERT INTO rate_limits (key, count, reset_at)
    VALUES (${params.key}, 1, now() + make_interval(secs => ${windowSec}))
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.count + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at < now() THEN excluded.reset_at ELSE rate_limits.reset_at END
    RETURNING count, reset_at`);
  const row = res.rows[0];
  const count = Number(row?.count ?? 0);
  if (count <= params.limit) return { allowed: true, retryAfterSec: 0 };
  const resetAt = row?.reset_at ? new Date(row.reset_at).getTime() : Date.now() + params.windowMs;
  return {
    allowed: false,
    retryAfterSec: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)),
  };
}
