import { NextResponse } from "next/server";
import { Repository } from "@/lib/repositories/store";
import { verifySslCommerzValId } from "@/lib/payments/gateways";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const valId = (form?.get("val_id") as string | null) ?? null;
  const tranId = (form?.get("tran_id") as string | null) ?? null;

  if (!valId || !tranId) {
    return NextResponse.json(
      { ok: false, error: "Missing val_id or tran_id" },
      { status: 400 }
    );
  }

  const order = (await Repository.getOrderByNumber(tranId));
  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  if (order.payment_status === "PAID") {
    return NextResponse.json({ ok: true, idempotent: true });
  }
  if (order.order_status === "CANCELLED") {
    return NextResponse.json({ ok: false, error: "Order cancelled" }, { status: 409 });
  }

  const check = await verifySslCommerzValId(
    valId,
    order.order_number,
    order.total_amount
  );
  if (!check.verified) {
    return NextResponse.json({ ok: false, error: check.reason }, { status: 400 });
  }

  (await Repository.recordGatewayVerification({
    orderId: order.id,
    provider: "SSLCOMMERZ",
    status: "PAID",
    providerPaymentId: valId,
    providerTrxId: check.bankTranId ?? null,
  }));

  return NextResponse.json({ ok: true });
}
