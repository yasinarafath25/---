export type AdminRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "ORDER_MANAGER"
  | "CONTENT_MANAGER";

export type OrderStatus =
  | "NEW"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type PaymentMethod =
  | "CASH_ON_DELIVERY"
  | "BKASH"
  | "NAGAD"
  | "SSLCOMMERZ";

export type DiscountType = "PERCENTAGE" | "FIXED";

export type AvailabilityMode =
  | "YEAR_ROUND"
  | "SEASONAL"
  | "PRE_ORDER_ONLY"
  | "UNAVAILABLE";

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  password_hash?: string; // Used only by local dev store; never serialized to client
  preferred_language: "bn" | "en";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  role: AdminRole;
  is_active: boolean;
  invited_by?: string | null;
  last_login_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  parent_id?: string | null;
  slug: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  banner_url: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  is_featured: boolean;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  slug: string;
  sku: string;
  name_bn: string;
  name_en: string;
  short_description_bn: string;
  description_bn: string;
  description_en: string;
  /** "পিঠার গল্প" — the story behind this pitha, written by the admin. */
  story_bn: string;
  base_price: number;
  discount_price: number | null;
  unit_label: string;
  weight_grams: number | null;
  min_order_qty: number;
  max_order_qty: number;
  prep_time_hours: number;
  advance_notice_hours: number;
  ingredients_bn: string[];
  allergens: string[];
  shelf_life_text: string;
  storage_instructions: string;
  is_customizable_cake: boolean;
  available_flavors: string[];
  tags: string[];
  /** Bengali seasons (SeasonKey) this product belongs to; empty = year-round. */
  seasons: string[];
  /** Occasions (OccasionKey) such as eid, wedding, boishakh. */
  occasions: string[];
  is_featured: boolean;
  is_bestseller: boolean;
  is_active: boolean;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  label_bn: string;
  label_en: string;
  weight_grams: number | null;
  price: number;
  discount_price: number | null;
  stock_override: number | null;
  is_default: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_bn: string;
  alt_en: string;
  is_primary: boolean;
  is_placeholder: boolean;
  sort_order: number;
  created_at: string;
}

export interface Inventory {
  product_id: string;
  stock_qty: number;
  reserved_qty: number;
  low_stock_threshold: number;
  daily_batch_limit: number | null;
  track_inventory: boolean;
  updated_at: string;
}

export interface ProductAvailability {
  product_id: string;
  mode: AvailabilityMode;
  available_from: string | null;
  available_until: string | null;
  preorder_enabled: boolean;
  preorder_release_date: string | null;
  preorder_note_bn: string | null;
  available_days_of_week: number[];
  updated_at: string;
}

export interface SeasonalCollection {
  id: string;
  slug: string;
  title_bn: string;
  title_en: string;
  subtitle_bn: string;
  description_bn: string;
  banner_url: string;
  badge_text: string;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  is_featured_home: boolean;
  sort_order: number;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface CollectionProduct {
  collection_id: string;
  product_id: string;
  sort_order: number;
}

export interface CakeCustomization {
  weight?: string;
  flavor?: string;
  message_on_cake?: string;
  delivery_date?: string;
  instructions?: string;
}

export interface Cart {
  id: string;
  user_id?: string | null;
  session_token?: string | null;
  coupon_code?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  customization: CakeCustomization;
  created_at: string;
  updated_at: string;
}

export interface DeliveryZone {
  id: string;
  name_bn: string;
  name_en: string;
  district: string;
  upazila: string;
  areas: string[];
  estimated_hours: string;
  allow_cod: boolean;
  allow_perishable: boolean;
  available_slots: string[];
  is_active: boolean;
  created_at: string;
}

export interface DeliveryCharge {
  id: string;
  zone_id: string;
  base_charge: number;
  free_delivery_min_order: number | null;
  extra_per_kg: number;
  is_active: boolean;
  updated_at: string;
}

export interface CustomerAddress {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  district: string;
  upazila: string;
  area: string;
  street_address: string;
  zone_id: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  title_bn: string;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
  actor?: string;
}

export interface Order {
  id: string;
  order_number: string;
  idempotency_key: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  district: string;
  upazila: string;
  area: string;
  delivery_address: string;
  delivery_zone_id: string | null;
  delivery_zone_name: string;
  delivery_instructions: string | null;
  delivery_date: string;
  delivery_time_slot: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  subtotal: number;
  discount_amount: number;
  coupon_id: string | null;
  coupon_code_snapshot: string | null;
  delivery_charge: number;
  total_amount: number;
  status_history: OrderStatusEvent[];
  admin_notes: string | null;
  cancelled_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name_bn_snapshot: string;
  product_name_en_snapshot: string;
  variant_label_snapshot: string | null;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
  customization_snapshot: CakeCustomization;
}

export interface Payment {
  id: string;
  order_id: string;
  provider: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: "BDT";
  provider_payment_id: string | null;
  provider_trx_id: string | null;
  verified_at: string | null;
  failure_reason: string | null;
  gateway_summary: Record<string, string | number | boolean | null>;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  order_id: string;
  user_id: string | null;
  reviewer_name: string;
  rating: number;
  comment: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface SiteSettings {
  /** Admin override for the current Bengali season (SeasonKey); null = follow the calendar. */
  season_override?: string | null;
  business_name_bn: string;
  business_name_en: string;
  tagline_bn: string;
  logo_text_bn: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_bn: string;
  business_hours_bn: string;
  facebook_url: string;
  instagram_url: string;
  announcement_bn: string;
  announcement_active: boolean;
  currency: "BDT";
  default_language: "bn" | "en";
  default_prep_hours: number;
  enable_cod: boolean;
  enable_bkash: boolean;
  enable_nagad: boolean;
  enable_sslcommerz: boolean;
  story_headline_bn: string;
  story_excerpt_bn: string;
  seo_default_title: string;
  seo_default_description: string;
}

export interface SiteSettingRow {
  key: string;
  value: unknown;
  updated_by?: string | null;
  updated_at: string;
}

export interface Banner {
  id: string;
  placement: "HERO" | "PROMO" | "GALLERY";
  eyebrow_bn: string;
  title_bn: string;
  subtitle_bn: string;
  cta_label_bn: string;
  cta_href: string;
  secondary_cta_label_bn?: string;
  secondary_cta_href?: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  is_resolved: boolean;
  resolved_by?: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_user_id: string | null;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

/* Composite Enriched Views */
export interface ProductWithDetails extends Product {
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  inventory: Inventory;
  availability: ProductAvailability;
  collection_slugs: string[];
  effective_price: number;
  is_orderable_now: boolean;
  orderability_reason_bn: string | null;
}

export interface DeliveryZoneWithCharge extends DeliveryZone {
  charge: DeliveryCharge;
}

export interface OrderWithDetails extends Order {
  items: OrderItem[];
  payments: Payment[];
}

export interface AdminDashboardMetrics {
  total_orders: number;
  todays_orders: number;
  total_revenue: number;
  pending_orders: number;
  completed_orders: number;
  bestselling_products: Array<{
    product_id: string;
    name_bn: string;
    units_sold: number;
    revenue: number;
  }>;
  recent_orders: OrderWithDetails[];
  low_stock_products: ProductWithDetails[];
}
