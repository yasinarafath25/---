"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "./product-card";

export function ProductCardClient({ product }: { product: CardProduct }) {
  const { addItem } = useCart();
  const primaryImage = product.images[0];
  const defaultVariant =
    product.variants.find((v) => v.is_default) ?? product.variants[0] ?? null;

  const regularPrice = defaultVariant ? defaultVariant.price : product.base_price;
  const salePrice = product.effective_price;
  const hasDiscount = salePrice < regularPrice;
  const isPerishable = !(
    product.tags.includes("সারা দেশে ডেলিভারি") ||
    product.slug.includes("nakshi-pitha") ||
    product.slug.includes("beni-jhuri")
  );

  const handleQuickAdd = () => {
    if (!product.is_orderable_now) return;
    if (product.is_customizable_cake) {
      window.location.href = `/product/${product.slug}`;
      return;
    }
    addItem({
      product_id: product.id,
      slug: product.slug,
      name_bn: product.name_bn,
      name_en: product.name_en,
      image_url: primaryImage.url,
      variant_id: defaultVariant?.id ?? null,
      variant_label_bn: defaultVariant?.label_bn ?? product.unit_label,
      unit_price: salePrice,
      quantity: product.min_order_qty,
      min_order_qty: product.min_order_qty,
      max_order_qty: product.max_order_qty,
      stock_qty: product.inventory.stock_qty,
      weight_grams:
        defaultVariant?.weight_grams ?? product.weight_grams ?? 500,
      is_perishable: isPerishable,
      customization: {},
    });
  };

  return (
    <article className="group rounded-lg border border-[#E9DFD0] bg-white overflow-hidden flex flex-col justify-between hover:border-[#245C45]/50 transition-colors">
      <div>
        {/* Clean Full-Bleed 4:3 Food Photography */}
        <Link
          href={`/product/${product.slug}`}
          className="block relative aspect-4/3 overflow-hidden bg-[#F5ECDC]"
        >
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt_bn}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />

          {/* Restrained editorial status tag (flat matte, zero glassmorphism) */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.availability.mode === "PRE_ORDER_ONLY" ? (
              <span className="px-2.5 py-0.5 rounded-sm bg-[#B65F3D] text-white text-[11px] font-semibold">
                প্রি-অর্ডার
              </span>
            ) : product.availability.mode === "SEASONAL" ? (
              <span className="px-2.5 py-0.5 rounded-sm bg-[#245C45] text-white text-[11px] font-semibold">
                শীতকালীন
              </span>
            ) : null}
            {hasDiscount && (
              <span className="px-2.5 py-0.5 rounded-sm bg-[#D6A64F] text-[#29251F] text-[11px] font-bold">
                সাশ্রয় {formatBDT(regularPrice - salePrice)}
              </span>
            )}
          </div>

          {primaryImage.is_placeholder && (
            <span className="absolute bottom-2.5 right-2.5 rounded-sm bg-[#29251F]/85 px-2 py-0.5 text-[10px] font-medium text-[#FFF8ED]">
              নমুনা ডেমো ছবি
            </span>
          )}
        </Link>

        {/* Editorial Product Metadata */}
        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#777064]">
            <span className="font-medium text-[#B65F3D]">
              {product.category.name_bn}
            </span>
            <span>প্রস্তুতি: {toBengaliDigits(product.prep_time_hours)} ঘণ্টা</span>
          </div>

          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="text-lg font-bold text-[#29251F] group-hover:text-[#245C45] transition-colors line-clamp-1">
              {product.name_bn}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-[#777064] line-clamp-2 min-h-[2.6rem]">
            {product.short_description_bn}
          </p>
        </div>
      </div>

      {/* Price, Stock & Functional Actions */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#E9DFD0]/70 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-xl font-bold text-[#245C45]">
              {formatBDT(salePrice)}
            </span>
            {hasDiscount && (
              <span className="ml-2 text-xs text-[#777064] line-through">
                {formatBDT(regularPrice)}
              </span>
            )}
            <span className="block text-[11px] text-[#777064]">
              {defaultVariant?.label_bn ?? product.unit_label}
            </span>
          </div>

          <div className="text-right">
            {product.is_orderable_now ? (
              <span className="text-xs font-semibold text-[#1F6E4A]">
                স্টক: {toBengaliDigits(product.inventory.stock_qty)}টি
              </span>
            ) : (
              <span className="text-xs font-semibold text-[#A63228]">
                {product.orderability_reason_bn || "স্টক নেই"}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          <Link href={`/product/${product.slug}`} className="col-span-2">
            <Button variant="outline" size="sm" className="w-full h-10">
              বিস্তারিত
            </Button>
          </Link>

          {product.is_customizable_cake ? (
            <Link href={`/product/${product.slug}`} className="col-span-3">
              <Button variant="secondary" size="sm" className="w-full h-10">
                কাস্টমাইজ করুন
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : (
            <Button
              size="sm"
              className="col-span-3 h-10"
              disabled={!product.is_orderable_now}
              onClick={handleQuickAdd}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              কার্টে যোগ করুন
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
