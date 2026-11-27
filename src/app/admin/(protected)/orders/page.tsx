import Link from "next/link";
import { Download, Phone } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { OrderRowStatusControl } from "@/components/admin/order-row-control";
import { allowedOrderStatusOptions } from "@/lib/services/ecommerce-engine";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import {
  ORDER_STATUS_BN,
  ORDER_STATUS_ORDER,
  PAYMENT_METHOD_BN,
  PAYMENT_STATUS_BN,
  orderStatusBadgeVariant,
} from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OrderStatus } from "@/types/domain";

const PAGE_SIZE = 15;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string; date?: string }>;
}) {
  const perm = await checkAdminPagePermission("orders:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const activeStatus = (
    ORDER_STATUS_ORDER.includes(sp.status as OrderStatus) ? sp.status : "ALL"
  ) as OrderStatus | "ALL";
  let orders = (await Repository.getOrders({ status: activeStatus, search: sp.q }));
  if (sp.date) orders = orders.filter((o) => o.delivery_date.startsWith(sp.date!));
  const counts = (await Repository.getOrderStatusCounts());
  const totalAll = Object.values(counts).reduce((a, b) => a + b, 0);

  const page = Math.max(1, Number(sp.page) || 1);
  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const pageOrders = orders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const qs = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { status: activeStatus === "ALL" ? undefined : activeStatus, q: sp.q, date: sp.date, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#29251F]">অর্ডার ব্যবস্থাপনা</h1>
          <p className="text-sm text-[#777064]">
            অর্ডার যাচাই, কিচেন প্রস্তুতি, ডেলিভারি স্ট্যাটাস পরিবর্তন ও ইনভয়েস প্রিন্টিং
          </p>
        </div>
        <a
          href={`/api/admin/export?type=orders${activeStatus !== "ALL" ? `&status=${activeStatus}` : ""}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`}
        >
          <Button variant="outline" size="sm">
            <Download className="h-3.5 w-3.5" /> CSV এক্সপোর্ট
          </Button>
        </a>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["ALL", ...ORDER_STATUS_ORDER] as Array<OrderStatus | "ALL">).map((s) => {
          const active = s === activeStatus;
          const n = s === "ALL" ? totalAll : counts[s];
          return (
            <Link
              key={s}
              href={qs({ status: s === "ALL" ? undefined : s, page: undefined })}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border ${
                active
                  ? "bg-[#245C45] text-white border-[#245C45]"
                  : "bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#245C45]"
              }`}
            >
              {s === "ALL" ? "সব" : ORDER_STATUS_BN[s]}
              <span
                className={`px-1.5 rounded-full text-[10px] ${
                  active
                    ? "bg-white/20"
                    : s === "NEW" && n > 0
                      ? "bg-[#B65F3D] text-white"
                      : "bg-[#F5ECDC]"
                }`}
              >
                {toBengaliDigits(n)}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Search */}
      <form
        action="/admin/orders"
        method="GET"
        className="rounded-lg border border-[#E9DFD0] bg-white p-4 flex flex-wrap items-center gap-3"
      >
        {activeStatus !== "ALL" && (
          <input type="hidden" name="status" value={activeStatus} />
        )}
        <Input
          name="q"
          defaultValue={sp.q || ""}
          placeholder="অর্ডার নম্বর, গ্রাহকের নাম বা ফোন..."
          className="max-w-xs"
        />
        <label className="flex items-center gap-2 text-xs font-semibold text-[#777064]">
          ডেলিভারি তারিখ
          <Input type="date" name="date" defaultValue={sp.date || ""} className="w-auto" />
        </label>
        <Button type="submit">খুঁজুন</Button>
        {(sp.q || sp.date) && (
          <Link
            href={qs({ q: undefined, date: undefined, page: undefined })}
            className="text-xs font-bold text-[#B65F3D] hover:underline"
          >
            ফিল্টার মুছুন
          </Link>
        )}
      </form>

      {pageOrders.length === 0 ? (
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-12 text-center text-sm text-[#777064]">
          এই ফিল্টারে কোনো অর্ডার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-4">
          {pageOrders.map((order) => (
            <div
              key={order.id}
              className={`rounded-lg border bg-white p-5 space-y-4 ${
                order.order_status === "NEW"
                  ? "border-[#EDD097] border-l-4 border-l-[#B65F3D]"
                  : "border-[#E9DFD0]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E9DFD0] pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-lg font-bold font-en text-[#29251F] hover:text-[#245C45] hover:underline"
                    >
                      {order.order_number}
                    </Link>
                    <Badge variant={orderStatusBadgeVariant(order.order_status)}>
                      {ORDER_STATUS_BN[order.order_status]}
                    </Badge>
                    <Badge
                      variant={order.payment_status === "PAID" ? "success" : "warning"}
                    >
                      {PAYMENT_METHOD_BN[order.payment_method]} •{" "}
                      {PAYMENT_STATUS_BN[order.payment_status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#777064]">
                    গ্রাহক: <strong className="text-[#29251F]">{order.customer_name}</strong>{" "}
                    <a
                      href={`tel:${order.customer_phone}`}
                      className="inline-flex items-center gap-0.5 font-en text-[#245C45] hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      {order.customer_phone}
                    </a>{" "}
                    • অর্ডার: {formatDateBn(order.created_at)}
                  </p>
                  <p className="text-xs text-[#777064]">
                    ডেলিভারি: <strong className="text-[#29251F]">{formatDateBn(order.delivery_date)}</strong> (
                    {order.delivery_time_slot}) • {order.area}, {order.district} (
                    {order.delivery_zone_name})
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xl font-bold text-[#245C45] block">
                    {formatBDT(order.total_amount)}
                  </span>
                  <span className="text-xs text-[#777064]">
                    {toBengaliDigits(order.items.reduce((s, i) => s + i.quantity, 0))}টি পদ
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                {order.items.map((i) => (
                  <span
                    key={i.id}
                    className="rounded-md bg-[#FFF8ED] px-2.5 py-1.5 border border-[#E9DFD0]"
                  >
                    <span className="font-bold text-[#29251F]">
                      {i.product_name_bn_snapshot} × {toBengaliDigits(i.quantity)}
                    </span>
                    {i.variant_label_snapshot ? ` (${i.variant_label_snapshot})` : ""}
                    {i.customization_snapshot?.message_on_cake && (
                      <span className="text-[#B65F3D]">
                        {" "}
                        • “{i.customization_snapshot.message_on_cake}”
                      </span>
                    )}
                  </span>
                ))}
              </div>

              {order.admin_notes && (
                <p className="text-xs rounded-md bg-[#FDF3E1] border border-[#EDD097] px-3 py-2 text-[#8A4F10]">
                  নোট: {order.admin_notes}
                </p>
              )}

              <OrderRowStatusControl
                order={order}
                allowedStatuses={allowedOrderStatusOptions(order.order_status)}
              />
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2 text-sm" aria-label="পৃষ্ঠা">
          {page > 1 && (
            <Link href={qs({ page: String(page - 1) })}>
              <Button variant="outline" size="sm">← আগের</Button>
            </Link>
          )}
          <span className="text-[#777064] font-semibold">
            পৃষ্ঠা {toBengaliDigits(page)} / {toBengaliDigits(totalPages)}
          </span>
          {page < totalPages && (
            <Link href={qs({ page: String(page + 1) })}>
              <Button variant="outline" size="sm">পরের →</Button>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
