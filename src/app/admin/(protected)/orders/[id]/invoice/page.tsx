import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { PrintInvoiceButton } from "@/components/admin/print-invoice-button";
import { BrandEmblem, KanthaStitchRule } from "@/components/brand/bengali-motifs";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { PAYMENT_METHOD_BN, PAYMENT_STATUS_BN } from "@/lib/labels";

export default async function AdminOrderInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const perm = await checkAdminPagePermission("orders:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const { id } = await params;
  const order = (await Repository.getOrderById(id));
  if (!order) notFound();

  const settings = (await Repository.getSiteSettings());

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="no-print flex items-center justify-between">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45]"
        >
          <ArrowLeft className="h-4 w-4" /> অর্ডার তালিকায় ফিরে যান
        </Link>
        <PrintInvoiceButton />
      </div>

      <div className="print-surface overflow-hidden rounded-lg border border-[#E9DFD0] bg-white">
        <KanthaStitchRule variant="light" />
        <div className="p-8 space-y-6">
        <div className="flex items-start justify-between border-b border-[#E9DFD0] pb-5">
          <div className="flex items-start gap-3">
            <BrandEmblem className="h-9 w-9 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-2xl font-bold text-[#245C45]">
                {settings.business_name_bn}
              </h1>
              <p className="text-xs text-[#777064]">{settings.tagline_bn}</p>
              <p className="text-xs text-[#777064] mt-1">
                ফোন: {settings.phone} • {settings.email}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold uppercase text-[#B65F3D]">
              অর্ডার ইনভয়েস
            </span>
            <p className="text-lg font-bold font-en">{order.order_number}</p>
            <p className="text-xs text-[#777064]">
              তারিখ: {formatDateBn(order.created_at)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-bold text-[#777064]">প্রাপকের বিবরণ</p>
            <p className="font-bold">{order.customer_name}</p>
            <p>{order.customer_phone}</p>
            <p className="text-xs text-[#29251F] mt-1">
              {order.delivery_address}, {order.area}, {order.upazila},{" "}
              {order.district}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-[#777064]">ডেলিভারি ও পেমেন্ট</p>
            <p className="font-semibold">
              ডেলিভারি: {formatDateBn(order.delivery_date)}
            </p>
            <p className="text-xs">{order.delivery_time_slot}</p>
            <p className="text-xs mt-1">
              পেমেন্ট: {PAYMENT_METHOD_BN[order.payment_method]} ({PAYMENT_STATUS_BN[order.payment_status]})
            </p>
          </div>
        </div>

        <table className="w-full text-left text-sm border-t border-b border-[#E9DFD0]">
          <thead>
            <tr className="border-b border-[#E9DFD0] text-xs text-[#777064]">
              <th className="py-2.5">পণ্যের বিবরণ</th>
              <th className="py-2.5 text-center">একক মূল্য</th>
              <th className="py-2.5 text-center">পরিমাণ</th>
              <th className="py-2.5 text-right">মোট</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9DFD0]/70">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3">
                  <span className="font-bold block">
                    {item.product_name_bn_snapshot}
                  </span>
                  <span className="text-xs text-[#777064]">
                    {item.variant_label_snapshot}
                  </span>
                  {item.customization_snapshot?.flavor && (
                    <span className="block text-xs text-[#B65F3D]">
                      {item.customization_snapshot.flavor}
                      {item.customization_snapshot.message_on_cake
                        ? ` • “${item.customization_snapshot.message_on_cake}”`
                        : ""}
                    </span>
                  )}
                </td>
                <td className="py-3 text-center">
                  {formatBDT(item.unit_price_snapshot)}
                </td>
                <td className="py-3 text-center">
                  {toBengaliDigits(item.quantity)}
                </td>
                <td className="py-3 text-right font-bold">
                  {formatBDT(item.line_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="max-w-xs ml-auto space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span>উপমোট:</span>
            <span>{formatBDT(order.subtotal)}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between">
              <span>ছাড় ({order.coupon_code_snapshot}):</span>
              <span>- {formatBDT(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>ডেলিভারি চার্জ:</span>
            <span>{formatBDT(order.delivery_charge)}</span>
          </div>
          <div className="flex justify-between text-base font-bold border-t border-[#E9DFD0] pt-2">
            <span>সর্বমোট প্রদেয়:</span>
            <span>{formatBDT(order.total_amount)}</span>
          </div>
        </div>

        <p className="text-center text-xs text-[#777064] pt-4 border-t border-[#E9DFD0]">
          ঘরোয়া পিঠাঘরের সাথে থাকার জন্য আন্তরিক ধন্যবাদ!
        </p>
        </div>
      </div>
    </div>
  );
}
