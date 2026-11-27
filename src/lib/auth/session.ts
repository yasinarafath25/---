import { DEMO_BLOCK_MESSAGE, isDemoEmail } from "@/lib/demo";
import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Repository } from "@/lib/repositories/store";
import { roleHasPermission } from "@/lib/services/ecommerce-engine";
import type { AdminRole, Profile } from "@/types/domain";

const SESSION_COOKIE = "gp_session";
const RECEIPT_COOKIE = "gp_order_receipt";
const PLACEHOLDER_SECRET =
  "replace-with-strong-32-byte-random-secret-in-production";

let cachedRuntimeSecret: string | null = null;

function getSigningSecret(): string {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32 && envSecret !== PLACEHOLDER_SECRET) {
    return envSecret;
  }

  if (cachedRuntimeSecret) return cachedRuntimeSecret;

  if (process.env.NODE_ENV === "production" && process.env.ALLOW_EPHEMERAL_SESSION_SECRET !== "1") {
    // On Render the disk is wiped on every deploy, so a generated secret would
    // silently log everyone out — and must never be guessable.
    throw new Error(
      "AUTH_SESSION_SECRET is missing or shorter than 32 characters. Set it in the Render environment (Generate value)."
    );
  }

  // Store an auto-generated cryptographic secret inside gitignored data/.dev-secret
  // so no static secret ever exists in source code while preserving local dev sessions.
  const secretPath = path.join(process.cwd(), "data", ".dev-secret");
  try {
    const dir = path.dirname(secretPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(secretPath)) {
      const stored = fs.readFileSync(secretPath, "utf8").trim();
      if (stored.length >= 32) {
        cachedRuntimeSecret = stored;
        return stored;
      }
    }
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretPath, generated, { encoding: "utf8", mode: 0o600 });
    cachedRuntimeSecret = generated;
    return generated;
  } catch {
    cachedRuntimeSecret = crypto.randomBytes(32).toString("hex");
    return cachedRuntimeSecret;
  }
}

interface SignedPayload {
  sub: string;
  scope: "session" | "receipt";
  exp: number;
}

function signToken(payload: SignedPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifyToken(
  token: string,
  expectedScope: "session" | "receipt"
): SignedPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(body)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as SignedPayload;
    if (
      !parsed.sub ||
      parsed.scope !== expectedScope ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function createUserSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken({
    sub: userId,
    scope: "session",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14, // 14 days
  });
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")),
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearUserSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Issues a short-lived signed HttpOnly cookie allowing the customer who just placed
 * an order to view /order-success/[orderNumber] without exposing PII to third parties.
 */
export async function createOrderReceiptCookie(
  orderNumber: string
): Promise<void> {
  const cookieStore = await cookies();
  const token = signToken({
    sub: orderNumber.trim().toUpperCase(),
    scope: "receipt",
    exp: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
  });
  cookieStore.set(RECEIPT_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")),
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function hasValidOrderReceipt(
  orderNumber: string
): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(RECEIPT_COOKIE)?.value;
  if (!raw) return false;
  const parsed = verifyToken(raw, "receipt");
  return Boolean(
    parsed && parsed.sub === orderNumber.trim().toUpperCase()
  );
}

export async function getSessionUser(): Promise<{
  profile: Omit<Profile, "password_hash">;
  adminRole: AdminRole | null;
} | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const verified = verifyToken(raw, "session");
  if (!verified) return null;
  return (await Repository.getProfileById(verified.sub));
}

export async function requireCustomerSession() {
  const session = await getSessionUser();
  if (!session) {
    redirect("/account/login");
  }
  return session;
}

export async function requireAdminSession(requiredPermission?: string) {
  const session = await getSessionUser();
  if (!session || !session.adminRole) {
    redirect("/admin/login");
  }
  // Every write path asks for a permission — the public demo account gets none.
  if (requiredPermission && isDemoEmail(session.profile.email)) {
    throw new Error(DEMO_BLOCK_MESSAGE);
  }
  if (
    requiredPermission &&
    !roleHasPermission(session.adminRole, requiredPermission)
  ) {
    throw new Error(
      "আপনার এই প্রশাসনিক কার্যক্রম সম্পাদনের অনুমতি নেই (403 Forbidden)"
    );
  }
  return {
    profile: session.profile,
    adminRole: session.adminRole,
  };
}

/** For server actions: a friendly `{ ok: false }` result when the demo account tries to save. */
export async function demoBlocked(): Promise<{ ok: false; message: string } | null> {
  const session = await getSessionUser();
  return session && isDemoEmail(session.profile.email)
    ? { ok: false, message: DEMO_BLOCK_MESSAGE }
    : null;
}

export async function checkAdminPagePermission(requiredPermission: string): Promise<{
  allowed: boolean;
  adminRole: AdminRole;
}> {
  const admin = await requireAdminSession();
  return {
    allowed: roleHasPermission(admin.adminRole, requiredPermission),
    adminRole: admin.adminRole,
  };
}
