import type {
  AdminRole,
  CakeCustomization,
  Coupon,
  DeliveryCharge,
  DeliveryZone,
  Inventory,
  OrderStatus,
  Product,
  ProductAvailability,
  ProductVariant,
} from "@/types/domain";
import { SEASONS, getCurrentSeason, isSeasonKey } from "@/lib/seasons";

/**
 * Pure, deterministic e-commerce domain rules used on the server and verified by Vitest.
 */

export const ROLE_PERMISSIONS: Record<AdminRole, string[]> = {
  SUPER_ADMIN: [
    "admin:manage_roles",
    "settings:write",
    "catalog:write",
    "orders:write",
    "content:write",
    "audit:read",
  ],
  ADMIN: [
    "settings:write",
    "catalog:write",
    "orders:write",
    "content:write",
    "audit:read",
  ],
  ORDER_MANAGER: ["orders:write"],
  CONTENT_MANAGER: ["content:write"],
};

export function roleHasPermission(role: AdminRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function evaluateProductOrderability(
  product: Product,
  inventory: Inventory,
  availability: ProductAvailability,
  referenceDate = new Date()
): { orderable: boolean; reason_bn: string | null } {
  if (!product.is_active || availability.mode === "UNAVAILABLE") {
    return {
      orderable: false,
      reason_bn: "এই পণ্যটি বর্তমানে অর্ডার করা যাচ্ছে না",
    };
  }

  if (inventory.track_inventory && inventory.stock_qty <= 0) {
    return { orderable: false, reason_bn: "স্টক শেষ হয়েছে" };
  }

  const todayISO = referenceDate.toISOString().slice(0, 10);

  if (availability.mode === "SEASONAL") {
    if (
      availability.available_from &&
      todayISO < availability.available_from &&
      !availability.preorder_enabled
    ) {
      return {
        orderable: false,
        reason_bn: `মৌসুমী পণ্যটি ${availability.available_from} থেকে পাওয়া যাবে`,
      };
    }
    if (
      availability.available_until &&
      todayISO > availability.available_until
    ) {
      return {
        orderable: false,
        reason_bn: "এই মৌসুমের অর্ডার সময়সীমা শেষ হয়েছে",
      };
    }
    // No explicit dates: follow the product's Bengali seasons (e.g. তালের পিঠা only in শরৎ).
    const seasons = product.seasons ?? [];
    if (
      !availability.available_from &&
      !availability.available_until &&
      seasons.length > 0 &&
      !seasons.includes(getCurrentSeason(referenceDate))
    ) {
      const names = seasons
        .filter(isSeasonKey)
        .map((k) => `${SEASONS[k].name_bn}কালে`)
        .join(" ও ");
      return {
        orderable: false,
        reason_bn: `এই পিঠা শুধু ${names} পাওয়া যায়`,
      };
    }
  }

  const dayOfWeek = referenceDate.getUTCDay();
  if (
    availability.available_days_of_week.length > 0 &&
    !availability.available_days_of_week.includes(dayOfWeek) &&
    !availability.preorder_enabled
  ) {
    return {
      orderable: false,
      reason_bn: "আজকের দিনে এই পণ্যটি প্রস্তুত করা হয় না",
    };
  }

  return { orderable: true, reason_bn: null };
}

export function validateRequestedDeliveryDate(params: {
  deliveryDateISO: string;
  product: Product;
  availability: ProductAvailability;
  now?: Date;
}): { valid: boolean; error_bn?: string } {
  const { deliveryDateISO, product, availability, now = new Date() } = params;
  const todayISO = now.toISOString().slice(0, 10);

  if (deliveryDateISO < todayISO) {
    return {
      valid: false,
      error_bn: "অতীতের তারিখে ডেলিভারি নির্বাচন করা যাবে না",
    };
  }

  if (
    (availability.mode === "PRE_ORDER_ONLY" || availability.preorder_enabled) &&
    availability.preorder_release_date &&
    deliveryDateISO < availability.preorder_release_date
  ) {
    return {
      valid: false,
      error_bn: `"${product.name_bn}" প্রি-অর্ডার পণ্যটি কমপক্ষে ${availability.preorder_release_date} বা তার পরের তারিখে ডেলিভারি নেওয়া যাবে`,
    };
  }

  // If advance_notice_hours >= 24, block same-day delivery
  if (product.advance_notice_hours >= 24 && deliveryDateISO === todayISO) {
    return {
      valid: false,
      error_bn: `"${product.name_bn}" প্রস্তুত করতে কমপক্ষে ২৪ ঘণ্টা অগ্রিম সময় প্রয়োজন`,
    };
  }

  return { valid: true };
}

export function resolveUnitPrice(
  product: Product,
  variant?: ProductVariant | null
): number {
  if (variant) {
    return variant.discount_price !== null &&
      variant.discount_price !== undefined &&
      variant.discount_price < variant.price
      ? variant.discount_price
      : variant.price;
  }
  return product.discount_price !== null &&
    product.discount_price !== undefined &&
    product.discount_price < product.base_price
    ? product.discount_price
    : product.base_price;
}

export function validateCouponServerSide(params: {
  coupon: Coupon | null | undefined;
  subtotal: number;
  now?: Date;
}): {
  valid: boolean;
  discountAmount: number;
  error_bn?: string;
} {
  const { coupon, subtotal, now = new Date() } = params;

  if (!coupon || !coupon.is_active) {
    return { valid: false, discountAmount: 0, error_bn: "কুপন কোডটি সঠিক বা সক্রিয় নয়" };
  }

  if (coupon.starts_at && now < new Date(coupon.starts_at)) {
    return { valid: false, discountAmount: 0, error_bn: "এই কুপনটির মেয়াদ এখনও শুরু হয়নি" };
  }

  if (coupon.expires_at && now > new Date(coupon.expires_at)) {
    return { valid: false, discountAmount: 0, error_bn: "কুপনটির মেয়াদ শেষ হয়ে গেছে" };
  }

  if (
    coupon.usage_limit !== null &&
    coupon.usage_limit !== undefined &&
    coupon.used_count >= coupon.usage_limit
  ) {
    return { valid: false, discountAmount: 0, error_bn: "কুপনটির ব্যবহারের সীমা শেষ হয়েছে" };
  }

  if (subtotal < coupon.min_order_amount) {
    return {
      valid: false,
      discountAmount: 0,
      error_bn: `এই কুপনটি ব্যবহার করতে ন্যূনতম ${coupon.min_order_amount}৳ অর্ডার প্রয়োজন`,
    };
  }

  let discount = 0;
  if (coupon.discount_type === "PERCENTAGE") {
    discount = Math.round((subtotal * coupon.discount_value) / 100);
    if (
      coupon.max_discount_amount !== null &&
      coupon.max_discount_amount !== undefined
    ) {
      discount = Math.min(discount, coupon.max_discount_amount);
    }
  } else {
    discount = coupon.discount_value;
  }

  discount = Math.max(0, Math.min(discount, subtotal));

  return { valid: true, discountAmount: discount };
}

export function calculateZoneDeliveryCharge(params: {
  zone: DeliveryZone;
  charge: DeliveryCharge;
  subtotalAfterDiscount: number;
  totalWeightGrams: number;
  hasPerishableItems: boolean;
}): {
  allowed: boolean;
  fee: number;
  error_bn?: string;
} {
  const {
    zone,
    charge,
    subtotalAfterDiscount,
    totalWeightGrams,
    hasPerishableItems,
  } = params;

  if (!zone.is_active || !charge.is_active) {
    return {
      allowed: false,
      fee: 0,
      error_bn: "নির্বাচিত ডেলিভারি জোনটি বর্তমানে বন্ধ রয়েছে",
    };
  }

  if (hasPerishableItems && !zone.allow_perishable) {
    return {
      allowed: false,
      fee: 0,
      error_bn:
        "দুঃখিত, এই জোনে শুধুমাত্র শুকনো পিঠা (যেমন নকশি পিঠা) কুরিয়ার করা যায়; পচনশীল ভাপা/দুধ পিঠা বা ক্রিম কেক পাঠানো সম্ভব নয়।",
    };
  }

  if (
    charge.free_delivery_min_order !== null &&
    charge.free_delivery_min_order !== undefined &&
    subtotalAfterDiscount >= charge.free_delivery_min_order
  ) {
    return { allowed: true, fee: 0 };
  }

  const extraKgs = Math.max(0, Math.ceil(totalWeightGrams / 1000) - 1);
  const fee = Math.round(charge.base_charge + extraKgs * charge.extra_per_kg);

  return { allowed: true, fee };
}

export function isProductPerishable(product: Product): boolean {
  if (product.is_customizable_cake) return true;
  if (
    product.tags.includes("সারা দেশে ডেলিভারি") ||
    product.slug.includes("nakshi-pitha") ||
    product.slug.includes("beni-jhuri")
  ) {
    return false;
  }
  return true;
}

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_DELIVERY", "CANCELLED"],
  READY_FOR_DELIVERY: ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return true;
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function validateCakeCustomization(
  product: Product,
  customization?: CakeCustomization
): { valid: boolean; error_bn?: string } {
  if (!product.is_customizable_cake) return { valid: true };
  if (
    product.available_flavors.length > 0 &&
    (!customization?.flavor || !customization.flavor.trim())
  ) {
    return {
      valid: false,
      error_bn: `"${product.name_bn}" এর জন্য একটি ফ্লেভার নির্বাচন করুন`,
    };
  }
  if (
    customization?.message_on_cake &&
    customization.message_on_cake.length > 60
  ) {
    return {
      valid: false,
      error_bn: "কেকের ওপরের বার্তা সর্বোচ্চ ৬০ অক্ষরের হতে পারবে",
    };
  }
  return { valid: true };
}

/** Current status followed by every status it may legally move to. */
export function allowedOrderStatusOptions(from: OrderStatus): OrderStatus[] {
  return [from, ...(VALID_TRANSITIONS[from] ?? [])];
}
