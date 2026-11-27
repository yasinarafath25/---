import type { ProductWithDetails } from "@/types/domain";
import { ProductCardClient } from "./product-card-client";

/**
 * Only the fields a product card actually renders. Passing the full
 * ProductWithDetails to the client component serialised descriptions,
 * ingredients, storage notes, category SEO text etc. into every page's
 * HTML (≈200 KB on the home page).
 */
export type CardProduct = Pick<
  ProductWithDetails,
  | "id"
  | "slug"
  | "name_bn"
  | "name_en"
  | "short_description_bn"
  | "base_price"
  | "effective_price"
  | "unit_label"
  | "weight_grams"
  | "min_order_qty"
  | "max_order_qty"
  | "prep_time_hours"
  | "is_customizable_cake"
  | "is_orderable_now"
  | "orderability_reason_bn"
  | "tags"
> & {
  images: Array<Pick<ProductWithDetails["images"][number], "url" | "alt_bn" | "is_placeholder">>;
  variants: Array<
    Pick<ProductWithDetails["variants"][number], "id" | "label_bn" | "price" | "is_default" | "weight_grams">
  >;
  category: Pick<ProductWithDetails["category"], "name_bn">;
  inventory: Pick<ProductWithDetails["inventory"], "stock_qty">;
  availability: Pick<ProductWithDetails["availability"], "mode">;
};

export function toCardProduct(p: ProductWithDetails): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name_bn: p.name_bn,
    name_en: p.name_en,
    short_description_bn: p.short_description_bn,
    base_price: p.base_price,
    effective_price: p.effective_price,
    unit_label: p.unit_label,
    weight_grams: p.weight_grams,
    min_order_qty: p.min_order_qty,
    max_order_qty: p.max_order_qty,
    prep_time_hours: p.prep_time_hours,
    is_customizable_cake: p.is_customizable_cake,
    is_orderable_now: p.is_orderable_now,
    orderability_reason_bn: p.orderability_reason_bn,
    tags: p.tags,
    images: p.images.slice(0, 1).map((i) => ({
      url: i.url,
      alt_bn: i.alt_bn,
      is_placeholder: i.is_placeholder,
    })),
    variants: p.variants.map((v) => ({
      id: v.id,
      label_bn: v.label_bn,
      price: v.price,
      is_default: v.is_default,
      weight_grams: v.weight_grams,
    })),
    category: { name_bn: p.category.name_bn },
    inventory: { stock_qty: p.inventory.stock_qty },
    availability: { mode: p.availability.mode },
  };
}

export function ProductCard({ product }: { product: ProductWithDetails }) {
  return <ProductCardClient product={toCardProduct(product)} />;
}
