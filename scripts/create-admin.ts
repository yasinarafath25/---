/**
 * Create a Super Admin, or reset an existing account's password and make it Super Admin.
 * Same flow as FreshMart.
 *
 * Interactive (password hidden — PowerShell, CMD and Bash):
 *   npm run admin:create
 *
 * Non-interactive (CI): set ADMIN_EMAIL, ADMIN_PASSWORD, optionally ADMIN_NAME and ADMIN_PHONE.
 *   PowerShell: use single quotes around the password ($ inside double quotes is a variable!)
 *
 * Also clears the admin sign-in lockout and verifies the stored password.
 */
import crypto from "node:crypto";
import { createInterface } from "node:readline";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, like, sql } from "drizzle-orm";
import { Pool } from "pg";
import * as s from "../src/lib/db/schema";
import { hashPasswordSync, verifyPasswordSync } from "../src/lib/seed-data";

let rl: ReturnType<typeof createInterface> | null = null;
let masking = false;
let currentQuestion = "";
const lines: string[] = [];
const waiters: ((line: string) => void)[] = [];

function reader() {
  if (rl) return rl;
  const isTty = !!process.stdin.isTTY;
  rl = createInterface({ input: process.stdin, output: isTty ? process.stdout : undefined, terminal: isTty });
  const r = rl as unknown as { _writeToOutput?: (s: string) => void; output?: NodeJS.WriteStream };
  if (isTty && r.output) {
    const out = r.output;
    r._writeToOutput = (str: string) => {
      if (!masking || str.includes(currentQuestion)) out.write(str);
      else if (/^[\r\n]+$/.test(str)) out.write("\n");
      else out.write("*".repeat(str.length));
    };
  }
  rl.on("line", (line) => {
    const w = waiters.shift();
    if (w) w(line);
    else lines.push(line);
  });
  return rl;
}

function ask(question: string, hidden = false): Promise<string> {
  const r = reader();
  currentQuestion = question;
  masking = hidden;
  if (process.stdin.isTTY) {
    r.setPrompt(question);
    r.prompt();
  } else {
    process.stdout.write(question + (hidden ? "(hidden)\n" : "\n"));
  }
  return new Promise((resolve) => {
    const done = (line: string) => {
      masking = false;
      resolve(line.replace(/[\r\n]+$/, ""));
    };
    const queued = lines.shift();
    if (queued !== undefined) done(queued);
    else waiters.push(done);
  });
}

async function main() {
  const interactive = !process.env.ADMIN_PASSWORD;
  let email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  let name = process.env.ADMIN_NAME?.trim() ?? "";
  let phone = process.env.ADMIN_PHONE?.trim() ?? "";
  let password = process.env.ADMIN_PASSWORD ?? "";

  if (interactive) {
    console.log("Create / reset a Ghoroa Pithaghor Super Admin\n");
    if (!email) email = (await ask("Email: ")).trim().toLowerCase();
    if (!name) name = (await ask("Name (Enter for 'Store Admin'): ")).trim();
    if (!phone) phone = (await ask("Mobile (01XXXXXXXXX, Enter to skip): ")).trim();
    password = await ask("Password (min 10 characters): ", true);
    const again = await ask("Repeat password: ", true);
    rl?.close();
    if (password !== again) {
      console.error("\n✗ Passwords do not match. Nothing was changed.");
      process.exit(1);
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("✗ Please enter a valid email address.");
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("✗ Password must be at least 10 characters. Nothing was changed.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL) });
  const db = drizzle({ client: pool, schema: s });
  try {
    const hash = hashPasswordSync(password);
    const now = new Date();
    const [existing] = await db
      .select()
      .from(s.profiles)
      .where(sql`lower(${s.profiles.email}) = ${email}`)
      .limit(1);

    let userId: string;
    if (existing) {
      await db
        .update(s.profiles)
        .set({ password_hash: hash, is_active: true, updated_at: now, ...(name ? { full_name: name } : {}) })
        .where(eq(s.profiles.id, existing.id));
      userId = existing.id;
      console.log(`✓ Updated ${email}: password reset, account active.`);
    } else {
      userId = crypto.randomUUID();
      await db.insert(s.profiles).values({
        id: userId,
        full_name: name || "Store Admin",
        phone: phone || `admin-${userId.slice(0, 8)}`,
        email,
        password_hash: hash,
      });
      console.log(`✓ Created account ${email}.`);
    }

    await db
      .insert(s.admin_users)
      .values({ user_id: userId, role: "SUPER_ADMIN", is_active: true })
      .onConflictDoUpdate({
        target: s.admin_users.user_id,
        set: { role: "SUPER_ADMIN", is_active: true, updated_at: now },
      });
    console.log("✓ Role: Super Admin (সুপার অ্যাডমিন).");

    const cleared = await db
      .delete(s.rate_limits)
      .where(like(s.rate_limits.key, "admin-login:%"))
      .returning({ key: s.rate_limits.key });
    if (cleared.length) console.log("✓ Admin sign-in lockout cleared.");

    const [row] = await db.select().from(s.profiles).where(eq(s.profiles.id, userId)).limit(1);
    if (!row || !verifyPasswordSync(password, row.password_hash ?? undefined)) {
      console.error("✗ Verification failed — please run the command again.");
      process.exit(1);
    }
    console.log(
      `✓ Password verified. Sign in at ${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/admin/login`
    );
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
