import Link from "next/link";
import { AlertCircle, MessageSquare, Star, Truck } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { requireAdminSession } from "@/lib/auth/session";
import { roleHasPermission } from "@/lib/services/ecommerce-engine";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import {
  ORDER_STATUS_BN,
  ORDER_STATUS_ORDER,
  orderStatusBadgeVariant,
} from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BN_WEEKDAY = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];

export default async function AdminOverviewPage() {
  const admin = await requireAdminSession();
  const canOrders = roleHasPermission(admin.adminRole, "orders:write");
  const canCatalog = roleHasPermission(admin.adminRole, "catalog:write");
  const canContent = roleHasPermission(admin.adminRole, "content:write");

  const metrics = (await Repository.getAdminDashboardMetrics());
  const sales = (await Repository.getSalesByDay(14));
  const statusCounts = (await Repository.getOrderStatusCounts());
  const maxRevenue = Math.max(1, ...sales.map((d) => d.revenue));
  const last7 = sales.slice(-7).reduce((s, d) => s + d.revenue, 0);
  const prev7 = sales.slice(0, 7).reduce((s, d) => s + d.revenue, 0);
  const trend = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : null;
  const avgOrder =
    metrics.total_orders - statusCounts.CANCELLED > 0
      ? metrics.total_revenue / (metrics.total_orders - statusCounts.CANCELLED)
      : 0;

  const today = new Date().toISOString().slice(0, 10);
  const todaysDeliveries = (await Repository.getOrders())
    .filter(
      (o) =>
        o.delivery_date.startsWith(today) &&
        o.order_status !== "CANCELLED" &&
        o.order_status !== "DELIVERED"
    )
    .slice(0, 8);
  const openMessages = (await Repository.getContactMessages()).filter((m) => !m.is_resolved).length;
  const pendingReviews = (await Repository.getAllReviewsAdmin()).filter((r) => !r.is_approved).length;

  const attention = [
    canOrders && statusCounts.NEW > 0 && {
      href: "/admin/orders?status=NEW",
      icon: AlertCircle,
      text: `${toBengaliDigits(statusCounts.NEW)}টি নতুন অর্ডার নিশ্চিত করা বাকি`,
    },
    canCatalog && metrics.low_stock_products.length > 0 && {
      href: "/admin/products",
      icon: AlertCircle,
      text: `${toBengaliDigits(metrics.low_stock_products.length)}টি পণ্যের স্টক কম`,
    },
    canContent && openMessages > 0 && {
      href: "/admin/content?tab=inbox",
      icon: MessageSquare,
      text: `${toBengaliDigits(openMessages)}টি গ্রাহক বার্তার উত্তর বাকি`,
    },
    canContent && pendingReviews > 0 && {
      href: "/admin/content?tab=reviews",
      icon: Star,
      text: `${toBengaliDigits(pendingReviews)}টি রিভিউ অনুমোদনের অপেক্ষায়`,
    },
  ].filter(Boolean) as Array<{ href: string; icon: typeof AlertCircle; text: string }>;

  const kpis = [
    { label: "আজকের অর্ডার", value: toBengaliDigits(metrics.todays_orders), color: "#B65F3D" },
    { label: "চলমান অর্ডার", value: toBengaliDigits(metrics.pending_orders), color: "#D6A64F" },
    { label: "মোট বিক্রয়", value: formatBDT(metrics.total_revenue), color: "#245C45" },
    { label: "গড় অর্ডার মূল্য", value: formatBDT(avgOrder), color: "#245C45" },
    { label: "সম্পন্ন / মোট", value: `${toBengaliDigits(metrics.completed_orders)} / ${toBengaliDigits(metrics.total_orders)}`, color: "#1F6E4A" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E9DFD0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
            স্বাগতম, {admin.profile.full_name}
          </h1>
          <p className="text-sm text-[#777064]">
            {formatDateBn(new Date())} • আজকের অর্ডার, বিক্রয় ও করণীয় কাজের সারসংক্ষেপ
          </p>
        </div>
        <div className="flex gap-2">
          {canCatalog && (
            <Link href="/admin/products">
              <Button size="sm">+ নতুন পণ্য</Button>
            </Link>
          )}
          {canOrders && (
            <Link href="/admin/orders">
              <Button variant="outline" size="sm">
                সব অর্ডার
              </Button>
            </Link>
          )}
        </div>
      </div>

      {attention.length > 0 && (
        <div className="rounded-lg border border-[#EDD097] bg-[#FDF3E1] p-4">
          <p className="text-sm font-bold text-[#8A4F10] mb-2">মনোযোগ প্রয়োজন</p>
          <div className="flex flex-wrap gap-2">
            {attention.map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.href}
                  href={a.href}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white border border-[#EDD097] px-3 py-1.5 text-xs font-bold text-[#8A4F10] hover:border-[#B65F3D]"
                >
                  <Icon className="h-3.5 w-3.5" /> {a.text} →
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-lg border border-[#E9DFD0] bg-white p-4 sm:p-5 space-y-1.5"
            style={{ borderLeft: `3px solid ${k.color}` }}
          >
            <span className="text-xs font-semibold text-[#777064] block">{k.label}</span>
            <p className="text-xl sm:text-2xl font-bold" style={{ color: k.color === "#D6A64F" ? "#8F520F" : k.color }}>
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Sales chart + status breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#29251F]">গত ১৪ দিনের বিক্রয়</h2>
              <p className="text-xs text-[#777064]">
                শেষ ৭ দিন: <strong className="text-[#245C45]">{formatBDT(last7)}</strong>
                {trend !== null && (
                  <span className={trend >= 0 ? "text-[#1F6E4A]" : "text-[#A63228]"}>
                    {" "}
                    ({trend >= 0 ? "▲" : "▼"} {toBengaliDigits(Math.abs(trend))}% আগের সপ্তাহের তুলনায়)
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-44" role="img" aria-label="দৈনিক বিক্রয় চার্ট">
            {sales.map((d) => {
              const h = Math.round((d.revenue / maxRevenue) * 100);
              const date = new Date(d.date + "T00:00:00");
              const isToday = d.date === today;
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full group">
                  <div className="relative flex-1 w-full flex items-end">
                    <div
                      className={`w-full rounded-t-sm transition-colors ${
                        isToday ? "bg-[#B65F3D]" : "bg-[#245C45]/80 group-hover:bg-[#245C45]"
                      }`}
                      style={{ height: `${Math.max(d.revenue > 0 ? 4 : 1, h)}%` }}
                      title={`${formatDateBn(d.date)}: ${formatBDT(d.revenue)} (${toBengaliDigits(d.orders)}টি অর্ডার)`}
                    />
                  </div>
                  <span className={`text-[10px] ${isToday ? "font-bold text-[#B65F3D]" : "text-[#777064]"}`}>
                    {BN_WEEKDAY[date.getDay()]}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="xl:col-span-4 rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#29251F]">অর্ডার স্ট্যাটাস</h2>
          <ul className="space-y-2">
            {ORDER_STATUS_ORDER.map((s) => {
              const n = statusCounts[s];
              const pct = metrics.total_orders ? (n / metrics.total_orders) * 100 : 0;
              return (
                <li key={s}>
                  <Link
                    href={`/admin/orders?status=${s}`}
                    className="block text-xs hover:bg-[#FFF8ED] rounded px-1 -mx-1 py-0.5"
                  >
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold">{ORDER_STATUS_BN[s]}</span>
                      <span className="font-bold">{toBengaliDigits(n)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F5ECDC] overflow-hidden">
                      <div
                        className={`h-full ${s === "CANCELLED" ? "bg-[#A63228]" : s === "DELIVERED" ? "bg-[#1F6E4A]" : "bg-[#D6A64F]"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Today's deliveries + recent orders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-6">
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#29251F] flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#B65F3D]" /> আজকের ডেলিভারি (
              {toBengaliDigits(todaysDeliveries.length)})
            </h2>
            {todaysDeliveries.length === 0 ? (
              <p className="text-sm text-[#777064]">আজ কোনো বাকি ডেলিভারি নেই।</p>
            ) : (
              <ul className="divide-y divide-[#E9DFD0] text-sm">
                {todaysDeliveries.map((o) => (
                  <li key={o.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link href={`/admin/orders/${o.id}`} className="font-bold font-en text-[#245C45] hover:underline">
                        {o.order_number}
                      </Link>
                      <p className="text-xs text-[#777064]">
                        {o.customer_name} • {o.area} • {o.delivery_time_slot}
                      </p>
                    </div>
                    <Badge variant={orderStatusBadgeVariant(o.order_status)}>
                      {ORDER_STATUS_BN[o.order_status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#29251F]">সাম্প্রতিক অর্ডার</h2>
              {canOrders && (
                <Link href="/admin/orders" className="text-xs font-bold text-[#245C45] hover:underline">
                  সব দেখুন →
                </Link>
              )}
            </div>
            {metrics.recent_orders.length === 0 ? (
              <p className="text-sm text-[#777064] py-6 text-center">এখনও কোনো অর্ডার জমা পড়েনি।</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E9DFD0] text-[#777064]">
                      <th className="py-2.5 pr-3">অর্ডার</th>
                      <th className="py-2.5 pr-3">গ্রাহক</th>
                      <th className="py-2.5 pr-3">ডেলিভারি</th>
                      <th className="py-2.5 pr-3">স্ট্যাটাস</th>
                      <th className="py-2.5 text-right">মোট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DFD0]/70">
                    {metrics.recent_orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-3 font-bold font-en">
                          {canOrders ? (
                            <Link href={`/admin/orders/${o.id}`} className="text-[#245C45] hover:underline">
                              {o.order_number}
                            </Link>
                          ) : (
                            o.order_number
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <span className="block font-semibold">{o.customer_name}</span>
                          <span className="text-xs text-[#777064] font-en">{o.customer_phone}</span>
                        </td>
                        <td className="py-3 pr-3 text-xs">{formatDateBn(o.delivery_date)}</td>
                        <td className="py-3 pr-3">
                          <Badge variant={orderStatusBadgeVariant(o.order_status)}>
                            {ORDER_STATUS_BN[o.order_status]}
                          </Badge>
                        </td>
                        <td className="py-3 text-right font-bold">{formatBDT(o.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="xl:col-span-5 space-y-6">
          <section className="rounded-lg border border-[#F2D59B] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#8F520F]">কম স্টক সতর্কতা</h2>
            {metrics.low_stock_products.length === 0 ? (
              <p className="text-sm text-[#777064]">সকল পণ্যের পর্যাপ্ত স্টক রয়েছে।</p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {metrics.low_stock_products.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between rounded-md bg-[#FDF3E1]/65 px-3.5 py-2.5"
                  >
                    <span className="font-semibold text-[#29251F]">{p.name_bn}</span>
                    <Badge variant="danger">বাকি: {toBengaliDigits(p.inventory.stock_qty)}টি</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#29251F]">সর্বাধিক বিক্রিত পদ</h2>
            {metrics.bestselling_products.length === 0 ? (
              <p className="text-sm text-[#777064]">অর্ডার সম্পন্ন হলে বিক্রয় র‍্যাংকিং প্রদর্শিত হবে।</p>
            ) : (
              <ol className="space-y-2.5 text-sm">
                {metrics.bestselling_products.map((item, idx) => (
                  <li
                    key={item.product_id}
                    className="flex items-center justify-between gap-2 border-b border-[#E9DFD0]/60 pb-2"
                  >
                    <span className="font-semibold">
                      <span className="text-[#B65F3D] mr-1.5">{toBengaliDigits(idx + 1)}.</span>
                      {item.name_bn}
                    </span>
                    <span className="text-xs font-bold text-[#245C45] shrink-0">
                      {toBengaliDigits(item.units_sold)}টি • {formatBDT(item.revenue)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
