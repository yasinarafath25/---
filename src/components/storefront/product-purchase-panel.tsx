"use client";

import { useState } from "react";
import { ShoppingBag, Plus, Minus, Check } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, Label } from "@/components/ui/primitives";
import type { ProductWithDetails } from "@/types/domain";

export function ProductPurchasePanel({
  product,
}: {
  product: ProductWithDetails;
}) {
  const { addItem } = useCart();

  const defaultVariant =
    product.variants.find((v) => v.is_default) ?? product.variants[0] ?? null;

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    defaultVariant?.id ?? null
  );
  const [quantity, setQuantity] = useState<number>(product.min_order_qty);
  const [flavor, setFlavor] = useState<string>(
    product.available_flavors[0] ?? ""
  );
  const [messageOnCake, setMessageOnCake] = useState<string>("");
  const [preferredDate, setPreferredDate] = useState<string>("");
  const [instructions, setInstructions] = useState<string>("");
  const [addedNotice, setAddedNotice] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;

  const regularPrice = activeVariant ? activeVariant.price : product.base_price;
  const unitPrice = activeVariant
    ? activeVariant.discount_price && activeVariant.discount_price < activeVariant.price
      ? activeVariant.discount_price
      : activeVariant.price
    : product.effective_price;

  const maxAllowed = Math.min(
    product.max_order_qty,
    product.inventory.stock_qty
  );

  const handleAdd = () => {
    setErrorMsg(null);
    if (!product.is_orderable_now) {
      setErrorMsg(product.orderability_reason_bn || "এই মুহূর্তে অর্ডারযোগ্য নয়");
      return;
    }

    if (
      product.is_customizable_cake &&
      product.available_flavors.length > 0 &&
      !flavor
    ) {
      setErrorMsg("অনুগ্রহ করে কেকের ফ্লেভার নির্বাচন করুন");
      return;
    }

    addItem({
      product_id: product.id,
      slug: product.slug,
      name_bn: product.name_bn,
      name_en: product.name_en,
      image_url: product.images[0]?.url || "/images/products/bhapa-pitha.jpg",
      variant_id: activeVariant?.id ?? null,
      variant_label_bn: activeVariant?.label_bn ?? product.unit_label,
      unit_price: unitPrice,
      quantity,
      min_order_qty: product.min_order_qty,
      max_order_qty: product.max_order_qty,
      stock_qty: product.inventory.stock_qty,
      weight_grams: activeVariant?.weight_grams ?? product.weight_grams ?? 500,
      is_perishable: !(
        product.tags.includes("সারা দেশে ডেলিভারি") ||
        product.slug.includes("nakshi-pitha") ||
        product.slug.includes("beni-jhuri")
      ),
      customization: product.is_customizable_cake
        ? {
            weight: activeVariant?.label_bn ?? product.unit_label,
            flavor,
            message_on_cake: messageOnCake.trim() || undefined,
            delivery_date: preferredDate || undefined,
            instructions: instructions.trim() || undefined,
          }
        : {},
    });

    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Price Block */}
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-bold text-[#245C45]">
          {formatBDT(unitPrice)}
        </span>
        {unitPrice < regularPrice && (
          <span className="text-base text-[#777064] line-through">
            {formatBDT(regularPrice)}
          </span>
        )}
        <span className="text-sm text-[#777064]">
          / {activeVariant?.label_bn ?? product.unit_label}
        </span>
      </div>

      {/* Variant Selector */}
      {product.variants.length > 0 && (
        <div>
          <Label>প্যাকেজ / ওজন নির্বাচন করুন</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1.5">
            {product.variants.map((v) => {
              const vPrice =
                v.discount_price && v.discount_price < v.price
                  ? v.discount_price
                  : v.price;
              const selected = v.id === activeVariant?.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`p-3 rounded-md border text-left transition-colors ${
                    selected
                      ? "border-[#245C45] bg-[#EAF5EF]/60 ring-1 ring-[#245C45]"
                      : "border-[#D9CCB8] bg-white hover:border-[#245C45]"
                  }`}
                >
                  <span className="block text-sm font-bold text-[#29251F]">
                    {v.label_bn}
                  </span>
                  <span className="text-xs font-semibold text-[#245C45]">
                    {formatBDT(vPrice)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cake Customization Module */}
      {product.is_customizable_cake && (
        <div className="rounded-lg border border-[#D6A64F]/70 bg-[#FFF8ED] p-4 sm:p-5 space-y-4">
          <div className="border-b border-[#E9DFD0] pb-2">
            <p className="text-sm font-bold text-[#245C45]">
              আপনার কেক কাস্টমাইজ করুন
            </p>
            <p className="text-xs text-[#777064]">
              পছন্দের ফ্লেভার, ওজন ও শুভেচ্ছা বার্তা উল্লেখ করুন
            </p>
          </div>

          {product.available_flavors.length > 0 && (
            <div>
              <Label htmlFor="cake-flavor">ফ্লেভার নির্বাচন করুন *</Label>
              <select
                id="cake-flavor"
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                className="w-full h-11 rounded-md border border-[#D9CCB8] bg-white px-3 text-sm font-medium"
              >
                {product.available_flavors.map((flv) => (
                  <option key={flv} value={flv}>
                    {flv}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="cake-msg">কেকের ওপর লেখা বার্তা (ঐচ্ছিক)</Label>
              <span className="text-[11px] text-[#777064]">
                {toBengaliDigits(messageOnCake.length)}/৬০
              </span>
            </div>
            <Input
              id="cake-msg"
              maxLength={60}
              value={messageOnCake}
              onChange={(e) => setMessageOnCake(e.target.value)}
              placeholder='যেমন: "শুভ জন্মদিন বাবা" বা "Happy Anniversary"'
            />
          </div>

          <div>
            <Label htmlFor="cake-date">পছন্দের ডেলিভারি তারিখ (ঐচ্ছিক)</Label>
            <Input
              id="cake-date"
              type="date"
              value={preferredDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setPreferredDate(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="cake-notes">
              বিশেষ নির্দেশনা (কম চিনি / ডেকোরেশন নোট)
            </Label>
            <Textarea
              id="cake-notes"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="উদাহরণ: হালকা মিষ্টি ক্রিম দেবেন, ডিম ছাড়া বা নির্দিষ্ট রঙের ফুল..."
              className="min-h-[76px]"
            />
          </div>
        </div>
      )}

      {/* Pre-order Notice */}
      {(product.availability.mode === "PRE_ORDER_ONLY" ||
        product.availability.preorder_enabled) && (
        <Alert variant="warning">
          <p className="font-bold">প্রি-অর্ডার পণ্য</p>
          <p className="text-xs mt-0.5">
            {product.availability.preorder_note_bn ||
              `সর্বনিম্ন ডেলিভারি তারিখ: ${
                product.availability.preorder_release_date ||
                "নির্ধারিত শিডিউল অনুযায়ী"
              }`}
          </p>
        </Alert>
      )}

      {errorMsg && <Alert variant="destructive">{errorMsg}</Alert>}

      {/* Quantity Stepper + Add to Cart CTA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <div className="inline-flex items-center justify-between rounded-md border border-[#D9CCB8] bg-white px-2 h-12 sm:w-36">
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.max(product.min_order_qty, q - 1))
            }
            aria-label="পরিমাণ কমান"
            className="h-9 w-9 rounded-sm hover:bg-[#FFF8ED] inline-flex items-center justify-center"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="font-bold text-base">
            {toBengaliDigits(quantity)}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxAllowed || 1, q + 1))}
            aria-label="পরিমাণ বাড়ান"
            className="h-9 w-9 rounded-sm hover:bg-[#FFF8ED] inline-flex items-center justify-center"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <Button
          size="lg"
          disabled={!product.is_orderable_now}
          onClick={handleAdd}
          className="flex-1"
        >
          {addedNotice ? (
            <>
              <Check className="h-5 w-5" />
              কার্টে যুক্ত হয়েছে!
            </>
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" />
              কার্টে যোগ করুন • {formatBDT(unitPrice * quantity)}
            </>
          )}
        </Button>
      </div>

      <p className="text-xs text-[#777064]">
        ন্যূনতম অর্ডার: {toBengaliDigits(product.min_order_qty)}টি • প্রস্তুতি সময়:
        আনুমানিক {toBengaliDigits(product.prep_time_hours)} ঘণ্টা • বর্তমান স্টক:{" "}
        {toBengaliDigits(product.inventory.stock_qty)}টি
      </p>
    </div>
  );
}
