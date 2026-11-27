"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Printer } from "lucide-react";
import { updateOrderStatusAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_BN, PAYMENT_STATUS_BN } from "@/lib/labels";
import type { OrderStatus, OrderWithDetails, PaymentStatus } from "@/types/domain";

const PAYMENT_STATUSES: PaymentStatus[] = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

export function OrderRowStatusControl({
  order,
  allowedStatuses,
  showDetailLink = true,
}: {
  order: OrderWithDetails;
  /** Current status plus statuses it may legally move to. */
  allowedStatuses: OrderStatus[];
  showDetailLink?: boolean;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState<OrderStatus>(order.order_status);
  const [payStatus, setPayStatus] = useState<PaymentStatus>(order.payment_status);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const isFinal = allowedStatuses.length <= 1;
  const changed =
    nextStatus !== order.order_status || payStatus !== order.payment_status;
  const needsReason = nextStatus === "CANCELLED" && order.order_status !== "CANCELLED";

  return (
    <div className="space-y-2 pt-2">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
          aria-label="অর্ডার স্ট্যাটাস"
          disabled={isFinal}
          className="h-9 rounded-md border border-[#E9DFD0] bg-white px-2.5 text-xs font-bold disabled:opacity-60"
        >
          {allowedStatuses.map((s) => (
            <option key={s} value={s}>
              {s === order.order_status ? `বর্তমান: ${ORDER_STATUS_BN[s]}` : `→ ${ORDER_STATUS_BN[s]}`}
            </option>
          ))}
        </select>

        <select
          value={payStatus}
          onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}
          aria-label="পেমেন্ট স্ট্যাটাস"
          className="h-9 rounded-md border border-[#E9DFD0] bg-white px-2.5 text-xs font-bold"
        >
          {PAYMENT_STATUSES.map((ps) => (
            <option key={ps} value={ps}>
              পেমেন্ট: {PAYMENT_STATUS_BN[ps]}
            </option>
          ))}
        </select>

        <Button
          size="sm"
          disabled={isPending || !changed || (needsReason && !note.trim())}
          onClick={() => {
            if (
              needsReason &&
              !window.confirm("অর্ডারটি বাতিল করবেন? স্টক ফেরত যোগ হবে।")
            )
              return;
            startTransition(async () => {
              const res = await updateOrderStatusAction({
                orderId: order.id,
                nextStatus,
                paymentStatus: payStatus,
                note: note.trim() || undefined,
              });
              setMsg({ ok: res.ok, text: res.message });
              if (res.ok) {
                setNote("");
                router.refresh();
              }
            });
          }}
        >
          {isPending ? "আপডেট হচ্ছে..." : "আপডেট"}
        </Button>

        {showDetailLink && (
          <Link href={`/admin/orders/${order.id}`}>
            <Button variant="outline" size="sm">
              <Eye className="h-3.5 w-3.5" /> বিস্তারিত
            </Button>
          </Link>
        )}
        <Link href={`/admin/orders/${order.id}/invoice`}>
          <Button variant="outline" size="sm">
            <Printer className="h-3.5 w-3.5" /> ইনভয়েস
          </Button>
        </Link>
      </div>

      {changed && (
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={300}
          placeholder={
            needsReason
              ? "বাতিলের কারণ লিখুন (আবশ্যক)"
              : "স্ট্যাটাস পরিবর্তনের নোট (ঐচ্ছিক)"
          }
          className="w-full max-w-md h-9 rounded-md border border-[#E9DFD0] bg-white px-3 text-xs"
        />
      )}

      {msg && (
        <p
          className={`text-xs font-semibold ${msg.ok ? "text-[#1F6E4A]" : "text-[#A63228]"}`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}
