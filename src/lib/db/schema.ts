/**
 * Ghoroa Pithaghor — PostgreSQL schema (Drizzle ORM).
 *
 * Property names are snake_case and identical to the column names and to the
 * domain types in `src/types/domain.ts`, so rows map 1:1 onto the business
 * logic without translation. Primary keys are text so the seeded, readable ids
 * (e.g. `prod-bhapa-pitha`, `zone-dhaka-central`) stay stable.
 *
 * After editing: `npm run db:generate` → commit the new `drizzle/*.sql`.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const pk = () => text("id").primaryKey().default(sql`gen_random_uuid()::text`);
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();
const updatedAt = () => ts("updated_at").notNull().defaultNow();
const textArray = (name: string) =>
  text(name).array().notNull().default(sql`'{}'::text[]`);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

// ─── Identity & access ──────────────────────────────────────────────────────
export const profiles = pgTable(
  "profiles",
  {
    id: pk(),
    full_name: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    password_hash: text("password_hash"),
    preferred_language: text("preferred_language").notNull().default("bn"),
    is_active: boolean("is_active").notNull().default(true),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [
    uniqueIndex("profiles_email_uq").on(sql`lower(${t.email})`),
    index("profiles_phone_idx").on(t.phone),
  ]
);

export const admin_users = pgTable(
  "admin_users",
  {
    id: pk(),
    user_id: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // SUPER_ADMIN | ADMIN | ORDER_MANAGER | CONTENT_MANAGER
    is_active: boolean("is_active").notNull().default(true),
    invited_by: text("invited_by"),
    last_login_at: ts("last_login_at"),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [uniqueIndex("admin_users_user_uq").on(t.user_id)]
);

// ─── Catalog ────────────────────────────────────────────────────────────────
export const categories = pgTable(
  "categories",
  {
    id: pk(),
    parent_id: text("parent_id"),
    slug: text("slug").notNull(),
    name_bn: text("name_bn").notNull(),
    name_en: text("name_en").notNull(),
    description_bn: text("description_bn").notNull().default(""),
    description_en: text("description_en").notNull().default(""),
    banner_url: text("banner_url").notNull().default(""),
    image_url: text("image_url").notNull().default(""),
    sort_order: integer("sort_order").notNull().default(0),
    is_active: boolean("is_active").notNull().default(true),
    is_featured: boolean("is_featured").notNull().default(false),
    seo_title: text("seo_title"),
    seo_description: text("seo_description"),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [uniqueIndex("categories_slug_uq").on(t.slug)]
);

export const products = pgTable(
  "products",
  {
    id: pk(),
    category_id: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    sku: text("sku").notNull(),
    name_bn: text("name_bn").notNull(),
    name_en: text("name_en").notNull(),
    short_description_bn: text("short_description_bn").notNull().default(""),
    description_bn: text("description_bn").notNull().default(""),
    description_en: text("description_en").notNull().default(""),
    /** The story behind this pitha — written by the admin, shown on the product page. */
    story_bn: text("story_bn").notNull().default(""),
    base_price: doublePrecision("base_price").notNull(),
    discount_price: doublePrecision("discount_price"),
    unit_label: text("unit_label").notNull().default(""),
    weight_grams: integer("weight_grams"),
    min_order_qty: integer("min_order_qty").notNull().default(1),
    max_order_qty: integer("max_order_qty").notNull().default(50),
    prep_time_hours: integer("prep_time_hours").notNull().default(4),
    advance_notice_hours: integer("advance_notice_hours").notNull().default(0),
    ingredients_bn: textArray("ingredients_bn"),
    allergens: textArray("allergens"),
    shelf_life_text: text("shelf_life_text").notNull().default(""),
    storage_instructions: text("storage_instructions").notNull().default(""),
    is_customizable_cake: boolean("is_customizable_cake").notNull().default(false),
    available_flavors: textArray("available_flavors"),
    tags: textArray("tags"),
    seasons: textArray("seasons"),
    occasions: textArray("occasions"),
    is_featured: boolean("is_featured").notNull().default(false),
    is_bestseller: boolean("is_bestseller").notNull().default(false),
    is_active: boolean("is_active").notNull().default(true),
    seo_title: text("seo_title"),
    seo_description: text("seo_description"),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [
    uniqueIndex("products_slug_uq").on(t.slug),
    index("products_category_idx").on(t.category_id),
  ]
);

