import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifySameOriginRequest } from "@/lib/security/origin";
import { Repository } from "@/lib/repositories/store";
import { validateCouponServerSide } from "@/lib/services/ecommerce-engine";

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { valid: false, discountAmount: 0, message: "অবৈধ অনুরোধের উৎস" },
      { status: 403 }
    );
  }

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimit({
    key: `coupon:${ip}`,
    limit: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        valid: false,
        discountAmount: 0,
        message: "অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন",
      },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    code?: string;
    subtotal?: number;
  };
  const code = String(body.code ?? "").trim();
  const subtotal = Number(body.subtotal ?? 0);

  if (!code) {
    return NextResponse.json(
      { valid: false, discountAmount: 0, message: "কুপন কোড লিখুন" },
      { status: 400 }
    );
  }

  const coupon = (await Repository.getCouponByCode(code));
  const result = validateCouponServerSide({ coupon, subtotal });

  if (!result.valid || !coupon) {
    return NextResponse.json(
      {
        valid: false,
        discountAmount: 0,
        message: result.error_bn || "কুপন কোডটি কার্যকর নয়",
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    valid: true,
    code: coupon.code,
    title_bn: coupon.title_bn,
    discountAmount: result.discountAmount,
    message: `"${coupon.code}" কুপন প্রয়োগ হয়েছে!`,
  });
}
