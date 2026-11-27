# Product Requirements Document (PRD)
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Document Version:** 1.0.0  
**Last Updated:** 2026-11-27  
**Business Model:** Direct-to-Customer (D2C) Single-Brand Homemade Food E-commerce  
**Primary Market:** Bangladesh (BDT `৳`, Bengali-first bilingual interface)

---

## 1. Business Overview

**ঘরোয়া পিঠাঘর (Ghoroa Pithaghor)** is a direct-to-customer online platform dedicated to authentic Bangladeshi homemade traditional pitha, artisanal homemade cakes, and seasonal festival food packages. Every item is prepared in a home kitchen by the business owner and household culinary team using traditional Bengali recipes, freshly ground rice flour (*atop chal*), date palm jaggery (*khejur gur*), fresh coconut, pure milk (*kheer*), and quality baking ingredients.

Unlike generic fast-food delivery apps or multi-vendor marketplaces, this platform represents a single trusted family kitchen. It bridges rural Bangladeshi culinary heritage—winter mornings by the clay stove, Nabanna harvest celebrations, Pohela Boishakh hospitality, and Eid family dawat—with a modern, transparent, mobile-first online ordering experience.

### Truthfulness & Brand Integrity Principles
- **No fabricated claims:** Never display invented physical storefronts, fake food-safety certifications, or fabricated ratings/testimonials.
- **Verified reviews only:** Customer reviews appear on the storefront only when submitted by real customers and moderated/verified against real orders.
- **Transparent availability:** Seasonal items, daily batch limits, preparation lead times, minimum order quantities, and pre-order windows are explicitly communicated before checkout.

---

## 2. Business Objectives

1. **Direct Digital Storefront:** Replace fragmented manual social-media inbox ordering with a structured catalog, automated stock/batch tracking, and accurate zone-based delivery pricing.
2. **Cultural & Emotional Resonance:** Present traditional Bangladeshi pitha and homemade cakes in a warm, trustworthy Bengali-first visual experience (`#245C45` Deep Bengali Green, `#B65F3D` Warm Terracotta, `#FFF8ED` Warm Cream, `#D6A64F` Mustard Gold).
3. **Seasonal Agility:** Empower the kitchen team to launch and schedule seasonal collections (Winter Pitha Festival, Nabanna, Pohela Boishakh, Eid-ul-Fitr, Eid-ul-Adha) without code changes.
4. **Made-to-Order Precision:** Capture custom cake specifications (weight, flavor, message on cake, preferred delivery date/slot, custom notes), preparation times, and allergen disclosures accurately.
5. **Operational Control:** Centralize order lifecycle management (`NEW` → `CONFIRMED` → `PREPARING` → `READY_FOR_DELIVERY` → `OUT_FOR_DELIVERY` → `DELIVERED` / `CANCELLED`), invoice printing, coupon promotions, and inventory control in a role-protected Admin Dashboard.

---

## 3. Target Customers & Personas

### Target Market Segments
- Urban and suburban households in Bangladesh craving authentic village-style pitha without the time or equipment to grind rice and steam pitha at home.
- Families hosting Eid gatherings, winter dawats, weddings, *gaye holud*, or Nabanna celebrations seeking curated gift boxes and combo platters.
- Parents and professionals ordering preservative-free, homemade birthday and tea cakes customized for family occasions.
- Corporate or family gift-senders ordering traditional Bengali sweet & pitha gift boxes for relatives.

### Customer Personas

| Persona | Profile | Core Need | Pain Point Solved |
|---|---|---|---|
| **ফারহানা রহমান (Farhana, 34, Dhaka)** | Working mother of two in Dhanmondi | Wants fresh Bhapa Pitha, Patishapta, and homemade vanilla birthday cakes made without commercial preservatives | Knows exact ingredients, allergens, preparation time, and delivery slot before paying |
| **তানভীর আহমেদ (Tanvir, 28, Uttara)** | Young professional ordering winter & Eid gift boxes for parents and in-laws | Curated *Winter Special Box* and *Eid Gift Box* with clean packaging and scheduled delivery date | Pre-order calendar, custom gift/delivery instructions, bKash/SSLCommerz or COD payment |
| **রাবেয়া বেগম (Rabeya, 52, Chattogram/Suburban)** | Homemaker ordering bulk traditional pitha (Nakshi Pitha, Pakan Pitha, Beni Pitha) for family gatherings | Easy mobile navigation with large Bengali text, clear per-box weights, and phone/WhatsApp support | Readable Hind Siliguri typography, straightforward mobile checkout, transparent delivery zone charges |

---

## 4. Product Taxonomy & Categorization

All categories, subcategories, products, variants, prices, and seasonal schedules are managed dynamically via `/admin`.

