import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getSessionUser } from "@/lib/auth/session";
import { roleHasPermission } from "@/lib/services/ecommerce-engine";
import { verifySameOriginRequest } from "@/lib/security/origin";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// Strictly allow raster image formats only (NO SVG to eliminate stored XSS vectors)
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function matchesRasterMagicBytes(bytes: Buffer, mime: string): boolean {
  if (bytes.length < 12) return false;
  switch (mime) {
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case "image/webp":
      return (
        bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
        bytes.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif":
      return bytes.subarray(4, 8).toString("ascii") === "ftyp";
    default:
      return false;
  }
}

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, message: "অবৈধ অনুরোধের উৎস (CSRF সুরক্ষা)" },
      { status: 403 }
    );
  }

  const session = await getSessionUser();
  if (
    !session ||
    !session.adminRole ||
    (!roleHasPermission(session.adminRole, "catalog:write") &&
      !roleHasPermission(session.adminRole, "content:write"))
  ) {
    return NextResponse.json(
      { ok: false, message: "অনুমোদন নেই (403 Forbidden)" },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, message: "কোনো ছবি নির্বাচন করা হয়নি" },
      { status: 400 }
    );
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      {
        ok: false,
        message: "শুধুমাত্র JPG, PNG, WEBP বা AVIF ছবি আপলোড করা যাবে (SVG অনুমোদিত নয়)",
      },
      { status: 400 }
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { ok: false, message: "ছবির সাইজ সর্বোচ্চ ৫ মেগাবাইট হতে পারবে" },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesRasterMagicBytes(bytes, file.type)) {
    return NextResponse.json(
      {
        ok: false,
        message: "ফাইলটির আসল ফরম্যাট বৈধ ছবির সাথে মেলেনি",
      },
      { status: 400 }
    );
  }

  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  // Use Supabase Storage if configured
  const supaAdmin = createSupabaseAdminClient();
  if (supaAdmin) {
    const { error } = await supaAdmin.storage
      .from("products")
      .upload(fileName, bytes, { contentType: file.type, upsert: false });
    if (!error) {
      const { data } = supaAdmin.storage.from("products").getPublicUrl(fileName);
      return NextResponse.json({ ok: true, url: data.publicUrl });
    }
  }

  // Local uploads directory fallback
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadDir, fileName), bytes);

  return NextResponse.json({ ok: true, url: `/uploads/${fileName}` });
}
