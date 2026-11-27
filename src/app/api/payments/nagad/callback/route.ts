import { NextResponse } from "next/server";
import { Repository } from "@/lib/repositories/store";
import { verifyNagadPayment } from "@/lib/payments/gateways";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const paymentRefId = url.searchParams.get("payment_ref_id");
  const orderNumber = url.searchParams.get("order_id");

  if (!orderNumber) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }

  const order = (await Repository.getOrderByNumber(orderNumber));
  if (!order) {
    return NextResponse.redirect(new URL("/shop", url.origin));
  }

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

  if (paymentRefId) {
    const check = await verifyNagadPayment(
      paymentRefId,
      order.order_number,
      order.total_amount
    );
    if (check.verified) {
      (await Repository.recordGatewayVerification({
        orderId: order.id,
        provider: "NAGAD",
        status: "PAID",
        providerPaymentId: paymentRefId,
        providerTrxId: check.trxId ?? null,
      }));
      return NextResponse.redirect(
        new URL(
          `/order-success/${encodeURIComponent(order.order_number)}?payment=paid`,
          url.origin
        )
      );
    }
  }

  (await Repository.recordGatewayVerification({
    orderId: order.id,
    provider: "NAGAD",
    status: "FAILED",
    providerPaymentId: paymentRefId,
    failureReason: "Nagad callback not verified",
  }));

  return NextResponse.redirect(
    new URL(
      `/order-success/${encodeURIComponent(order.order_number)}?payment=failed`,
      url.origin
    )
  );
}