1. **Winter Pitha (শীতকালীন পিঠা):** Bhapa Pitha, Chitoi Pitha, Patishapta Pitha, Dudh Chitoi, Puli Pitha, Gokul Pitha, Teler Pitha, Malpua, Pakan Pitha, Nakshi Pitha, and regional winter specialties.
2. **Traditional Pitha (ঐতিহ্যবাহী পিঠা):** Beni Pitha, Jhuri Pitha, Jhuri Pakan, Shondesh-style homemade sweets, traditional rice-based pitha, regional village pitha.
3. **Summer & Year-Round Pitha (সারা বছরের পিঠা):** Shelf-stable crisp pitha (Nakshi, Jhuri, Teler Pitha, Semai/Suji pitha) suitable for year-round preparation.
4. **Eid Special (ঈদ স্পেশাল):** Eid-ul-Fitr & Eid-ul-Adha platters, family gathering trays, special occasion gift boxes, pre-order Eid packages.
5. **Festival Specials (উৎসব স্পেশাল):** Pohela Boishakh, Nabanna Utsab, Winter Pitha Festival, family occasions, wedding & event bulk orders.
6. **Homemade Cakes (ঘরে তৈরি কেক):** Chocolate Cake, Vanilla Cake, Red Velvet Cake, Black Forest Cake, Birthday Cake, Customized Cake, Tea Cake, Cupcakes.
7. **Special Packages (স্পেশাল প্যাকেজ ও গিফট বক্স):** Family Pitha Box, Winter Special Box, Eid Gift Box, Traditional Bengali Pitha Combo, Custom Party Packages.

---

## 5. Core Features & Functional Requirements

### 5.1 Product Discovery & Storefront
- **FR-01:** Dynamic Announcement Bar displaying active seasonal notices, delivery cutoffs, or free-delivery thresholds.
- **FR-02:** Culturally rich Homepage featuring Hero CTA, Featured Categories, Active Seasonal Collections, Bestselling Products, Homemade Kitchen Story, Special Packages, Genuine Value Pillars (*ঘরে তৈরি*, *অর্ডার অনুযায়ী প্রস্তুত*, *ঐতিহ্যবাহী রেসিপি*, *যত্নসহকারে প্যাকেজিং*), Verified Customer Reviews, Authentic Product Gallery, and Newsletter subscription.
- **FR-03:** Full Catalog (`/shop`) supporting multi-criteria filtering (category, seasonal collection, price range, availability/pre-order status), keyword search (Bengali & English), sorting (featured, price low-to-high, price high-to-low, newest), and pagination.
- **FR-04:** Dedicated Category (`/category/[slug]`) and Seasonal Collection (`/collections/[slug]`) landing pages with banners, descriptions, and SEO metadata.

### 5.2 Product Details & Homemade Food Metadata
- **FR-05:** Product Detail Page (`/product/[slug]`) displaying multi-image gallery, Bengali & English names, pricing/discounts, variant selector, stock count, preparation lead time (e.g., 4 hours / 24 hours notice), minimum order quantity (MOQ), weight/piece count, ingredients, allergen badges (milk, gluten, nuts, eggs, sesame), shelf life, storage instructions, and pre-order release dates.
- **FR-06:** **Cake Customization Module:** For customizable cake products, capture weight (`0.5 kg`, `1 kg`, `1.5 kg`, `2 kg` or variant-based), flavor selection, custom message on cake (up to 60 chars), target delivery date, and special decoration/dietary instructions.

### 5.3 Shopping Cart
- **FR-07:** Persistent Cart (`/cart` and slide-out cart drawer) supporting variant-level & cake-customization line items, MOQ enforcement, stock ceiling checks, live subtotal, zone-based delivery charge estimator, server-validated coupon code application, and net payable total.

### 5.4 Checkout, Delivery & Payments
- **FR-08:** Checkout (`/checkout`) capturing recipient name, Bangladesh mobile number (`01[3-9]XXXXXXXX`), District, Upazila, Area, detailed street address, delivery instructions, preferred delivery date (respecting product lead time & pre-order schedule), and preferred delivery time window.
- **FR-09:** Server-side recalculation of item prices, variant adjustments, coupon discounts, and zone-based delivery charges (including free-delivery threshold logic).
- **FR-10:** Idempotency protection preventing duplicate orders from double clicks or network retries.
- **FR-11:** Payment options supporting **Cash on Delivery (COD)**, **bKash**, **Nagad**, and **SSLCommerz** via official gateway APIs. Payment status (`UNPAID`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`) is tracked independently from Order status. Never simulate fake paid statuses when gateway credentials are absent.

### 5.5 Customer Accounts & Order Tracking
- **FR-12:** Customer Registration, Login, Logout, and Password Management.
- **FR-13:** Customer Dashboard (`/account`) with profile editing, saved delivery addresses (`customer_addresses`), full order history, itemized order details with price snapshots, live visual order status tracker, and verified order review submission.
- **FR-14:** Guest/Quick Order Tracking lookup (`/track-order`) using Order Number + Phone Number.

### 5.6 Seasonal Product Management
- **FR-15:** Products support year-round availability, seasonal-only windows (`start_date` to `end_date`), pre-order-only mode with earliest delivery date, daily batch caps, or manual out-of-stock toggles. Unavailable products cannot be purchased.

### 5.7 Admin Dashboard (`/admin`) & Role-Based Access Control
- **FR-16:** Protected by server-side RBAC supporting `SUPER_ADMIN`, `ADMIN`, `ORDER_MANAGER`, and `CONTENT_MANAGER`.
- **FR-17:** KPI Overview (total orders, today's orders, total revenue, pending/completed counts, bestselling products, recent orders, low-stock alerts).
- **FR-18:** Complete CRUD for Products, Variants, Images, Categories, Inventory, and Seasonal Availability.
- **FR-19:** Order Management workflow (`NEW`, `CONFIRMED`, `PREPARING`, `READY_FOR_DELIVERY`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`), payment status inspection, customer details, and printable thermal/A4 Bengali-English Order Invoices (`/admin/orders/[id]/invoice`).
- **FR-20:** Seasonal Campaign builder, Coupon/Promotion manager, Delivery Zone & Charge manager, Customer directory (searchable by phone), Content/Banner CMS, Site Settings manager, Contact message inbox, and immutable Audit Log viewer.