export const product_variants = pgTable(
  "product_variants",
  {
    id: pk(),
    product_id: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull(),
    label_bn: text("label_bn").notNull(),
    label_en: text("label_en").notNull(),
    weight_grams: integer("weight_grams"),
    price: doublePrecision("price").notNull(),
    discount_price: doublePrecision("discount_price"),
    stock_override: integer("stock_override"),
    is_default: boolean("is_default").notNull().default(false),
    is_active: boolean("is_active").notNull().default(true),
    sort_order: integer("sort_order").notNull().default(0),
    created_at: createdAt(),
  },
  (t) => [index("product_variants_product_idx").on(t.product_id)]
);

export const product_images = pgTable(
  "product_images",
  {
    id: pk(),
    product_id: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt_bn: text("alt_bn").notNull().default(""),
    alt_en: text("alt_en").notNull().default(""),
    is_primary: boolean("is_primary").notNull().default(false),
    is_placeholder: boolean("is_placeholder").notNull().default(false),
    sort_order: integer("sort_order").notNull().default(0),
    created_at: createdAt(),
  },
  (t) => [index("product_images_product_idx").on(t.product_id)]
);

export const inventory = pgTable("inventory", {
  product_id: text("product_id")
    .primaryKey()
    .references(() => products.id, { onDelete: "cascade" }),
  stock_qty: integer("stock_qty").notNull().default(0),
  reserved_qty: integer("reserved_qty").notNull().default(0),
  low_stock_threshold: integer("low_stock_threshold").notNull().default(5),
  daily_batch_limit: integer("daily_batch_limit"),
  track_inventory: boolean("track_inventory").notNull().default(true),
  updated_at: updatedAt(),
});

export const product_availability = pgTable("product_availability", {
  product_id: text("product_id")
    .primaryKey()
    .references(() => products.id, { onDelete: "cascade" }),
  mode: text("mode").notNull().default("YEAR_ROUND"),
  available_from: text("available_from"),
  available_until: text("available_until"),
  preorder_enabled: boolean("preorder_enabled").notNull().default(false),
  preorder_release_date: text("preorder_release_date"),
  preorder_note_bn: text("preorder_note_bn"),
  available_days_of_week: integer("available_days_of_week")
    .array()
    .notNull()
    .default(sql`'{0,1,2,3,4,5,6}'::integer[]`),
  updated_at: updatedAt(),
});

export const seasonal_collections = pgTable(
  "seasonal_collections",
  {
    id: pk(),
    slug: text("slug").notNull(),
    title_bn: text("title_bn").notNull(),
    title_en: text("title_en").notNull(),
    subtitle_bn: text("subtitle_bn").notNull().default(""),
    description_bn: text("description_bn").notNull().default(""),
    banner_url: text("banner_url").notNull().default(""),
    badge_text: text("badge_text").notNull().default(""),
    starts_at: text("starts_at"),
    ends_at: text("ends_at"),
    is_active: boolean("is_active").notNull().default(true),
    is_featured_home: boolean("is_featured_home").notNull().default(false),
    sort_order: integer("sort_order").notNull().default(0),
    seo_title: text("seo_title"),
    seo_description: text("seo_description"),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [uniqueIndex("seasonal_collections_slug_uq").on(t.slug)]
);

export const collection_products = pgTable(
  "collection_products",
  {
    collection_id: text("collection_id")
      .notNull()
      .references(() => seasonal_collections.id, { onDelete: "cascade" }),
    product_id: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sort_order: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.collection_id, t.product_id] })]
);

// ─── Carts (reserved: the storefront cart currently lives in the browser) ───
export const carts = pgTable("carts", {
  id: pk(),
  user_id: text("user_id"),
  session_token: text("session_token"),
  coupon_code: text("coupon_code"),
  created_at: createdAt(),
  updated_at: updatedAt(),
});

export const cart_items = pgTable("cart_items", {
  id: pk(),
  cart_id: text("cart_id")
    .notNull()
    .references(() => carts.id, { onDelete: "cascade" }),
  product_id: text("product_id").notNull(),
  variant_id: text("variant_id"),
  quantity: integer("quantity").notNull().default(1),
  customization: jsonb("customization").notNull().default({}),
  created_at: createdAt(),
  updated_at: updatedAt(),
});

