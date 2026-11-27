/**
 * Vitest global setup: a throw-away PostgreSQL (embedded-postgres) on port 54331
 * with all migrations applied. Never touches the dev database (54330) or Neon.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

export const TEST_DB_PORT = 54331;
export const TEST_DB_URL = `postgres://postgres:postgres@localhost:${TEST_DB_PORT}/pithaghor_test`;

export default async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gp-testdb-"));
  const pg = new EmbeddedPostgres({
    databaseDir: dir,
    user: "postgres",
    password: "postgres",
    port: TEST_DB_PORT,
    persistent: false,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase("pithaghor_test");

  const pool = new Pool({ connectionString: TEST_DB_URL });
  await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
  await pool.end();

  return async () => {
    await pg.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  };
}
