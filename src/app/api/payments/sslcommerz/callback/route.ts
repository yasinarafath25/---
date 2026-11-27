import { NextResponse } from "next/server";
import { Repository } from "@/lib/repositories/store";
import { verifySslCommerzValId } from "@/lib/payments/gateways";

async function handleSslCallback(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  const statusParam = url.searchParams.get("status");

  if (!orderId) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }
  const order = (await Repository.getOrderById(orderId));
  if (!order) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }

  // Idempotent replay protection
  if (order.payment_status === "PAID") {
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=paid`,
        url.origin
      ),
      303
    );
  }
  if (order.order_status === "CANCELLED") {
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
        url.origin
      ),
      303
    );
  }

  let valId: string | null = url.searchParams.get("val_id");
  if (!valId && request.method === "POST") {
    const form = await request.formData().catch(() => null);
    valId = (form?.get("val_id") as string | null) ?? null;
  }

  if (statusParam === "success" && valId) {
    const check = await verifySslCommerzValId(
      valId,
      order.order_number,
      order.total_amount
    );
    if (check.verified) {
      (await Repository.recordGatewayVerification({
        orderId: order.id,
        provider: "SSLCOMMERZ",
        status: "PAID",
        providerPaymentId: valId,
        providerTrxId: check.bankTranId ?? null,
      }));
      return NextResponse.redirect(
        new URL(
          `/order-success/${encodeURIComponent(order.order_number)}?payment=paid`,
          url.origin
        ),
        303
      );
    }
  }

  (await Repository.recordGatewayVerification({
    orderId: order.id,
    provider: "SSLCOMMERZ",
    status: "FAILED",
    failureReason: `SSLCommerz status: ${statusParam || "failed"}`,
  }));

  return NextResponse.redirect(
    new URL(
      `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
      url.origin
    ),
    303
  );
}

export async function POST(request: Request) {
  return handleSslCallback(request);
}

export async function GET(request: Request) {
  return handleSslCallback(request);
}