// ─── Delivery ───────────────────────────────────────────────────────────────
export const delivery_zones = pgTable("delivery_zones", {
  id: pk(),
  name_bn: text("name_bn").notNull(),
  name_en: text("name_en").notNull(),
  district: text("district").notNull(),
  upazila: text("upazila").notNull(),
  areas: textArray("areas"),
  estimated_hours: text("estimated_hours").notNull().default(""),
  allow_cod: boolean("allow_cod").notNull().default(true),
  allow_perishable: boolean("allow_perishable").notNull().default(true),
  available_slots: textArray("available_slots"),
  is_active: boolean("is_active").notNull().default(true),
  created_at: createdAt(),
});

export const delivery_charges = pgTable(
  "delivery_charges",
  {
    id: pk(),
    zone_id: text("zone_id")
      .notNull()
      .references(() => delivery_zones.id, { onDelete: "cascade" }),
    base_charge: doublePrecision("base_charge").notNull().default(0),
    free_delivery_min_order: doublePrecision("free_delivery_min_order"),
    extra_per_kg: doublePrecision("extra_per_kg").notNull().default(0),
    is_active: boolean("is_active").notNull().default(true),
    updated_at: updatedAt(),
  },
  (t) => [uniqueIndex("delivery_charges_zone_uq").on(t.zone_id)]
);

