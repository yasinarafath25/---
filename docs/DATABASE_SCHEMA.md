# Relational Database Schema Specification
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Database Engine:** PostgreSQL 15+ (Supabase)  
**Total Core Tables:** 24  
**Security Compliance:** Row Level Security (RLS) enabled on all tables; zero storage of raw card/PIN payment credentials.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    profiles ||--o| admin_users : "may hold role"
    profiles ||--o{ customer_addresses : "saves"
    profiles ||--o{ carts : "owns"
    profiles ||--o{ orders : "places"
    profiles ||--o{ reviews : "writes"

    categories ||--o{ products : "classifies"
    products ||--o{ product_variants : "has variants"
    products ||--o{ product_images : "displays"
    products ||--|| inventory : "tracks stock"
    products ||--|| product_availability : "schedules"
    products ||--o{ reviews : "receives"

    seasonal_collections ||--o{ collection_products : "contains"
    products ||--o{ collection_products : "featured in"

    carts ||--o{ cart_items : "holds"
    products ||--o{ cart_items : "referenced by"
    product_variants ||--o{ cart_items : "selected in"

    delivery_zones ||--o{ delivery_charges : "defines rates"
    delivery_zones ||--o{ orders : "delivers to"
    coupons ||--o{ orders : "discounts"

    orders ||--o{ order_items : "snapshots"
    orders ||--o{ payments : "settled via"
    admin_users ||--o{ audit_logs : "records"
```

---

## 2. Custom Enumerations

- `admin_role`: `'SUPER_ADMIN' | 'ADMIN' | 'ORDER_MANAGER' | 'CONTENT_MANAGER'`
- `order_status`: `'NEW' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_DELIVERY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'`
- `payment_status`: `'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'`
- `payment_method`: `'CASH_ON_DELIVERY' | 'BKASH' | 'NAGAD' | 'SSLCOMMERZ'`
- `discount_type`: `'PERCENTAGE' | 'FIXED'`
- `availability_mode`: `'YEAR_ROUND' | 'SEASONAL' | 'PRE_ORDER_ONLY' | 'UNAVAILABLE'`

---

## 3. Complete Table Definitions (24 Tables)

### 3.1 `profiles`
Stores customer account metadata linked 1:1 with `auth.users`.
- `id` `UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `full_name` `TEXT NOT NULL`
- `phone` `TEXT UNIQUE` (Bangladesh format `01XXXXXXXXX`)
- `email` `TEXT UNIQUE`
- `preferred_language` `TEXT NOT NULL DEFAULT 'bn'` (`'bn' | 'en'`)
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.2 `admin_users`
Authorizes staff accounts and assigns RBAC roles.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE`
- `role` `admin_role NOT NULL`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `invited_by` `UUID REFERENCES profiles(id)`
- `last_login_at` `TIMESTAMPTZ`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.3 `categories`
Hierarchical or flat product categorization (Winter Pitha, Traditional Pitha, Homemade Cakes, Special Packages, etc.).
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `parent_id` `UUID REFERENCES categories(id) ON DELETE SET NULL`
- `slug` `TEXT NOT NULL UNIQUE`
- `name_bn` `TEXT NOT NULL`
- `name_en` `TEXT NOT NULL`
- `description_bn` `TEXT`
- `description_en` `TEXT`
- `banner_url` `TEXT`
- `image_url` `TEXT`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `is_featured` `BOOLEAN NOT NULL DEFAULT FALSE`
- `seo_title` `TEXT`
- `seo_description` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.4 `products`
Canonical homemade food & cake catalog items.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `category_id` `UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT`
- `slug` `TEXT NOT NULL UNIQUE`
- `sku` `TEXT UNIQUE`
- `name_bn` `TEXT NOT NULL`
- `name_en` `TEXT NOT NULL`
- `short_description_bn` `TEXT`
- `description_bn` `TEXT NOT NULL`
- `description_en` `TEXT`
- `base_price` `NUMERIC(10,2) NOT NULL CHECK (base_price >= 0)`
- `discount_price` `NUMERIC(10,2) CHECK (discount_price IS NULL OR (discount_price >= 0 AND discount_price <= base_price))`
- `unit_label` `TEXT NOT NULL DEFAULT '৫০০ গ্রাম'` (e.g., `৬ পিস বক্স`, `১ কেজি`)
- `weight_grams` `INTEGER CHECK (weight_grams IS NULL OR weight_grams > 0)`
- `min_order_qty` `INTEGER NOT NULL DEFAULT 1 CHECK (min_order_qty >= 1)`
- `max_order_qty` `INTEGER NOT NULL DEFAULT 20 CHECK (max_order_qty >= min_order_qty)`
- `prep_time_hours` `INTEGER NOT NULL DEFAULT 4 CHECK (prep_time_hours >= 0)`
- `advance_notice_hours` `INTEGER NOT NULL DEFAULT 0 CHECK (advance_notice_hours >= 0)`
- `ingredients_bn` `TEXT[] NOT NULL DEFAULT '{}'`
- `allergens` `TEXT[] NOT NULL DEFAULT '{}'`
- `shelf_life_text` `TEXT`
- `storage_instructions` `TEXT`
- `is_customizable_cake` `BOOLEAN NOT NULL DEFAULT FALSE`
- `available_flavors` `TEXT[] NOT NULL DEFAULT '{}'`
- `tags` `TEXT[] NOT NULL DEFAULT '{}'`
- `is_featured` `BOOLEAN NOT NULL DEFAULT FALSE`
- `is_bestseller` `BOOLEAN NOT NULL DEFAULT FALSE`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `seo_title` `TEXT`
- `seo_description` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.5 `product_variants`
Weight, box-size, or flavor variations for a product (e.g., `6 Pcs Box`, `12 Pcs Family Box`, `1 Kg Chocolate`).
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `product_id` `UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `sku` `TEXT UNIQUE`
- `label_bn` `TEXT NOT NULL`
- `label_en` `TEXT NOT NULL`
- `weight_grams` `INTEGER`
- `price` `NUMERIC(10,2) NOT NULL CHECK (price >= 0)`
- `discount_price` `NUMERIC(10,2) CHECK (discount_price IS NULL OR discount_price <= price)`
- `stock_override` `INTEGER CHECK (stock_override IS NULL OR stock_override >= 0)`
- `is_default` `BOOLEAN NOT NULL DEFAULT FALSE`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.6 `product_images`
Ordered media gallery per product, marking whether an image is a temporary placeholder awaiting kitchen upload.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `product_id` `UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `url` `TEXT NOT NULL`
- `alt_bn` `TEXT NOT NULL`
- `alt_en` `TEXT`
- `is_primary` `BOOLEAN NOT NULL DEFAULT FALSE`
- `is_placeholder` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.7 `seasonal_collections`
Campaigns such as Winter Pitha Festival, Eid-ul-Fitr, Nabanna Utsab, and Pohela Boishakh.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `slug` `TEXT NOT NULL UNIQUE`
- `title_bn` `TEXT NOT NULL`
- `title_en` `TEXT NOT NULL`
- `subtitle_bn` `TEXT`
- `description_bn` `TEXT`
- `banner_url` `TEXT`
- `badge_text` `TEXT`
- `starts_at` `TIMESTAMPTZ`
- `ends_at` `TIMESTAMPTZ`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `is_featured_home` `BOOLEAN NOT NULL DEFAULT FALSE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `seo_title` `TEXT`
- `seo_description` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.8 `collection_products`
Many-to-many join linking seasonal collections to products with explicit ordering.
- `collection_id` `UUID NOT NULL REFERENCES seasonal_collections(id) ON DELETE CASCADE`
- `product_id` `UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `PRIMARY KEY (collection_id, product_id)`

### 3.9 `carts`
Server-persisted shopping carts for authenticated users or anonymous session tokens.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `UUID REFERENCES profiles(id) ON DELETE CASCADE`
- `session_token` `TEXT UNIQUE`
- `coupon_code` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.10 `cart_items`
Individual line items inside a cart, including custom cake metadata (`JSONB`).
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `cart_id` `UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE`
- `product_id` `UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `variant_id` `UUID REFERENCES product_variants(id) ON DELETE SET NULL`
- `quantity` `INTEGER NOT NULL CHECK (quantity >= 1)`
- `customization` `JSONB NOT NULL DEFAULT '{}'::jsonb` (`weight`, `flavor`, `message_on_cake`, `delivery_date`, `instructions`)
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.11 `delivery_zones`
Geographic service areas across Bangladesh (District → Upazila → Area coverage).
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `name_bn` `TEXT NOT NULL`
- `name_en` `TEXT NOT NULL`
- `district` `TEXT NOT NULL`
- `upazila` `TEXT NOT NULL`
- `areas` `TEXT[] NOT NULL DEFAULT '{}'`
- `estimated_hours` `TEXT NOT NULL DEFAULT '৪–৮ ঘণ্টা'`
- `allow_cod` `BOOLEAN NOT NULL DEFAULT TRUE`
- `allow_perishable` `BOOLEAN NOT NULL DEFAULT TRUE`
- `available_slots` `TEXT[] NOT NULL DEFAULT ARRAY['সকাল ৯টা – দুপুর ১টা', 'দুপুর ২টা – সন্ধ্যা ৬টা', 'সন্ধ্যা ৬টা – রাত ৯টা']`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.12 `delivery_charges`
Configurable fee rules and free-delivery thresholds per `delivery_zones`.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `zone_id` `UUID NOT NULL REFERENCES delivery_zones(id) ON DELETE CASCADE`
- `base_charge` `NUMERIC(10,2) NOT NULL CHECK (base_charge >= 0)`
- `free_delivery_min_order` `NUMERIC(10,2) CHECK (free_delivery_min_order IS NULL OR free_delivery_min_order >= 0)`
- `extra_per_kg` `NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (extra_per_kg >= 0)`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.13 `customer_addresses`
Saved delivery addresses for registered customers.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `label` `TEXT NOT NULL DEFAULT 'বাসা'`
- `recipient_name` `TEXT NOT NULL`
- `phone` `TEXT NOT NULL`
- `district` `TEXT NOT NULL`
- `upazila` `TEXT NOT NULL`
- `area` `TEXT NOT NULL`
- `street_address` `TEXT NOT NULL`
- `zone_id` `UUID REFERENCES delivery_zones(id) ON DELETE SET NULL`
- `is_default` `BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.14 `coupons`
Promotional discount codes validated strictly server-side.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `code` `TEXT NOT NULL UNIQUE` (stored uppercase)
- `title_bn` `TEXT NOT NULL`
- `discount_type` `discount_type NOT NULL`
- `discount_value` `NUMERIC(10,2) NOT NULL CHECK (discount_value > 0)`
- `min_order_amount` `NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0)`
- `max_discount_amount` `NUMERIC(10,2) CHECK (max_discount_amount IS NULL OR max_discount_amount > 0)`
- `usage_limit` `INTEGER CHECK (usage_limit IS NULL OR usage_limit >= 1)`
- `used_count` `INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0)`
- `starts_at` `TIMESTAMPTZ`
- `expires_at` `TIMESTAMPTZ`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.15 `orders`
Master customer orders with decoupled `order_status` and `payment_status`, plus `idempotency_key`.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `order_number` `TEXT NOT NULL UNIQUE` (e.g., `GP-20261127-4821`)
- `idempotency_key` `TEXT NOT NULL UNIQUE`
- `user_id` `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `customer_name` `TEXT NOT NULL`
- `customer_phone` `TEXT NOT NULL`
- `customer_email` `TEXT`
- `district` `TEXT NOT NULL`
- `upazila` `TEXT NOT NULL`
- `area` `TEXT NOT NULL`
- `delivery_address` `TEXT NOT NULL`
- `delivery_zone_id` `UUID REFERENCES delivery_zones(id) ON DELETE SET NULL`
- `delivery_zone_name` `TEXT NOT NULL`
- `delivery_instructions` `TEXT`
- `delivery_date` `DATE NOT NULL`
- `delivery_time_slot` `TEXT NOT NULL`
- `order_status` `order_status NOT NULL DEFAULT 'NEW'`
- `payment_status` `payment_status NOT NULL DEFAULT 'UNPAID'`
- `payment_method` `payment_method NOT NULL`
- `subtotal` `NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0)`
- `discount_amount` `NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0)`
- `coupon_id` `UUID REFERENCES coupons(id) ON DELETE SET NULL`
- `coupon_code_snapshot` `TEXT`
- `delivery_charge` `NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (delivery_charge >= 0)`
- `total_amount` `NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0)`
- `status_history` `JSONB NOT NULL DEFAULT '[]'::jsonb`
- `admin_notes` `TEXT`
- `cancelled_reason` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.16 `order_items`
Immutable historical snapshot of purchased products, variants, prices, and cake customizations.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `order_id` `UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE`
- `product_id` `UUID REFERENCES products(id) ON DELETE SET NULL`
- `variant_id` `UUID REFERENCES product_variants(id) ON DELETE SET NULL`
- `product_name_bn_snapshot` `TEXT NOT NULL`
- `product_name_en_snapshot` `TEXT NOT NULL`
- `variant_label_snapshot` `TEXT`
- `unit_price_snapshot` `NUMERIC(10,2) NOT NULL CHECK (unit_price_snapshot >= 0)`
- `quantity` `INTEGER NOT NULL CHECK (quantity >= 1)`
- `line_total` `NUMERIC(10,2) NOT NULL CHECK (line_total >= 0)`
- `customization_snapshot` `JSONB NOT NULL DEFAULT '{}'::jsonb`

### 3.17 `payments`
Gateway transaction ledger. Stores **only** gateway reference IDs and verification status—never raw card numbers, PINs, or secrets.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `order_id` `UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE`
- `provider` `payment_method NOT NULL`
- `status` `payment_status NOT NULL DEFAULT 'PENDING'`
- `amount` `NUMERIC(10,2) NOT NULL CHECK (amount >= 0)`
- `currency` `TEXT NOT NULL DEFAULT 'BDT'`
- `provider_payment_id` `TEXT` (e.g., bKash `paymentID`, SSL `sessionkey`, Nagad `payment_ref_id`)
- `provider_trx_id` `TEXT` (e.g., bKash `trxID`, SSL `bank_tran_id`)
- `verified_at` `TIMESTAMPTZ`
- `failure_reason` `TEXT`
- `gateway_summary` `JSONB NOT NULL DEFAULT '{}'::jsonb` (non-sensitive status metadata only)
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.18 `reviews`
Real customer reviews tied to verified orders/customers; never pre-populated with fake testimonials.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `product_id` `UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`
- `order_id` `UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE`
- `user_id` `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `reviewer_name` `TEXT NOT NULL`
- `rating` `SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5)`
- `comment` `TEXT NOT NULL`
- `is_verified_purchase` `BOOLEAN NOT NULL DEFAULT TRUE`
- `is_approved` `BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `UNIQUE (product_id, order_id)`

### 3.19 `inventory`
Stock & daily kitchen capacity tracking per product.
- `product_id` `UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE`
- `stock_qty` `INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0)`
- `reserved_qty` `INTEGER NOT NULL DEFAULT 0 CHECK (reserved_qty >= 0)`
- `low_stock_threshold` `INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0)`
- `daily_batch_limit` `INTEGER CHECK (daily_batch_limit IS NULL OR daily_batch_limit >= 1)`
- `track_inventory` `BOOLEAN NOT NULL DEFAULT TRUE`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.20 `product_availability`
Controls seasonal windows, pre-order dates, and weekday kitchen schedules.
- `product_id` `UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE`
- `mode` `availability_mode NOT NULL DEFAULT 'YEAR_ROUND'`
- `available_from` `DATE`
- `available_until` `DATE`
- `preorder_enabled` `BOOLEAN NOT NULL DEFAULT FALSE`
- `preorder_release_date` `DATE`
- `preorder_note_bn` `TEXT`
- `available_days_of_week` `SMALLINT[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6]`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.21 `site_settings`
Singleton/keyed store for configurable brand name, contact channels, announcements, currency, payment toggles, and SEO defaults.
- `key` `TEXT PRIMARY KEY`
- `value` `JSONB NOT NULL`
- `updated_by` `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `updated_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.22 `banners`
Homepage hero slides, announcement strips, and promotional banners.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `placement` `TEXT NOT NULL` (`'HERO' | 'PROMO' | 'GALLERY'`)
- `eyebrow_bn` `TEXT`
- `title_bn` `TEXT NOT NULL`
- `subtitle_bn` `TEXT`
- `cta_label_bn` `TEXT`
- `cta_href` `TEXT`
- `secondary_cta_label_bn` `TEXT`
- `secondary_cta_href` `TEXT`
- `image_url` `TEXT NOT NULL`
- `is_active` `BOOLEAN NOT NULL DEFAULT TRUE`
- `sort_order` `INTEGER NOT NULL DEFAULT 0`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.23 `contact_messages`
Customer inquiries and custom event/wedding bulk order requests submitted via `/contact`.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `name` `TEXT NOT NULL`
- `phone` `TEXT NOT NULL`
- `email` `TEXT`
- `subject` `TEXT NOT NULL`
- `message` `TEXT NOT NULL`
- `is_resolved` `BOOLEAN NOT NULL DEFAULT FALSE`
- `resolved_by` `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### 3.24 `audit_logs`
Immutable trail of privileged admin mutations.
- `id` `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `actor_user_id` `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `actor_role` `TEXT NOT NULL`
- `action` `TEXT NOT NULL` (e.g., `'ORDER_STATUS_UPDATED'`, `'PRODUCT_CREATED'`, `'COUPON_UPDATED'`)
- `entity_type` `TEXT NOT NULL`
- `entity_id` `TEXT NOT NULL`
- `metadata` `JSONB NOT NULL DEFAULT '{}'::jsonb`
- `ip_address` `TEXT`
- `created_at` `TIMESTAMPTZ NOT NULL DEFAULT NOW()`

---

## 4. Indexes, Triggers & Row Level Security

### Key Indexes
- `idx_products_category_active` ON `products(category_id, is_active)`
- `idx_products_slug` ON `products(slug)`
- `idx_orders_user_created` ON `orders(user_id, created_at DESC)`
- `idx_orders_status_date` ON `orders(order_status, delivery_date)`
- `idx_orders_phone` ON `orders(customer_phone)`
- `idx_payments_order` ON `payments(order_id)`
- `idx_reviews_product_approved` ON `reviews(product_id, is_approved)`
- `idx_audit_logs_created` ON `audit_logs(created_at DESC)`

### Database Functions & Triggers
1. `set_updated_at()`: `BEFORE UPDATE` trigger maintaining `updated_at = NOW()`.
2. `has_admin_role(allowed_roles admin_role[])`: `SECURITY DEFINER` SQL helper used inside RLS policies to check `admin_users`.
3. `place_order_atomic(...)`: Transactional PL/pgSQL function locking `inventory` rows (`FOR UPDATE`), verifying stock, deducting `stock_qty`, incrementing `coupons.used_count`, and inserting `orders`, `order_items`, and `payments` atomically.
4. `restore_stock_on_cancel()`: Restores `inventory.stock_qty` when an order transitions to `'CANCELLED'` from a non-cancelled state.

### Row Level Security Summary
- **Public (`anon`, `authenticated`) SELECT:** Allowed on active `categories`, `products`, `product_variants`, `product_images`, `inventory`, `product_availability`, `seasonal_collections`, `collection_products`, `delivery_zones`, `delivery_charges`, `banners`, approved `reviews`, and public keys of `site_settings`.
- **Customer Self-Access:** `auth.uid() = user_id` (or `id`) on `profiles`, `customer_addresses`, `carts`, `cart_items`, own `orders` & `order_items`, and inserting own `reviews` / `contact_messages`.
- **Admin Role Access:** Granular write policies gated by `has_admin_role(...)` matching the RBAC matrix in `ARCHITECTURE.md`. `audit_logs` permits `INSERT` and `SELECT` for admins—never `UPDATE` or `DELETE`.
