"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import type {
  CustomerAddress,
  DeliveryZoneWithCharge,
  PaymentMethod,
  Profile,
  SiteSettings,
} from "@/types/domain";

interface GatewayStatusMap {
  [key: string]: {
    configured: boolean;
    mode: string;
    note_bn: string;
  };
}

export function CheckoutFormClient({
  zones,
  settings,
  gatewayReadiness,
  initialProfile,
  savedAddresses,
}: {
  zones: DeliveryZoneWithCharge[];
  settings: SiteSettings;
  gatewayReadiness: GatewayStatusMap;
  initialProfile: Omit<Profile, "password_hash"> | null;
  savedAddresses: CustomerAddress[];
}) {
  const router = useRouter();
  const {
    items,
    subtotal,
    totalWeightGrams,
    hasPerishableItems,
    couponCode,
    setCouponCode,
    clearCart,
  } = useCart();

  const defaultAddr =
    savedAddresses.find((a) => a.is_default) ?? savedAddresses[0] ?? null;

  const tomorrowISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const [idempotencyKey] = useState<string>(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `gp-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [customerName, setCustomerName] = useState(
    defaultAddr?.recipient_name || initialProfile?.full_name || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    defaultAddr?.phone || initialProfile?.phone || ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialProfile?.email || ""
  );
  const [zoneId, setZoneId] = useState(
    defaultAddr?.zone_id || zones[0]?.id || ""
  );
  const activeZone = zones.find((z) => z.id === zoneId) ?? zones[0] ?? null;

  const [district, setDistrict] = useState(
    defaultAddr?.district || activeZone?.district || "ঢাকা (Dhaka)"
  );
  const [upazila, setUpazila] = useState(
    defaultAddr?.upazila || activeZone?.upazila || ""
  );
  const [area, setArea] = useState(
    defaultAddr?.area || activeZone?.areas[0] || ""
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    defaultAddr?.street_address || ""
  );
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(tomorrowISO);
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState(
    activeZone?.available_slots[0] || "সকাল ৯:০০ – দুপুর ১:০০"
  );
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("CASH_ON_DELIVERY");

  const [couponInput, setCouponInput] = useState(couponCode);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync zone defaults when user picks a different delivery zone
  useEffect(() => {
    if (!activeZone) return;
    setDistrict(activeZone.district);
    setUpazila(activeZone.upazila);
    if (activeZone.areas.length > 0 && !activeZone.areas.includes(area)) {
      setArea(activeZone.areas[0]);
    }
    if (
      activeZone.available_slots.length > 0 &&
      !activeZone.available_slots.includes(deliveryTimeSlot)
    ) {
      setDeliveryTimeSlot(activeZone.available_slots[0]);
    }
  }, [zoneId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-validate active coupon on mount if set from cart
  useEffect(() => {
    if (!couponCode || subtotal <= 0) return;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    })
      .then((r) => r.json())
      .then((d: { valid?: boolean; discountAmount?: number }) => {
        if (d.valid && d.discountAmount) {
          setDiscountAmount(d.discountAmount);
        }
      })
      .catch(() => {});
  }, [couponCode, subtotal]);

  const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);
  const deliveryFee = useMemo(() => {
    if (!activeZone) return 0;
    if (
      activeZone.charge.free_delivery_min_order !== null &&
      subtotalAfterDiscount >= activeZone.charge.free_delivery_min_order
    ) {
      return 0;
    }
    const extraKg = Math.max(0, Math.ceil(totalWeightGrams / 1000) - 1);
    return (
      activeZone.charge.base_charge + extraKg * activeZone.charge.extra_per_kg
    );
  }, [activeZone, subtotalAfterDiscount, totalWeightGrams]);

  const totalPayable = subtotalAfterDiscount + deliveryFee;

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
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
      setCouponMsg(data.message);
    } else {
      setCouponCode("");
      setDiscountAmount(0);
      setCouponMsg(data.message);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotency_key: idempotencyKey,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          district,
          upazila,
          area,
          delivery_address: deliveryAddress,
          delivery_zone_id: zoneId,
          delivery_instructions: deliveryInstructions,
          delivery_date: deliveryDate,
          delivery_time_slot: deliveryTimeSlot,
          payment_method: paymentMethod,
          coupon_code: couponCode || couponInput || "",
          items: items.map((i) => ({
            product_id: i.product_id,
            variant_id: i.variant_id,
            quantity: i.quantity,
            customization: i.customization,
          })),
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        orderNumber?: string;
        paymentInit?: {
          status: string;
          redirectUrl?: string;
          message_bn: string;
        };
      };

      if (!res.ok || !data.ok || !data.orderNumber) {
        setErrorMsg(data.message || "অর্ডার সম্পন্ন করা যায়নি");
        setSubmitting(false);
        return;
      }

      clearCart();

      if (
        data.paymentInit?.status === "REDIRECT_REQUIRED" &&
        data.paymentInit.redirectUrl
      ) {
        window.location.href = data.paymentInit.redirectUrl;
        return;
      }

      const gatewayFlag =
        data.paymentInit?.status === "GATEWAY_NOT_CONFIGURED"
          ? "?gateway_notice=unconfigured"
          : "";

      router.push(
        `/order-success/${encodeURIComponent(data.orderNumber)}${gatewayFlag}`
      );
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। পুনরায় চেষ্টা করুন।");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-12 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-xl font-bold">চেকআউট করার মতো কোনো পণ্য কার্টে নেই</h2>
        <Link href="/shop">
          <Button>পিঠা ও কেক বেছে নিন</Button>
        </Link>
      </div>
    );
  }

  const paymentOptions: Array<{
    method: PaymentMethod;
    enabled: boolean;
    label_bn: string;
  }> = [
    {
      method: "CASH_ON_DELIVERY",
      enabled: settings.enable_cod,
      label_bn: "ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পরিশোধ)",
    },
    {
      method: "BKASH",
      enabled: settings.enable_bkash,
      label_bn: "বিকাশ পেমেন্ট (bKash Official Checkout)",
    },
    {
      method: "NAGAD",
      enabled: settings.enable_nagad,
      label_bn: "নগদ পেমেন্ট (Nagad Merchant PGW)",
    },
    {
      method: "SSLCOMMERZ",
      enabled: settings.enable_sslcommerz,
      label_bn: "কার্ড ও মোবাইল ব্যাংকিং (SSLCommerz)",
    },
  ];

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Customer, Address, Schedule & Payment */}
      <div className="lg:col-span-7 space-y-6">
        {errorMsg && <Alert variant="destructive">{errorMsg}</Alert>}

        {/* Saved Address Quick Picker */}
        {savedAddresses.length > 0 && (
          <div className="rounded-lg border border-[#D6A64F]/50 bg-[#FFF8ED] p-4 space-y-2">
            <p className="text-xs font-bold text-[#245C45]">
              সংরক্ষিত ঠিকানা থেকে পূরণ করুন:
            </p>
            <div className="flex flex-wrap gap-2">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    setCustomerName(addr.recipient_name);
                    setCustomerPhone(addr.phone);
                    if (addr.zone_id) setZoneId(addr.zone_id);
                    setDistrict(addr.district);
                    setUpazila(addr.upazila);
                    setArea(addr.area);
                    setDeliveryAddress(addr.street_address);
                  }}
                  className="px-3 py-1.5 rounded-md bg-white border border-[#E9DFD0] text-xs font-semibold hover:border-[#245C45]"
                >
                  {addr.label}: {addr.area}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Customer Info */}
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#245C45]">
            ১. প্রাপকের যোগাযোগ তথ্য
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="co-name">পূর্ণ নাম *</Label>
              <Input
                id="co-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="প্রাপকের নাম"
              />
            </div>
            <div>
              <Label htmlFor="co-phone">মোবাইল নম্বর (বাংলাদেশ) *</Label>
              <Input
                id="co-phone"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="017XXXXXXXX"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="co-email">ইমেইল ঠিকানা (ঐচ্ছিক)</Label>
            <Input
              id="co-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </section>

        {/* Step 2: Delivery Zone & Address */}
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#245C45]">
            ২. ডেলিভারি জোন ও বিস্তারিত ঠিকানা
          </h2>

          <div>
            <Label htmlFor="co-zone">ডেলিভারি জোন নির্বাচন করুন *</Label>
            <select
              id="co-zone"
              required
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm font-medium"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name_bn} — ৳{toBengaliDigits(z.charge.base_charge)} ({z.estimated_hours})
                </option>
              ))}
            </select>
            {hasPerishableItems && activeZone && !activeZone.allow_perishable && (
              <p className="text-xs font-semibold text-[#A63228] mt-1.5">
                সতর্কতা: আপনার কার্টে পচনশীল আইটেম রয়েছে যা এই কুরিয়ার জোনে পাঠানো সম্ভব নয়।
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="co-district">জেলা *</Label>
              <Input
                id="co-district"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="co-upazila">উপজেলা / থানা *</Label>
              <Input
                id="co-upazila"
                required
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="co-area">এলাকা / মহল্লা *</Label>
              <Input
                id="co-area"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="যেমন: ধানমন্ডি ৯/এ"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="co-addr">বাসা, ফ্ল্যাট ও রোড নম্বরসহ সম্পূর্ণ ঠিকানা *</Label>
            <Textarea
              id="co-addr"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="উদাহরণ: বাসা ১২, রোড ৫, ফ্ল্যাট ৪বি, মসজিদের পাশে..."
            />
          </div>

          <div>
            <Label htmlFor="co-inst">ডেলিভারি নির্দেশনা (ঐচ্ছিক)</Label>
            <Input
              id="co-inst"
              value={deliveryInstructions}
              onChange={(e) => setDeliveryInstructions(e.target.value)}
              placeholder="গেটে পৌঁছে কল দেবেন / গিফট নোট..."
            />
          </div>
        </section>

        {/* Step 3: Delivery Schedule */}
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#245C45]">
            ৩. পছন্দের ডেলিভারি তারিখ ও সময়
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="co-date">ডেলিভারির তারিখ *</Label>
              <Input
                id="co-date"
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="co-slot">সম্ভাব্য সময়সীমা *</Label>
              <select
                id="co-slot"
                required
                value={deliveryTimeSlot}
                onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
              >
                {(activeZone?.available_slots || ["সকাল ৯:০০ – দুপুর ১:০০"]).map(
                  (slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
        </section>

        {/* Step 4: Payment Method */}
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#245C45]">
            ৪. পেমেন্ট পদ্ধতি নির্বাচন করুন
          </h2>

          <div className="space-y-3">
            {paymentOptions
              .filter((opt) => opt.enabled)
              .map((opt) => {
                const readiness = gatewayReadiness[opt.method];
                const selected = paymentMethod === opt.method;
                return (
                  <label
                    key={opt.method}
                    className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-all ${
                      selected
                        ? "border-[#245C45] bg-[#EAF5EF]/50 ring-1 ring-[#245C45]"
                        : "border-[#E9DFD0] bg-white hover:border-[#245C45]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={opt.method}
                      checked={selected}
                      onChange={() => setPaymentMethod(opt.method)}
                      className="mt-1 h-4 w-4 accent-[#245C45]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#29251F]">
                          {opt.label_bn}
                        </span>
                        {opt.method === "CASH_ON_DELIVERY" ? (
                          <Badge variant="success">সর্বদা সক্রিয়</Badge>
                        ) : readiness?.configured ? (
                          <Badge variant="success">{readiness.mode}</Badge>
                        ) : (
                          <Badge variant="warning">API কী সংযোজন আবশ্যক</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#777064] mt-1">
                        {readiness?.note_bn}
                      </p>
                    </div>
                  </label>
                );
              })}
          </div>
        </section>
      </div>

      {/* Right: Sticky Order Summary */}
      <div className="lg:col-span-5">
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-5 sticky top-24">
          <h2 className="text-xl font-bold text-[#29251F]">অর্ডার সামারি</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex justify-between gap-3 text-sm pb-3 border-b border-[#E9DFD0]/70"
              >
                <div>
                  <p className="font-bold text-[#29251F]">
                    {item.name_bn} × {toBengaliDigits(item.quantity)}
                  </p>
                  <p className="text-xs text-[#777064]">{item.variant_label_bn}</p>
                  {item.customization?.flavor && (
                    <p className="text-[11px] text-[#B65F3D]">
                      {item.customization.flavor}
                      {item.customization.message_on_cake
                        ? ` • “${item.customization.message_on_cake}”`
                        : ""}
                    </p>
                  )}
                </div>
                <span className="font-bold text-[#29251F] shrink-0">
                  {formatBDT(item.unit_price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon Verification */}
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="কুপন কোড"
              />
              <Button type="button" variant="outline" onClick={handleApplyCoupon}>
                যাচাই
              </Button>
            </div>
            {couponMsg && (
              <p className="text-xs font-semibold text-[#245C45]">{couponMsg}</p>
            )}
          </div>

          <div className="space-y-2 text-sm pt-2 border-t border-[#E9DFD0]">
            <div className="flex justify-between">
              <span className="text-[#777064]">উপমোট</span>
              <span className="font-semibold">{formatBDT(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#1F6E4A]">
                <span>কুপন ছাড়</span>
                <span className="font-semibold">
                  - {formatBDT(discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#777064]">ডেলিভারি চার্জ</span>
              <span className="font-semibold">
                {deliveryFee === 0 ? "ফ্রি" : formatBDT(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-xl font-bold pt-3 border-t border-[#E9DFD0]">
              <span>সর্বমোট প্রদেয়</span>
              <span className="text-[#245C45]">{formatBDT(totalPayable)}</span>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={
              submitting ||
              Boolean(
                hasPerishableItems && activeZone && !activeZone.allow_perishable
              )
            }
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? "অর্ডার নিশ্চিত করা হচ্ছে..."
              : `অর্ডার নিশ্চিত করুন (${formatBDT(totalPayable)})`}
          </Button>

          <p className="text-center text-xs text-[#777064]">
            সার্ভার-সাইড মূল্য যাচাইকৃত ও ডুপ্লিকেট-সুরক্ষিত চেকআউট
          </p>
        </div>
      </div>
    </form>
  );
}