export const customer_addresses = pgTable(
  "customer_addresses",
  {
    id: pk(),
    user_id: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    label: text("label").notNull().default(""),
    recipient_name: text("recipient_name").notNull(),
    phone: text("phone").notNull(),
    district: text("district").notNull(),
    upazila: text("upazila").notNull(),
    area: text("area").notNull(),
    street_address: text("street_address").notNull(),
    zone_id: text("zone_id"),
    is_default: boolean("is_default").notNull().default(false),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [index("customer_addresses_user_idx").on(t.user_id)]
);

// ─── Promotions ─────────────────────────────────────────────────────────────
export const coupons = pgTable(
  "coupons",
  {
    id: pk(),
    code: text("code").notNull(),
    title_bn: text("title_bn").notNull(),
    discount_type: text("discount_type").notNull(), // PERCENTAGE | FIXED
    discount_value: doublePrecision("discount_value").notNull(),
    min_order_amount: doublePrecision("min_order_amount").notNull().default(0),
    max_discount_amount: doublePrecision("max_discount_amount"),
    usage_limit: integer("usage_limit"),
    used_count: integer("used_count").notNull().default(0),
    starts_at: text("starts_at"),
    expires_at: text("expires_at"),
    is_active: boolean("is_active").notNull().default(true),
    created_at: createdAt(),
  },
  (t) => [uniqueIndex("coupons_code_uq").on(t.code)]
);

// ─── Orders & payments ──────────────────────────────────────────────────────
export const orders = pgTable(
  "orders",
  {
    id: pk(),
    order_number: text("order_number").notNull(),
    idempotency_key: text("idempotency_key").notNull(),
    user_id: text("user_id").references(() => profiles.id, { onDelete: "set null" }),
    customer_name: text("customer_name").notNull(),
    customer_phone: text("customer_phone").notNull(),
    customer_email: text("customer_email"),
    district: text("district").notNull(),
    upazila: text("upazila").notNull(),
    area: text("area").notNull(),
    delivery_address: text("delivery_address").notNull(),
    delivery_zone_id: text("delivery_zone_id"),
    delivery_zone_name: text("delivery_zone_name").notNull(),
    delivery_instructions: text("delivery_instructions"),
    delivery_date: date("delivery_date", { mode: "string" }).notNull(),
    delivery_time_slot: text("delivery_time_slot").notNull(),
    order_status: text("order_status").notNull().default("NEW"),
    payment_status: text("payment_status").notNull().default("UNPAID"),
    payment_method: text("payment_method").notNull(),
    subtotal: doublePrecision("subtotal").notNull(),
    discount_amount: doublePrecision("discount_amount").notNull().default(0),
    coupon_id: text("coupon_id"),
    coupon_code_snapshot: text("coupon_code_snapshot"),
    delivery_charge: doublePrecision("delivery_charge").notNull().default(0),
    total_amount: doublePrecision("total_amount").notNull(),
    status_history: jsonb("status_history").notNull().default([]),
    admin_notes: text("admin_notes"),
    cancelled_reason: text("cancelled_reason"),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [
    uniqueIndex("orders_number_uq").on(t.order_number),
    uniqueIndex("orders_idempotency_uq").on(t.idempotency_key),
    index("orders_user_idx").on(t.user_id),
    index("orders_status_idx").on(t.order_status),
    index("orders_created_idx").on(t.created_at),
  ]
);

export const order_items = pgTable(
  "order_items",
  {
    id: pk(),
    order_id: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    product_id: text("product_id"),
    variant_id: text("variant_id"),
    product_name_bn_snapshot: text("product_name_bn_snapshot").notNull(),
    product_name_en_snapshot: text("product_name_en_snapshot").notNull(),
    variant_label_snapshot: text("variant_label_snapshot"),
    unit_price_snapshot: doublePrecision("unit_price_snapshot").notNull(),
    quantity: integer("quantity").notNull(),
    line_total: doublePrecision("line_total").notNull(),
    customization_snapshot: jsonb("customization_snapshot").notNull().default({}),
  },
  (t) => [index("order_items_order_idx").on(t.order_id)]
);

export const payments = pgTable(
  "payments",
  {
    id: pk(),
    order_id: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    status: text("status").notNull(),
    amount: doublePrecision("amount").notNull(),
    currency: text("currency").notNull().default("BDT"),
    provider_payment_id: text("provider_payment_id"),
    provider_trx_id: text("provider_trx_id"),
    verified_at: ts("verified_at"),
    failure_reason: text("failure_reason"),
    gateway_summary: jsonb("gateway_summary").notNull().default({}),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [index("payments_order_idx").on(t.order_id)]
);

// ─── Content & engagement ───────────────────────────────────────────────────
export const reviews = pgTable(
  "reviews",
  {
    id: pk(),
    product_id: text("product_id").notNull(),
    order_id: text("order_id").notNull(),
    user_id: text("user_id"),
    reviewer_name: text("reviewer_name").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    is_verified_purchase: boolean("is_verified_purchase").notNull().default(true),
    is_approved: boolean("is_approved").notNull().default(false),
    created_at: createdAt(),
  },
  (t) => [index("reviews_product_idx").on(t.product_id)]
);

export const banners = pgTable("banners", {
  id: pk(),
  placement: text("placement").notNull(), // HERO | PROMO | GALLERY
  eyebrow_bn: text("eyebrow_bn").notNull().default(""),
  title_bn: text("title_bn").notNull(),
  subtitle_bn: text("subtitle_bn").notNull().default(""),
  cta_label_bn: text("cta_label_bn").notNull().default(""),
  cta_href: text("cta_href").notNull().default("/shop"),
  secondary_cta_label_bn: text("secondary_cta_label_bn"),
  secondary_cta_href: text("secondary_cta_href"),
  image_url: text("image_url").notNull(),
  is_active: boolean("is_active").notNull().default(true),
  sort_order: integer("sort_order").notNull().default(0),
  created_at: createdAt(),
});

export const contact_messages = pgTable("contact_messages", {
  id: pk(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  is_resolved: boolean("is_resolved").notNull().default(false),
  resolved_by: text("resolved_by"),
  created_at: createdAt(),
});

export const newsletter_subscribers = pgTable("newsletter_subscribers", {
  email: text("email").primaryKey(),
  created_at: createdAt(),
});

/** Single row (`id = 'general'`) holding the SiteSettings object. */
export const site_settings = pgTable("site_settings", {
  id: text("id").primaryKey().default("general"),
  data: jsonb("data").notNull(),
  updated_at: updatedAt(),
});

export const audit_logs = pgTable(
  "audit_logs",
  {
    id: pk(),
    actor_user_id: text("actor_user_id"),
    actor_role: text("actor_role").notNull(),
    action: text("action").notNull(),
    entity_type: text("entity_type").notNull(),
    entity_id: text("entity_id").notNull(),
    metadata: jsonb("metadata").notNull().default({}),
    ip_address: text("ip_address"),
    created_at: createdAt(),
  },
  (t) => [index("audit_logs_created_idx").on(t.created_at)]
);

// ─── Infrastructure (same as FreshMart / Bangal Footwear) ───────────────────
/** Fixed-window rate limiter shared by every server instance. */
export const rate_limits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  reset_at: ts("reset_at").notNull(),
});

/** Admin-uploaded images, stored in the database so they survive redeploys on Render. */
export const media = pgTable("media", {
  id: pk(),
  content_type: text("content_type").notNull(),
  bytes: bytea("bytes").notNull(),
  size: integer("size").notNull(),
  uploaded_by: text("uploaded_by"),
  created_at: createdAt(),
});
