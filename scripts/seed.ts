/**
 * Idempotent seed — safe to re-run on any database (local or Neon).
 * Inserts the starter catalog, categories, collections, delivery zones,
 * coupons, banners and site settings. Rows that already exist are never
 * overwritten, so admin edits survive every deploy (Render runs this on build).
 *
 * The first Super Admin is created only when SEED_ADMIN_EMAIL and
 * SEED_ADMIN_PASSWORD are set (otherwise use `npm run admin:create`).
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/lib/db/schema";
import { insertMissing } from "../src/lib/db/state-sync";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("✗ DATABASE_URL is not set (copy .env.example to .env.local).");
    process.exit(1);
  }

  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "";
  const withAdmin = Boolean(email && password.length >= 10);
  if (withAdmin) {
    process.env.BOOTSTRAP_ADMIN_EMAIL = email;
    process.env.BOOTSTRAP_ADMIN_PASSWORD = password;
  } else if (email || password) {
    console.warn("! SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD ignored (password must be 10+ characters).");
  }

  const { createInitialSeedState } = await import("../src/lib/seed-data");
  const state = createInitialSeedState();

  if (!withAdmin) {
    // Never create the built-in demo admin with a default password.
    const adminIds = new Set(state.admin_users.map((a) => a.user_id));
    state.admin_users = [];
    state.profiles = state.profiles.filter((p) => !adminIds.has(p.id));
  }

  const pool = new Pool({ connectionString: url });
  const db = drizzle({ client: pool, schema });
  try {
    const counts = await db.transaction((tx) => insertMissing(tx, state));
    const added = Object.entries(counts).filter(([, n]) => n > 0);
    if (added.length === 0) {
      console.log("✓ Seed: everything already present — nothing changed.");
    } else {
      console.log("✓ Seed inserted:");
      for (const [table, n] of added) console.log(`   ${table}: ${n}`);
    }
    if (withAdmin) console.log(`✓ Super Admin ${email} is present.`);
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error(
    e instanceof Error && "code" in e && e.code === "ECONNREFUSED"
      ? "✗ Cannot reach the database. Start it first with `npm run db:start`."
      : e
  );
  process.exit(1);
});
