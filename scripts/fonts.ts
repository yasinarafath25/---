/**
 * The Li Shohid Abu Sayed (Lipighor) TTFs must not be uploaded to GitHub
 * (licence rule 2), so they are git-ignored. Render builds from GitHub, so the
 * files are kept in the database's `media` table instead and written back to
 * src/app/fonts/ before `next build`.
 *
 *   npm run fonts:upload   — once, from a machine that has the TTFs
 *   npm run fonts:fetch    — runs automatically in `render:build`
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

const DIR = path.join(process.cwd(), "src", "app", "fonts");
// Fixed ids so fetch knows where to look (media ids are uuid-shaped).
const FONTS = [
  { id: "5a1d0f00-0000-4000-8000-000000000001", file: "ShohidAbuSayed-Regular.ttf" },
  { id: "5a1d0f00-0000-4000-8000-000000000002", file: "ShohidAbuSayed-Italic.ttf" },
];

async function main() {
  const mode = process.argv[2];
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const pool = new Pool({ connectionString: url });
  try {
    if (mode === "upload") {
      for (const f of FONTS) {
        const bytes = readFileSync(path.join(DIR, f.file));
        await pool.query(
          `insert into media (id, content_type, bytes, size, uploaded_by)
           values ($1, 'font/ttf', $2, $3, 'fonts:upload')
           on conflict (id) do update set bytes = excluded.bytes, size = excluded.size`,
          [f.id, bytes, bytes.length]
        );
        console.log(`✓ uploaded ${f.file} (${bytes.length} bytes)`);
      }
    } else if (mode === "fetch") {
      mkdirSync(DIR, { recursive: true });
      for (const f of FONTS) {
        const dest = path.join(DIR, f.file);
        if (existsSync(dest)) {
          console.log(`✓ ${f.file} already present`);
          continue;
        }
        const { rows } = await pool.query("select bytes from media where id = $1", [f.id]);
        if (!rows[0]) {
          throw new Error(
            `${f.file} is not in the database. Run \`npm run fonts:upload\` once from a computer that has the font files.`
          );
        }
        writeFileSync(dest, rows[0].bytes);
        console.log(`✓ fetched ${f.file}`);
      }
    } else {
      throw new Error("Usage: tsx scripts/fonts.ts upload|fetch");
    }
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error("✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
