import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { media } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

/** Serves admin-uploaded images stored in the `media` table: /media/<id>.<ext> */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const id = file.replace(/\.[a-z0-9]+$/i, "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return new Response("Not found", { status: 404 });
  }
  const [row] = await getDb().select().from(media).where(eq(media.id, id)).limit(1);
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.content_type,
      "Content-Length": String(row.size),
      // ids are immutable: a new upload always gets a new id
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
