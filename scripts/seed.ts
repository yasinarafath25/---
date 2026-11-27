/**
 * Idempotent seed — safe to re-run on any database (local or Neon).
 * Inserts the starter catalog, categories, collections, delivery zones,
 * coupons, banners and site settings. Rows that already exist are never
 * overwritten, so admin edits survive every deploy (Render runs this on build).
 *
 * The first Super Admin is created only when SEED_ADMIN_EMAIL and
 * SEED_ADMIN_PASSWORD are set (otherwise use `npm run admin:create`).
 */
import crypto from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { and, eq, like, ne, or, sql } from "drizzle-orm";
import { Pool } from "pg";
import * as schema from "../src/lib/db/schema";
import { insertMissing } from "../src/lib/db/state-sync";

const OLD_ADDRESS = "হোম কিচেন অপারেশন — ঢাকা, বাংলাদেশ (অ্যাডমিন প্যানেল থেকে আসল ঠিকানা নির্ধারণযোগ্য)";

async function fixOldSeedAddress(db: ReturnType<typeof drizzle<typeof schema>>) {
  await db.execute(
    sql`update site_settings set data = jsonb_set(data, '{address_bn}', to_jsonb(${"হোম কিচেন — ঢাকা, বাংলাদেশ"}::text))
        where id = 'general' and data->>'address_bn' = ${OLD_ADDRESS}`
  );
}

/**
 * Public read-only demo admin (NEXT_PUBLIC_DEMO_ADMIN_EMAIL / _PASSWORD).
 * Every page is visible (Super Admin role) but the app refuses all writes for
 * this email (src/lib/demo.ts). The password is reset on every deploy.
 */
async function ensureDemoAdmin(db: ReturnType<typeof drizzle<typeof schema>>) {
  const demoEmail = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const demoPassword = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "";
  if (!demoEmail) {
    // Demo turned off: a leftover demo account must not stay a working admin,
    // because without the env var nothing blocks its writes any more.
    const off = await db
      .update(schema.admin_users)
      .set({ is_active: false, updated_at: new Date() })
      .where(
        and(
          eq(schema.admin_users.is_active, true),
          sql`${schema.admin_users.user_id} in (select id from profiles where phone = 'demo-admin')`
        )
      )
      .returning({ id: schema.admin_users.user_id });
    if (off.length) console.log("✓ Demo admin disabled (NEXT_PUBLIC_DEMO_ADMIN_EMAIL is not set).");
    return;
  }
  if (demoPassword.length < 10) {
    console.warn("! Demo admin skipped: NEXT_PUBLIC_DEMO_ADMIN_PASSWORD must be 10+ characters.");
    return;
  }
  const { hashPasswordSync } = await import("../src/lib/seed-data");
  const hash = hashPasswordSync(demoPassword);
  const now = new Date();
  const [existing] = await db
    .select({ id: schema.profiles.id })
    .from(schema.profiles)
    .where(sql`lower(${schema.profiles.email}) = ${demoEmail}`)
    .limit(1);
  const userId = existing?.id ?? crypto.randomUUID();
  if (existing) {
    await db
      .update(schema.profiles)
      .set({ password_hash: hash, is_active: true, full_name: "ডেমো অ্যাডমিন", updated_at: now })
      .where(eq(schema.profiles.id, userId));
  } else {
    await db.insert(schema.profiles).values({
      id: userId,
      full_name: "ডেমো অ্যাডমিন",
      phone: "demo-admin",
      email: demoEmail,
      password_hash: hash,
    });
  }
  await db
    .insert(schema.admin_users)
    .values({ user_id: userId, role: "SUPER_ADMIN", is_active: true })
    .onConflictDoUpdate({
      target: schema.admin_users.user_id,
      set: { role: "SUPER_ADMIN", is_active: true, updated_at: now },
    });
  console.log(`✓ Demo admin ${demoEmail} is ready (read-only).`);
}

async function main() {
  const url = (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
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
    // Upgrade seed sample photos / old illustrations to each pitha's real photo —
    // only rows still flagged is_placeholder (never an admin upload).
    const photos = state.product_images.filter((img) => img.url.startsWith("/images/pitha/"));
    let upgraded = 0;
    for (const img of photos) {
      const res = await db
        .update(schema.product_images)
        .set({ url: img.url })
        .where(
          and(
            eq(schema.product_images.product_id, img.product_id),
            eq(schema.product_images.is_placeholder, true),
            ne(schema.product_images.url, img.url),
            or(like(schema.product_images.url, "/images/products/%"), like(schema.product_images.url, "/images/pitha/%.webp"))
          )
        )
        .returning({ id: schema.product_images.id });
      upgraded += res.length;
    }
    // Pitha whose photo was dropped go back to their sample photo.
    const fallbacks = state.product_images.filter((img) => img.url.startsWith("/images/products/"));
    for (const img of fallbacks) {
      const res = await db
        .update(schema.product_images)
        .set({ url: img.url })
        .where(
          and(
            eq(schema.product_images.product_id, img.product_id),
            eq(schema.product_images.is_placeholder, true),
            like(schema.product_images.url, "/images/pitha/%.webp")
          )
        )
        .returning({ id: schema.product_images.id });
      upgraded += res.length;
    }
    if (upgraded) console.log(`✓ ${upgraded} placeholder images updated to real pitha photos`);

    // Old seed address told customers to "set it from the admin panel" — replace
    // it only if the admin never changed it.
    await fixOldSeedAddress(db);

    const added = Object.entries(counts).filter(([, n]) => n > 0);
    if (added.length === 0) {
      console.log("✓ Seed: everything already present — nothing changed.");
    } else {
      console.log("✓ Seed inserted:");
      for (const [table, n] of added) console.log(`   ${table}: ${n}`);
    }
    if (withAdmin) console.log(`✓ Super Admin ${email} is present.`);
    await ensureDemoAdmin(db);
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
