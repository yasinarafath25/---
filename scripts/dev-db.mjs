// Local development PostgreSQL (real Postgres 17 binaries via embedded-postgres).
// Data persists in ./.data/pg. Never used in production. Same as FreshMart.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";

const dir = "./.data/pg";
const port = Number(process.env.DEV_DB_PORT ?? 54330);
const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: "postgres",
  password: "postgres",
  port,
  persistent: true,
  // UTF-8 regardless of the OS code page (Windows defaults to WIN1252, which rejects বাংলা and ৳).
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

if (!existsSync(dir)) {
  await pg.initialise();
}
await pg.start();
try {
  await pg.createDatabase("pithaghor");
} catch {
  /* already exists */
}
console.log(`Dev Postgres running: postgres://postgres:postgres@localhost:${port}/pithaghor`);
const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
