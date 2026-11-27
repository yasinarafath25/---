import type { Metadata } from "next";
import { headers } from "next/headers";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { formatBDT, formatDateBn } from "@/lib/utils";
import { ORDER_STATUS_BN, PAYMENT_METHOD_BN, PAYMENT_STATUS_BN } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, Label } from "@/components/ui/primitives";
import type { OrderStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাকিং",
  description: "অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে আপনার পিঠা ও কেকের অবস্থান জানুন।",
};

const ORDER_STEPS: Array<{ status: OrderStatus; label_bn: string }> = [
  { status: "NEW", label_bn: "অর্ডার গৃহীত (NEW)" },
  { status: "CONFIRMED", label_bn: "কনফার্মড (CONFIRMED)" },
  { status: "PREPARING", label_bn: "রান্নাঘরে প্রস্তুত হচ্ছে (PREPARING)" },
  {
    status: "READY_FOR_DELIVERY",
    label_bn: "প্যাকেজিং সম্পন্ন (READY_FOR_DELIVERY)",
  },
  {
    status: "OUT_FOR_DELIVERY",
    label_bn: "ডেলিভারির পথে (OUT_FOR_DELIVERY)",
  },
  { status: "DELIVERED", label_bn: "ডেলিভারি সম্পন্ন (DELIVERED)" },
];

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; phone?: string }>;
}) {
  const sp = await searchParams;
  const orderNum = sp.order?.trim() || "";
  const phone = sp.phone?.trim() || "";

  let rateLimited = false;
  let retrySec = 0;
  let matchedOrder = null;

  if (orderNum && phone) {
    const hdrs = await headers();
    const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = await checkRateLimit({
      key: `track:${ip}`,
      limit: 15,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      rateLimited = true;
      retrySec = rl.retryAfterSec;
    } else {
      matchedOrder = (await Repository.trackOrderPublic(orderNum, phone));
    }
  }

  const currentIdx = matchedOrder
    ? ORDER_STEPS.findIndex((s) => s.status === matchedOrder.order_status)
    : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
          লাইভ অর্ডার ট্র্যাকার
        </p>
        <h1 className="text-3xl font-bold text-[#29251F]">
          আপনার অর্ডারের বর্তমান অবস্থা জানুন
        </h1>
        <p className="text-sm text-[#777064]">
          অর্ডার নম্বর (যেমন: GP-20261127-XXXX) এবং অর্ডারে ব্যবহৃত মোবাইল নম্বর দিন।
        </p>
      </div>

      <form
        action="/track-order"
        method="GET"
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-5">
          <Label htmlFor="trk-order">অর্ডার নম্বর *</Label>
          <Input
            id="trk-order"
            name="order"
            required
            defaultValue={orderNum}
            placeholder="GP-20261127-1234"
          />
        </div>
        <div className="sm:col-span-5">
          <Label htmlFor="trk-phone">মোবাইল নম্বর *</Label>
          <Input
            id="trk-phone"
            name="phone"
            required
            defaultValue={phone}
            placeholder="017XXXXXXXX"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" className="w-full">
            খুঁজুন
          </Button>
        </div>
      </form>

      {rateLimited && (
        <Alert variant="destructive">
          অতিরিক্ত অনুরোধের কারণে {retrySec} সেকেন্ড পর পুনরায় চেষ্টা করুন।
        </Alert>
      )}

      {!rateLimited && orderNum && phone && !matchedOrder && (
        <div className="rounded-lg border border-[#F1B9B5] bg-[#FCECEB] p-6 text-center text-sm text-[#942920] font-semibold">
          প্রদত্ত অর্ডার নম্বর ও মোবাইল নম্বরের সাথে মিলে এমন কোনো অর্ডার পাওয়া যায়নি। অনুগ্রহ করে নম্বর দুটি পুনরায় মিলিয়ে দেখুন।
        </div>
      )}

      {matchedOrder && (
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E9DFD0]">
            <div>
              <span className="text-xs text-[#777064]">অর্ডার কোড</span>
              <h2 className="text-xl font-bold font-en">
                {matchedOrder.order_number}
              </h2>
              <p className="text-xs text-[#777064]">
                ডেলিভারি তারিখ: {formatDateBn(matchedOrder.delivery_date)} (
                {matchedOrder.delivery_time_slot})
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="default">{ORDER_STATUS_BN[matchedOrder.order_status]}</Badge>
              <Badge
                variant={
                  matchedOrder.payment_status === "PAID" ? "success" : "warning"
                }
              >
                পেমেন্ট: {PAYMENT_STATUS_BN[matchedOrder.payment_status]}
              </Badge>
            </div>
          </div>

          {matchedOrder.order_status === "CANCELLED" ? (
            <div className="rounded-md bg-[#FCECEB] border border-[#F1B9B5] p-4 flex items-center gap-3 text-[#A63228]">
              <XCircle className="h-6 w-6 shrink-0" />
              <div>
                <p className="font-bold">অর্ডারটি বাতিল করা হয়েছে (CANCELLED)</p>
                {matchedOrder.cancelled_reason && (
                  <p className="text-xs mt-0.5">
                    কারণ: {matchedOrder.cancelled_reason}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <ol className="space-y-4">
              {ORDER_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <li key={step.status} className="flex items-center gap-3.5">
                    {done ? (
                      <CheckCircle2 className="h-6 w-6 text-[#245C45] shrink-0" />
                    ) : (
                      <Circle className="h-6 w-6 text-[#E9DFD0] shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        done
                          ? "font-bold text-[#29251F]"
                          : "font-medium text-[#777064]"
                      }`}
                    >
                      {step.label_bn}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="pt-4 border-t border-[#E9DFD0] flex items-center justify-between text-sm">
            <span className="text-[#777064]">সর্বমোট অর্ডার মূল্য</span>
            <span className="text-lg font-bold text-[#245C45]">
              {formatBDT(matchedOrder.total_amount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
