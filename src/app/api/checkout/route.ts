import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { checkoutSubmissionSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifySameOriginRequest } from "@/lib/security/origin";
import {
  createOrderReceiptCookie,
  getSessionUser,
} from "@/lib/auth/session";
import { Repository } from "@/lib/repositories/store";
import { initiateOrderPayment } from "@/lib/payments/gateways";
import { notifyNewOrder } from "@/lib/services/telegram";

export async function POST(request: Request) {
  try {
    if (!verifySameOriginRequest(request)) {
      return NextResponse.json(
        { ok: false, message: "অবৈধ অনুরোধের উৎস (CSRF সুরক্ষা)" },
        { status: 403 }
      );
    }

    const hdrs = await headers();
    const ip =
      hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    const rl = await checkRateLimit({
      key: `checkout:${ip}`,
      limit: 12,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          message: `অনুগ্রহ করে ${rl.retryAfterSec} সেকেন্ড অপেক্ষা করে পুনরায় চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message || "ফর্মের তথ্যগুলো সঠিকভাবে পূরণ করুন";
      return NextResponse.json(
        {
          ok: false,
          message: firstErr,
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const session = await getSessionUser();
    const data = parsed.data;

    const { order, isDuplicate } = (await Repository.placeOrderAtomic({
      idempotency_key: data.idempotency_key,
      user_id: session?.profile.id ?? null,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      customer_email: data.customer_email || session?.profile.email || null,
      district: data.district,
      upazila: data.upazila,
      area: data.area,
      delivery_address: data.delivery_address,
      delivery_zone_id: data.delivery_zone_id,
      delivery_instructions: data.delivery_instructions || null,
      delivery_date: data.delivery_date,
      delivery_time_slot: data.delivery_time_slot,
      payment_method: data.payment_method,
      coupon_code: data.coupon_code || null,
      items: data.items.map((i) => ({
        product_id: i.product_id,
        variant_id: i.variant_id ?? null,
        quantity: i.quantity,
        customization: i.customization,
      })),
    }));

    // Telegram alert to the kitchen team (never blocks or fails checkout)
    if (!isDuplicate) void notifyNewOrder(order);

    // Issue signed HttpOnly receipt cookie so ONLY the buyer can view PII on /order-success
    await createOrderReceiptCookie(order.order_number);

    const paymentInit = await initiateOrderPayment(order);

    if (paymentInit.providerPaymentId) {
      (await Repository.recordGatewayVerification({
        orderId: order.id,
        provider: order.payment_method,
        status: "PENDING",
        providerPaymentId: paymentInit.providerPaymentId,
      }));
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.order_number,
      orderId: order.id,
      totalAmount: order.total_amount,
      isDuplicate,
      paymentInit,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "অর্ডার সম্পন্ন করতে একটি ত্রুটি ঘটেছে",
      },
      { status: 400 }
    );
  }
}
