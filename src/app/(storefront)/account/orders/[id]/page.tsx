import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { requireCustomerSession } from "@/lib/auth/session";
import { Repository } from "@/lib/repositories/store";
import { OrderReviewFormClient } from "@/components/storefront/account-client-panels";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { ORDER_STATUS_BN, PAYMENT_METHOD_BN, PAYMENT_STATUS_BN } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/domain";

const STEPS: OrderStatus[] = [
  "NEW",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireCustomerSession();
  const order = (await Repository.getOrderById(id));

  if (!order || (order.user_id !== session.profile.id && !session.adminRole)) {
    notFound();
  }

  const stepIndex = STEPS.indexOf(order.order_status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> অ্যাকাউন্টে ফিরে যান
      </Link>

      <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E9DFD0]">
          <div>
            <h1 className="text-2xl font-bold font-en text-[#29251F]">
              {order.order_number}
            </h1>
            <p className="text-xs text-[#777064]">
              অর্ডার তারিখ: {formatDateBn(order.created_at)} • ডেলিভারি:{" "}
              {formatDateBn(order.delivery_date)} ({order.delivery_time_slot})
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="default">{ORDER_STATUS_BN[order.order_status]}</Badge>
            <Badge
              variant={order.payment_status === "PAID" ? "success" : "warning"}
            >
              পেমেন্ট: {PAYMENT_STATUS_BN[order.payment_status]}
            </Badge>
          </div>
        </div>

        {/* Live Tracking Bar */}
        {order.order_status !== "CANCELLED" && (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 py-2">
            {STEPS.map((st, idx) => {
              const reached = idx <= stepIndex;
              return (
                <div
                  key={st}
                  className={`rounded-md p-2.5 border text-center text-[11px] font-bold ${
                    reached
                      ? "border-[#245C45] bg-[#EAF5EF] text-[#1F6E4A]"
                      : "border-[#E9DFD0] bg-[#FFF8ED]/50 text-[#777064]"
                  }`}
                >
                  <div className="flex justify-center mb-1">
                    {reached ? (
                      <CheckCircle2 className="h-4 w-4 text-[#245C45]" />
                    ) : (
                      <Circle className="h-4 w-4 text-[#777064]" />
                    )}
                  </div>
                  {st}
                </div>
              );
            })}
          </div>
        )}

        {/* Items & Optional Verified Review Form */}
        <div className="space-y-4">
          <h2 className="font-bold text-lg text-[#29251F]">অর্ডারকৃত পদসমূহ</h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-[#E9DFD0] p-4 space-y-2"
            >
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-bold text-[#29251F]">
                    {item.product_name_bn_snapshot} ×{" "}
                    {toBengaliDigits(item.quantity)}
                  </p>
                  <p className="text-xs text-[#777064]">
                    {item.variant_label_snapshot} • একক মূল্য{" "}
                    {formatBDT(item.unit_price_snapshot)}
                  </p>
                  {item.customization_snapshot?.flavor && (
                    <p className="text-xs text-[#B65F3D] mt-0.5">
                      ফ্লেভার: {item.customization_snapshot.flavor}
                      {item.customization_snapshot.message_on_cake
                        ? ` • বার্তা: “${item.customization_snapshot.message_on_cake}”`
                        : ""}
                    </p>
                  )}
                </div>
                <span className="font-bold text-[#245C45]">
                  {formatBDT(item.line_total)}
                </span>
              </div>

              {item.product_id && (
                <details className="text-xs">
                  <summary className="cursor-pointer font-bold text-[#B65F3D]">
                    এই পদের রিভিউ লিখুন
                  </summary>
                  <OrderReviewFormClient
                    orderId={order.id}
                    productId={item.product_id}
                    productNameBn={item.product_name_bn_snapshot}
                  />
                </details>
              )}
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="pt-4 border-t border-[#E9DFD0] space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#777064]">উপমোট</span>
            <span>{formatBDT(order.subtotal)}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-[#1F6E4A]">
              <span>ছাড়</span>
              <span>- {formatBDT(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#777064]">ডেলিভারি চার্জ</span>
            <span>{formatBDT(order.delivery_charge)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-[#E9DFD0]">
            <span>সর্বমোট</span>
            <span className="text-[#245C45]">
              {formatBDT(order.total_amount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
