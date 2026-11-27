"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Label } from "@/components/ui/primitives";
import type { DeliveryZoneWithCharge } from "@/types/domain";

export function CartPageClient({
  zones,
}: {
  zones: DeliveryZoneWithCharge[];
}) {
  const {
    items,
    subtotal,
    totalWeightGrams,
    hasPerishableItems,
    couponCode,
    setCouponCode,
    updateQuantity,
    removeItem,
  } = useCart();

  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    zones[0]?.id ?? ""
  );
  const [couponInput, setCouponInput] = useState<string>(couponCode);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [couponFeedback, setCouponFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const selectedZone =
    zones.find((z) => z.id === selectedZoneId) ?? zones[0] ?? null;

  const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);

  let estimatedDelivery = 0;
  let zoneWarning: string | null = null;

  if (selectedZone) {
    if (hasPerishableItems && !selectedZone.allow_perishable) {
      zoneWarning =
        "আপনার কার্টে পচনশীল পিঠা/কেক থাকায় এই কুরিয়ার জোনে পাঠানো সম্ভব নয়। ঢাকা বা শহরতলী জোন নির্বাচন করুন।";
    } else if (
      selectedZone.charge.free_delivery_min_order !== null &&
      subtotalAfterDiscount >= selectedZone.charge.free_delivery_min_order
    ) {
      estimatedDelivery = 0;
    } else {
      const extraKg = Math.max(0, Math.ceil(totalWeightGrams / 1000) - 1);
      estimatedDelivery =
        selectedZone.charge.base_charge +
        extraKg * selectedZone.charge.extra_per_kg;
    }
  }

  const grandTotal = subtotalAfterDiscount + estimatedDelivery;

  const applyCoupon = async () => {
    setCheckingCoupon(true);
    setCouponFeedback(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal }),
      });
      const data = (await res.json()) as {
        valid: boolean;
        code?: string;
        discountAmount: number;
        message: string;
      };
      if (data.valid && data.code) {
        setCouponCode(data.code);
        setDiscountAmount(data.discountAmount);
        setCouponFeedback({ ok: true, text: data.message });
      } else {
        setDiscountAmount(0);
        setCouponFeedback({ ok: false, text: data.message });
      }
    } catch {
      setCouponFeedback({ ok: false, text: "কুপন যাচাই করা যায়নি" });
    } finally {
      setCheckingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-10 sm:p-16 text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto h-14 w-14 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#B65F3D] flex items-center justify-center">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold text-[#29251F]">
          আপনার শপিং কার্ট বর্তমানে খালি
        </h2>
        <p className="text-sm text-[#777064]">
          মৌসুমী ভাপা পিঠা, ক্ষীরসা পাটিসাপটা, নকশি পিঠা বা জন্মদিনের কেক বেছে নিন।
        </p>
        <Link href="/shop">
          <Button size="lg">পিঠা ও কেক দেখুন</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Cart Line Items */}
      <div className="lg:col-span-7 space-y-4">
        {items.map((item) => (
          <div
            key={item.key}
            className="rounded-lg border border-[#E9DFD0] bg-white p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
          >
            <div className="relative h-24 w-24 rounded-md overflow-hidden border border-[#E9DFD0] bg-[#FFF8ED] shrink-0">
              <Image
                src={item.image_url}
                alt={item.name_bn}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>

            <div className="flex-1 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-lg font-bold text-[#29251F] hover:text-[#245C45]"
                  >
                    {item.name_bn}
                  </Link>
                  <p className="text-xs text-[#777064]">
                    {item.variant_label_bn} • একক মূল্য {formatBDT(item.unit_price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  aria-label="পণ্য মুছুন"
                  className="h-9 w-9 rounded-md text-[#A63228] hover:bg-[#FCECEB] inline-flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {item.customization?.flavor && (
                <div className="rounded-md bg-[#FFF8ED] p-2.5 text-xs text-[#29251F] space-y-0.5 border border-[#E9DFD0]">
                  <p>
                    <strong>ফ্লেভার:</strong> {item.customization.flavor}
                  </p>
                  {item.customization.message_on_cake && (
                    <p>
                      <strong>কেকের বার্তা:</strong> “
                      {item.customization.message_on_cake}”
                    </p>
                  )}
                  {item.customization.instructions && (
                    <p>
                      <strong>নির্দেশনা:</strong> {item.customization.instructions}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <div className="inline-flex items-center gap-1 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] p-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    aria-label="পরিমাণ কমান"
                    className="h-8 w-8 rounded-sm bg-white inline-flex items-center justify-center"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold">
                    {toBengaliDigits(item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    aria-label="পরিমাণ বাড়ান"
                    className="h-8 w-8 rounded-sm bg-white inline-flex items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="text-lg font-bold text-[#245C45]">
                  {formatBDT(item.unit_price * item.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary, Delivery Estimator & Coupon */}
      <div className="lg:col-span-5">
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-5 sticky top-24">
          <h2 className="text-xl font-bold text-[#29251F]">অর্ডার সারসংক্ষেপ</h2>

          {/* Delivery Zone Estimator */}
          <div>
            <Label htmlFor="cart-zone">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#245C45]" />
                আনুমানিক ডেলিভারি এলাকা
              </span>
            </Label>
            <select
              id="cart-zone"
              value={selectedZoneId}
              onChange={(e) => setSelectedZoneId(e.target.value)}
              className="w-full h-11 rounded-md border border-[#E9DFD0] bg-[#FFF8ED]/60 px-3 text-sm"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name_bn} — ৳{toBengaliDigits(z.charge.base_charge)}
                </option>
              ))}
            </select>
            {selectedZone?.charge.free_delivery_min_order && (
              <p className="text-xs text-[#1F6E4A] mt-1.5">
                এই জোনে {formatBDT(selectedZone.charge.free_delivery_min_order)}+ অর্ডারে ডেলিভারি ফ্রি!
              </p>
            )}
            {zoneWarning && (
              <Alert variant="warning" className="mt-2 text-xs">
                {zoneWarning}
              </Alert>
            )}
          </div>

          {/* Coupon Code Box */}
          <div>
            <Label htmlFor="cart-coupon">কুপন কোড (যেমন: SHITKAL10)</Label>
            <div className="flex gap-2">
              <Input
                id="cart-coupon"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="কুপন কোড লিখুন"
              />
              <Button
                type="button"
                variant="outline"
                disabled={checkingCoupon}
                onClick={applyCoupon}
              >
                প্রয়োগ
              </Button>
            </div>
            {couponFeedback && (
              <p
                className={`text-xs font-semibold mt-1.5 ${
                  couponFeedback.ok ? "text-[#1F6E4A]" : "text-[#A63228]"
                }`}
              >
                {couponFeedback.text}
              </p>
            )}
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-2.5 pt-3 border-t border-[#E9DFD0] text-sm">
            <div className="flex justify-between">
              <span className="text-[#777064]">উপমোট (Subtotal)</span>
              <span className="font-semibold">{formatBDT(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#1F6E4A]">
                <span>কুপন ছাড় ({couponCode})</span>
                <span className="font-semibold">
                  - {formatBDT(discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#777064]">আনুমানিক ডেলিভারি চার্জ</span>
              <span className="font-semibold">
                {estimatedDelivery === 0
                  ? "ফ্রি"
                  : formatBDT(estimatedDelivery)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2.5 border-t border-[#E9DFD0]">
              <span>সর্বমোট প্রদেয়</span>
              <span className="text-[#245C45]">{formatBDT(grandTotal)}</span>
            </div>
          </div>

          <Link href="/checkout" className="block">
            <Button size="lg" className="w-full" disabled={Boolean(zoneWarning)}>
              চেকআউট পাতায় যান
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
