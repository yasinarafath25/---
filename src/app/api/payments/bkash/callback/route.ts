import { NextResponse } from "next/server";
import { Repository } from "@/lib/repositories/store";
import { verifyBkashCallback } from "@/lib/payments/gateways";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  const paymentID = url.searchParams.get("paymentID");
  const status = url.searchParams.get("status");

  if (!orderId) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }

  const order = (await Repository.getOrderById(orderId));
  if (!order) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }

  // Idempotent replay protection: do not re-process already PAID or CANCELLED orders
  if (order.payment_status === "PAID") {
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=paid`,
        url.origin
      )
    );
  }
  if (order.order_status === "CANCELLED") {
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
        url.origin
      )
    );
  }

  if (status !== "success" || !paymentID) {
    (await Repository.recordGatewayVerification({
      orderId: order.id,
      provider: "BKASH",
      status: "FAILED",
      providerPaymentId: paymentID,
      failureReason: `bKash callback status: ${status || "cancelled"}`,
    }));
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
        url.origin
      )
    );
  }

  const verification = await verifyBkashCallback(paymentID, order.total_amount);
  if (verification.verified) {
    (await Repository.recordGatewayVerification({
      orderId: order.id,
      provider: "BKASH",
      status: "PAID",
      providerPaymentId: paymentID,
      providerTrxId: verification.trxID ?? null,
    }));
    return NextResponse.redirect(
      new URL(
        `/order-success/${encodeURIComponent(order.order_number)}?payment=paid`,
        url.origin
      )
    );
  }

  (await Repository.recordGatewayVerification({
    orderId: order.id,
    provider: "BKASH",
    status: "FAILED",
    providerPaymentId: paymentID,
    failureReason: verification.reason ?? "Verification failed",
  }));

  return NextResponse.redirect(
    new URL(
      `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
      url.origin
    )
  );
}
