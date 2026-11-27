import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, AlertTriangle, PackageSearch, Lock } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { getSessionUser, hasValidOrderReceipt } from "@/lib/auth/session";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { ORDER_STATUS_BN, PAYMENT_METHOD_BN, PAYMENT_STATUS_BN } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/primitives";
import { KanthaStitchRule } from "@/components/brand/bengali-motifs";

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ payment?: string; gateway_notice?: string }>;
}) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const decodedNum = decodeURIComponent(orderNumber);
  const order = (await Repository.getOrderByNumber(decodedNum));
  if (!order) notFound();

  const [hasReceipt, session] = await Promise.all([
    hasValidOrderReceipt(order.order_number),
    getSessionUser(),
  ]);

  const isOwner = Boolean(
    session && order.user_id && session.profile.id === order.user_id
  );
  const isAdmin = Boolean(session?.adminRole);

  if (!hasReceipt && !isOwner && !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-8 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#29251F]">
            গ্রাহকের গোপনীয়তা সুরক্ষিত
          </h1>
          <p className="text-sm text-[#777064]">
            ব্যক্তিগত তথ্যের নিরাপত্তার জন্য অর্ডারের বিস্তারিত শুধুমাত্র প্রকৃত ক্রেতা বা যাচাইকৃত মোবাইল নম্বরের মাধ্যমে দেখা যায়।
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
            >
              <Button>
                <PackageSearch className="h-4 w-4" />
                মোবাইল নম্বর দিয়ে ট্র্যাক করুন
              </Button>
            </Link>
            <Link href="/account/login">
              <Button variant="outline">লগইন করুন</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="overflow-hidden rounded-lg border border-[#E9DFD0] bg-white">
        <KanthaStitchRule variant="light" />
        <div className="p-7 sm:p-10 text-center space-y-4">
          <div className="mx-auto h-14 w-14 rounded-full bg-[#EAF5EF] text-[#1F6E4A] flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-[#245C45]">
            ধন্যবাদ! আপনার অর্ডার গৃহীত হয়েছে
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
            অর্ডার নম্বর: <span className="font-en">{order.order_number}</span>
          </h1>
          <p className="text-sm text-[#777064] max-w-lg mx-auto">
            আমাদের ঘরোয়া কিচেন টিম আপনার অর্ডারটি যাচাই করে শীঘ্রই ফোনে ({order.customer_phone}) নিশ্চিত করবে।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Badge variant="default">অর্ডার স্ট্যাটাস: {ORDER_STATUS_BN[order.order_status]}</Badge>
            <Badge
              variant={
                order.payment_status === "PAID"
                  ? "success"
                  : order.payment_status === "FAILED"
                  ? "danger"
                  : "warning"
              }
            >
              পেমেন্ট স্ট্যাটাস: {PAYMENT_STATUS_BN[order.payment_status]}
            </Badge>
          </div>
        </div>
      </div>

      {sp.gateway_notice === "unconfigured" && (
        <Alert variant="warning">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">পেমেন্ট সম্পর্কে জরুরি তথ্য</p>
              <p className="text-xs mt-1">
                {PAYMENT_METHOD_BN[order.payment_method]} দিয়ে অনলাইন পেমেন্ট এই মুহূর্তে চালু নেই, তাই আপনার কাছ থেকে কোনো টাকা কাটা হয়নি। আপনার অর্ডারটি নিরাপদে গ্রহণ করা হয়েছে—আমাদের টিম শীঘ্রই ফোন করে পেমেন্ট বা ক্যাশ অন ডেলিভারি নিশ্চিত করবে।
              </p>
            </div>
          </div>
        </Alert>
      )}

      {sp.payment === "failed" && (
        <Alert variant="destructive">
          অনলাইন পেমেন্ট সম্পন্ন হয়নি (`FAILED`)। তবে আপনার অর্ডারটি সংরক্ষিত রয়েছে।
        </Alert>
      )}

      {/* Order Snapshot Card */}
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pb-4 border-b border-[#E9DFD0]">
          <div>
            <span className="text-xs text-[#777064] block">প্রাপক ও ঠিকানা</span>
            <p className="font-bold text-[#29251F]">{order.customer_name}</p>
            <p className="text-[#777064]">{order.customer_phone}</p>
            <p className="text-[#777064]">
              {order.delivery_address}, {order.area}, {order.upazila},{" "}
              {order.district}
            </p>
          </div>
          <div>
            <span className="text-xs text-[#777064] block">ডেলিভারি সময়সূচি</span>
            <p className="font-bold text-[#29251F]">
              {formatDateBn(order.delivery_date)}
            </p>
            <p className="text-[#777064]">{order.delivery_time_slot}</p>
            <p className="text-xs text-[#245C45] font-semibold mt-1">
              মাধ্যম: {PAYMENT_METHOD_BN[order.payment_method]}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-bold text-[#29251F]">অর্ডারকৃত পদসমূহ</h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-4 text-sm py-2 border-b border-[#E9DFD0]/60"
            >
              <div>
                <p className="font-semibold text-[#29251F]">
                  {item.product_name_bn_snapshot} ×{" "}
                  {toBengaliDigits(item.quantity)}
                </p>
                <p className="text-xs text-[#777064]">
                  {item.variant_label_snapshot}
                </p>
                {item.customization_snapshot?.flavor && (
                  <p className="text-xs text-[#B65F3D]">
                    ফ্লেভার: {item.customization_snapshot.flavor}
                    {item.customization_snapshot.message_on_cake
                      ? ` • বার্তা: “${item.customization_snapshot.message_on_cake}”`
                      : ""}
                  </p>
                )}
              </div>
              <span className="font-bold">{formatBDT(item.line_total)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-sm pt-2">
          <div className="flex justify-between">
            <span className="text-[#777064]">উপমোট</span>
            <span>{formatBDT(order.subtotal)}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-[#1F6E4A]">
              <span>কুপন ছাড় ({order.coupon_code_snapshot})</span>
              <span>- {formatBDT(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#777064]">ডেলিভারি চার্জ</span>
            <span>
              {order.delivery_charge === 0
                ? "ফ্রি"
                : formatBDT(order.delivery_charge)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-[#E9DFD0]">
            <span>সর্বমোট</span>
            <span className="text-[#245C45]">
              {formatBDT(order.total_amount)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/track-order?order=${encodeURIComponent(
              order.order_number
            )}&phone=${encodeURIComponent(order.customer_phone)}`}
          >
            <Button>
              <PackageSearch className="h-4 w-4" />
              অর্ডার ট্র্যাক করুন
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">আরও কেনাকাটা করুন</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
