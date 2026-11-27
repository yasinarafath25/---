import type {
  AdminRole,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/domain";

export const ORDER_STATUS_BN: Record<OrderStatus, string> = {
  NEW: "নতুন অর্ডার",
  CONFIRMED: "নিশ্চিত",
  PREPARING: "প্রস্তুত হচ্ছে",
  READY_FOR_DELIVERY: "ডেলিভারির জন্য প্রস্তুত",
  OUT_FOR_DELIVERY: "ডেলিভারিতে আছে",
  DELIVERED: "ডেলিভারি সম্পন্ন",
  CANCELLED: "বাতিল",
};

export const ORDER_STATUS_ORDER: OrderStatus[] = [
  "NEW",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export const PAYMENT_STATUS_BN: Record<PaymentStatus, string> = {
  UNPAID: "অপরিশোধিত",
  PENDING: "অপেক্ষমাণ",
  PAID: "পরিশোধিত",
  FAILED: "ব্যর্থ",
  REFUNDED: "ফেরতকৃত",
};

export const PAYMENT_METHOD_BN: Record<PaymentMethod, string> = {
  CASH_ON_DELIVERY: "ক্যাশ অন ডেলিভারি",
  BKASH: "বিকাশ",
  NAGAD: "নগদ",
  SSLCOMMERZ: "কার্ড / SSLCommerz",
};

export const ADMIN_ROLE_BN: Record<AdminRole, string> = {
  SUPER_ADMIN: "সুপার অ্যাডমিন",
  ADMIN: "অ্যাডমিন",
  ORDER_MANAGER: "অর্ডার ম্যানেজার",
  CONTENT_MANAGER: "কন্টেন্ট ম্যানেজার",
};

export const ADMIN_ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "ORDER_MANAGER",
  "CONTENT_MANAGER",
];

const AUDIT_ACTION_BN: Record<string, string> = {
  SITE_SETTINGS_UPDATED: "সাইট সেটিংস পরিবর্তন",
  BANNER_UPSERTED: "ব্যানার সংরক্ষণ",
  BANNER_DELETED: "ব্যানার মুছে ফেলা",
  CATEGORY_CREATED: "নতুন ক্যাটাগরি",
  CATEGORY_UPDATED: "ক্যাটাগরি সম্পাদনা",
  CATEGORY_DELETED: "ক্যাটাগরি মুছে ফেলা",
  SEASONAL_COLLECTION_UPSERTED: "মৌসুমী কালেকশন সংরক্ষণ",
  COLLECTION_DELETED: "কালেকশন মুছে ফেলা",
  PRODUCT_CREATED: "নতুন পণ্য",
  PRODUCT_UPDATED: "পণ্য সম্পাদনা",
  PRODUCT_DELETED: "পণ্য মুছে ফেলা",
  DELIVERY_ZONE_UPSERTED: "ডেলিভারি জোন সংরক্ষণ",
  DELIVERY_ZONE_DELETED: "ডেলিভারি জোন মুছে ফেলা",
  COUPON_UPSERTED: "কুপন সংরক্ষণ",
  COUPON_DELETED: "কুপন মুছে ফেলা",
  ORDER_STATUS_UPDATED: "অর্ডার স্ট্যাটাস পরিবর্তন",
  ORDER_NOTE_UPDATED: "অর্ডার নোট পরিবর্তন",
  REVIEW_APPROVED: "রিভিউ প্রকাশ",
  REVIEW_HIDDEN: "রিভিউ লুকানো",
  REVIEW_DELETED: "রিভিউ মুছে ফেলা",
  CONTACT_MESSAGE_DELETED: "বার্তা মুছে ফেলা",
  STAFF_CREATED: "নতুন স্টাফ যোগ",
  STAFF_UPDATED: "স্টাফ ভূমিকা পরিবর্তন",
  CUSTOMER_STATUS_UPDATED: "গ্রাহক অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয়",
};

export function auditActionBn(action: string): string {
  return AUDIT_ACTION_BN[action] ?? action;
}

export function orderStatusBadgeVariant(
  status: OrderStatus
): "default" | "success" | "warning" | "danger" | "outline" | "muted" {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "CANCELLED":
      return "danger";
    case "NEW":
      return "warning";
    default:
      return "default";
  }
}