---

## 6. E-Commerce User Journeys

1. **Seasonal Pitha Buyer:** Lands on Homepage → clicks *শীতকালীন পিঠা উৎসব* → filters "Available Today" → opens *ভাপা পিঠা (খেজুর গুড় ও নারিকেল)* → selects "Box of 6 pcs" → adds *পাটিসাপটা পিঠা* → views Cart → selects "Dhaka Metro - Dhanmondi" zone → enters coupon → completes Checkout via COD → views Order Confirmation & Tracking timeline.
2. **Custom Birthday Cake Buyer:** Navigates to `/category/homemade-cakes` → selects *কাস্টমাইজড হোমমেড বার্থডে কেক* → chooses `1 Kg`, `Chocolate Fudge`, writes `"শুভ জন্মদিন আরিয়ান"`, selects delivery date ≥ 24h ahead → adds to cart → logs in / registers → pays via SSLCommerz/bKash (or COD if enabled) → tracks `PREPARING` → `OUT_FOR_DELIVERY`.
3. **Kitchen Admin Operations:** Logs into `/admin` → sees 4 `NEW` orders & low stock alert on *নকশি পিঠা* → opens Order `#GP-20261127-1042` → confirms phone & cake message → updates status to `CONFIRMED` then `PREPARING` → prints kitchen/delivery invoice → marks `DELIVERED`.

---

## 7. Non-Functional Requirements

- **Performance:** Server-rendered storefront pages with LCP < 2.5s on 4G mobile connections; optimized responsive images (`next/image`) and zero-CLS self-hosted Google Fonts (`Hind Siliguri` + `Inter`).
- **Mobile-First Usability:** Touch targets ≥ 44×44px, no horizontal scroll on 320px–430px viewports, sticky mobile cart/navigation ergonomics, readable Bengali line-height (`1.6–1.75`).
- **Security & Privacy:** Row Level Security (RLS) on all 24 PostgreSQL tables, server-only secret keys, Zod validation on every mutation, rate limiting on auth/checkout/contact endpoints, zero storage of raw card/PIN credentials, and audit logging of privileged actions.
- **Accessibility:** WCAG 2.1 AA color contrast ratios across `#245C45`, `#29251F`, and `#FFF8ED`; semantic landmarks, keyboard navigation, and screen-reader labels.
- **SEO:** Dynamic Metadata API, Open Graph tags, `sitemap.xml`, `robots.txt`, JSON-LD `Product` and `BreadcrumbList` schemas.

---

## 8. Future Scalability

- Automated SMS / WhatsApp order status notifications via local Bangladeshi gateways (SSL Wireless / BulkSMSBD / WhatsApp Cloud API).
- Delivery rider dispatch integration (Pathao Courier / Steadfast / RedX APIs for dry year-round pitha nationwide shipping).
- Subscription pitha boxes (weekly winter breakfast pitha box).
- Loyalty points for repeat family customers.

---

## 9. Acceptance Criteria

1. All 11 storefront page groups and `/admin` modules render without runtime, console, or TypeScript errors.
2. Stock decrements atomically upon order placement; out-of-stock or out-of-season items cannot be checked out.
3. Server-side checkout recalculates totals, enforces MOQ and lead-time dates, validates coupons, applies zone delivery fees, and blocks duplicate submissions via idempotency keys.
4. Payment status and order status remain decoupled; unconfigured external payment gateways clearly report configuration requirements instead of faking success.
5. Admin routes enforce role permissions server-side and record audit logs on state-changing operations.
6. Responsive layout passes mobile (360px), tablet (768px), and desktop (1280px+) checks with crisp Bengali typography.
