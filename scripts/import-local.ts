/**
 * One-time move of the old JSON store (data/local-store.json) into PostgreSQL.
 * Rows that already exist in the database are skipped, never overwritten.
 *
 *   npm run db:import-local                     # default file
 *   npm run db:import-local -- path/to/file.json
 */
import fs from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/lib/db/schema";
import { insertMissing } from "../src/lib/db/state-sync";
import type { DatabaseState } from "../src/lib/seed-data";

async function main() {
  const file = path.resolve(process.argv[2] ?? "data/local-store.json");
  if (!fs.existsSync(file)) {
    console.error(`✗ ${file} not found — nothing to import.`);
    process.exit(1);
  }
  const state = JSON.parse(fs.readFileSync(file, "utf8")) as DatabaseState;
  for (const key of [
    "profiles", "admin_users", "categories", "products", "product_variants", "product_images",
    "inventory", "product_availability", "seasonal_collections", "collection_products", "carts",
    "cart_items", "delivery_zones", "delivery_charges", "customer_addresses", "coupons", "orders",
    "order_items", "payments", "reviews", "banners", "contact_messages", "newsletter_subscribers",
    "audit_logs",
  ] as const) {
    (state as unknown as Record<string, unknown[]>)[key] ??= [];
  }

  const pool = new Pool({ connectionString: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL) });
  const db = drizzle({ client: pool, schema });
  try {
    const counts = await db.transaction((tx) => insertMissing(tx, state));
    console.log(`✓ Imported from ${path.relative(process.cwd(), file)}:`);
    for (const [table, n] of Object.entries(counts)) if (n > 0) console.log(`   ${table}: ${n}`);
    console.log("  (existing rows were left unchanged)");
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
