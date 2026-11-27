import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { OrderRowStatusControl } from "@/components/admin/order-row-control";
import { OrderNoteEditor } from "@/components/admin/order-note-editor";
import { allowedOrderStatusOptions } from "@/lib/services/ecommerce-engine";
import { formatBDT, formatDateBn, normalizeBDPhone, toBengaliDigits } from "@/lib/utils";
import {
  ADMIN_ROLE_BN,
  ORDER_STATUS_BN,
  PAYMENT_METHOD_BN,
  PAYMENT_STATUS_BN,
  orderStatusBadgeVariant,
} from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import type { AdminRole } from "@/types/domain";

function formatDateTimeBn(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const perm = await checkAdminPagePermission("orders:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const { id } = await params;
  const order = (await Repository.getOrderById(id));
  if (!order) notFound();

  const waNumber = "88" + normalizeBDPhone(order.customer_phone);
  const waText = encodeURIComponent(
    `আসসালামু আলাইকুম ${order.customer_name}, ঘরোয়া পিঠাঘর থেকে বলছি। আপনার অর্ডার ${order.order_number} সম্পর্কে...`
  );

  return (
    <div className="space-y-6 max-w-6xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> অর্ডার তালিকায় ফিরে যান
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E9DFD0]">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold font-en text-[#29251F]">
            {order.order_number}
          </h1>
          <div className="flex flex-wrap gap-2">
            <Badge variant={orderStatusBadgeVariant(order.order_status)}>
              {ORDER_STATUS_BN[order.order_status]}
            </Badge>
            <Badge variant={order.payment_status === "PAID" ? "success" : "warning"}>
              {PAYMENT_METHOD_BN[order.payment_method]} •{" "}
              {PAYMENT_STATUS_BN[order.payment_status]}
            </Badge>
          </div>
          <p className="text-xs text-[#777064]">
            অর্ডার করা হয়েছে: {formatDateTimeBn(order.created_at)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#777064]">মোট</p>
          <p className="text-3xl font-bold text-[#245C45]">
            {formatBDT(order.total_amount)}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#E9DFD0] bg-white p-5">
        <h2 className="text-sm font-bold text-[#29251F] mb-1">স্ট্যাটাস আপডেট</h2>
        <OrderRowStatusControl
          order={order}
          allowedStatuses={allowedOrderStatusOptions(order.order_status)}
          showDetailLink={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Items */}
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#29251F]">
              অর্ডারকৃত পদ ({toBengaliDigits(order.items.length)})
            </h2>
            <div className="divide-y divide-[#E9DFD0]">
              {order.items.map((i) => (
                <div key={i.id} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-bold text-[#29251F]">
                      {i.product_name_bn_snapshot}
                    </p>
                    <p className="text-xs text-[#777064]">
                      {i.variant_label_snapshot ? `${i.variant_label_snapshot} • ` : ""}
                      {formatBDT(i.unit_price_snapshot)} × {toBengaliDigits(i.quantity)}
                    </p>
                    {(i.customization_snapshot?.flavor ||
                      i.customization_snapshot?.message_on_cake ||
                      i.customization_snapshot?.instructions) && (
                      <div className="mt-1.5 rounded-md bg-[#FDF3E1] border border-[#EDD097] px-2.5 py-1.5 text-xs text-[#8A4F10] space-y-0.5">
                        {i.customization_snapshot.weight && (
                          <p>ওজন: {i.customization_snapshot.weight}</p>
                        )}
                        {i.customization_snapshot.flavor && (
                          <p>ফ্লেভার: {i.customization_snapshot.flavor}</p>
                        )}
                        {i.customization_snapshot.message_on_cake && (
                          <p>কেকের বার্তা: “{i.customization_snapshot.message_on_cake}”</p>
                        )}
                        {i.customization_snapshot.instructions && (
                          <p>নির্দেশনা: {i.customization_snapshot.instructions}</p>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="font-bold shrink-0">{formatBDT(i.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E9DFD0] pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#777064]">সাবটোটাল</span>
                <span>{formatBDT(order.subtotal)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-[#1F6E4A]">
                  <span>
                    ছাড়{order.coupon_code_snapshot ? ` (${order.coupon_code_snapshot})` : ""}
                  </span>
                  <span>− {formatBDT(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#777064]">ডেলিভারি চার্জ</span>
                <span>{formatBDT(order.delivery_charge)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-1.5 border-t border-[#E9DFD0]">
                <span>সর্বমোট</span>
                <span className="text-[#245C45]">{formatBDT(order.total_amount)}</span>
              </div>
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#29251F]">স্ট্যাটাস ইতিহাস</h2>
            <ol className="relative border-l-2 border-[#E9DFD0] ml-2 space-y-4">
              {[...order.status_history].reverse().map((ev, idx) => (
                <li key={`${ev.at}-${idx}`} className="ml-4">
                  <span
                    className={`absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-white ${
                      idx === 0 ? "bg-[#245C45]" : "bg-[#D9CCB8]"
                    }`}
                  />
                  <p className="text-sm font-bold text-[#29251F]">
                    {ORDER_STATUS_BN[ev.status]}
                  </p>
                  <p className="text-xs text-[#777064]">
                    {formatDateTimeBn(ev.at)}
                    {ev.actor
                      ? ` • ${ADMIN_ROLE_BN[ev.actor as AdminRole] ?? ev.actor}`
                      : ""}
                  </p>
                  {ev.note && <p className="text-xs text-[#29251F] mt-0.5">{ev.note}</p>}
                </li>
              ))}
            </ol>
            {order.cancelled_reason && (
              <p className="text-xs rounded-md bg-[#FCECEB] border border-[#EAB6B2] px-3 py-2 text-[#A63228]">
                বাতিলের কারণ: {order.cancelled_reason}
              </p>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Customer */}
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3 text-sm">
            <h2 className="font-bold text-[#29251F]">গ্রাহক ও ডেলিভারি</h2>
            <div>
              <p className="font-bold">{order.customer_name}</p>
              <p className="font-en text-[#777064]">{order.customer_phone}</p>
              {order.customer_email && (
                <p className="font-en text-xs text-[#777064]">{order.customer_email}</p>
              )}
              {order.user_id && (
                <Link
                  href={`/admin/customers/${order.user_id}`}
                  className="text-xs font-bold text-[#245C45] hover:underline"
                >
                  গ্রাহকের প্রোফাইল দেখুন →
                </Link>
              )}
            </div>
            <div className="flex gap-2">
              <a
                href={`tel:${order.customer_phone}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-md border border-[#D9CCB8] text-xs font-bold hover:bg-[#FFF8ED]"
              >
                <Phone className="h-3.5 w-3.5" /> কল করুন
              </a>
              <a
                href={`https://wa.me/${waNumber}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[#1F8A4C] text-white text-xs font-bold hover:bg-[#18703D]"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </div>
            <div className="rounded-md bg-[#FFF8ED] p-3 space-y-1 text-xs">
              <p>
                <span className="text-[#777064]">ঠিকানা:</span> {order.delivery_address}, {order.area},{" "}
                {order.upazila}, {order.district}
              </p>
              <p>
                <span className="text-[#777064]">জোন:</span> {order.delivery_zone_name}
              </p>
              <p>
                <span className="text-[#777064]">ডেলিভারি:</span>{" "}
                <strong>{formatDateBn(order.delivery_date)}</strong> • {order.delivery_time_slot}
              </p>
              {order.delivery_instructions && (
                <p>
                  <span className="text-[#777064]">গ্রাহকের নির্দেশনা:</span>{" "}
                  {order.delivery_instructions}
                </p>
              )}
            </div>
          </section>

          {/* Payments */}
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3 text-sm">
            <h2 className="font-bold text-[#29251F]">পেমেন্ট রেকর্ড</h2>
            {order.payments.length === 0 ? (
              <p className="text-xs text-[#777064]">কোনো পেমেন্ট রেকর্ড নেই।</p>
            ) : (
              order.payments.map((p) => (
                <div key={p.id} className="rounded-md border border-[#E9DFD0] p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold">{PAYMENT_METHOD_BN[p.provider]}</span>
                    <Badge variant={p.status === "PAID" ? "success" : "warning"}>
                      {PAYMENT_STATUS_BN[p.status]}
                    </Badge>
                  </div>
                  <p>পরিমাণ: {formatBDT(p.amount)}</p>
                  {p.provider_trx_id && (
                    <p className="font-en">TrxID: {p.provider_trx_id}</p>
                  )}
                  {p.verified_at && <p>যাচাই: {formatDateTimeBn(p.verified_at)}</p>}
                  {p.failure_reason && (
                    <p className="text-[#A63228]">কারণ: {p.failure_reason}</p>
                  )}
                </div>
              ))
            )}
          </section>

          {/* Internal note */}
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#29251F]">অভ্যন্তরীণ নোট</h2>
            <OrderNoteEditor orderId={order.id} initialNote={order.admin_notes ?? ""} />
          </section>
        </div>
      </div>
    </div>
  );
}
