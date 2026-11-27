# Technical Requirements Document (TRD)
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Document Version:** 1.0.0  
**Last Updated:** 2026-11-27  
**Target Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase

---

## 1. Technology Stack Overview

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | Next.js (App Router, React 19) | Server Components (RSC), streaming SSR, Server Actions, Route Handlers, Metadata API |
| **Language** | TypeScript (Strict mode) | End-to-end static typing across DB models, Zod schemas, API payloads, and UI props |
| **Styling & Design Tokens** | Tailwind CSS v4 + CSS Custom Properties | Mobile-first styling mapped to culturally Bengali design tokens |
| **UI Primitives** | Radix UI / shadcn/ui patterns + Lucide Icons | Accessible dialogs, sheets, tabs, dropdowns, selects, tables, and alerts |
| **Typography** | `next/font/google` (`Hind_Siliguri`, `Inter`) | Zero-CLS self-hosted Bengali & English font subsets |
| **Database** | Supabase PostgreSQL 15+ | Relational storage across 24 normalized tables with RLS, triggers, and RPC transactions |
| **Authentication** | Supabase Auth (`@supabase/ssr`) + Server Session Guard | Email/Phone + Password authentication, HTTP-only cookie sessions, RBAC verification |
| **Media Storage** | Supabase Storage (`products`, `banners`, `collections`) | Public CDN-backed bucket storage with admin-only write policies |
| **Forms & Validation** | React Hook Form + Zod | Shared client/server schema validation with bilingual error messages |
| **Testing** | Vitest + React Testing Library | Automated unit and integration tests for pricing, stock, coupons, delivery zones, RBAC, and idempotency |

---

## 2. Frontend Architecture Requirements

1. **Server-First Rendering:** Catalog pages (`/`, `/shop`, `/category/[slug]`, `/collections/[slug]`, `/product/[slug]`, `/about`, `/contact`, `/policies/*`) default to async React Server Components so HTML and structured data stream directly without client data waterfalls.
2. **Scoped Client Islands (`"use client"`):** Interactive state is isolated to leaf components:
   - `CartProvider` & slide-out `CartDrawer` (synced with server cart / persistent storage)
   - `ProductPurchasePanel` (variant picker, cake customizer, quantity stepper)
   - `ShopFilters` (URL search-param driven filter controls)
   - `CheckoutForm` (zone cascade selector, coupon applier, idempotency token submission)
   - `AdminDataTables` & `ProductEditorForm`
3. **Next.js Async Request APIs:** All dynamic pages and route handlers strictly `await params`, `await searchParams`, `await cookies()`, and `await headers()`.

---

## 3. Backend & Repository Architecture

To guarantee zero hardcoded UI data, strict server-side business rules, and seamless operation both in cloud Supabase deployments and local zero-credential development environments:

1. **Unified Data Repository (`src/lib/repositories/*`):**
   - **Primary Driver (Supabase PostgreSQL):** Uses `@supabase/ssr` for user-scoped queries (enforcing RLS) and server-only `SUPABASE_SERVICE_ROLE_KEY` exclusively inside verified server transactions (atomic order placement, webhook confirmation, audit logging).
   - **Local Transactional Fallback Driver:** When `NEXT_PUBLIC_SUPABASE_URL` is not yet configured in `.env.local`, the repository automatically persists against a local transactional JSON datastore (`data/local-store.json`) seeded from the exact same relational entities as `supabase/seed.sql`. All CRUD mutations, stock decrements, order creations, reviews, coupons, and admin changes persist across requests on disk—never fake static arrays in components.
2. **API Architecture:**
   - **Server Actions (`src/actions/*`)** handle authenticated user mutations, cart sync, checkout order creation, review submission, and admin CRUD with automatic `revalidatePath`.
   - **REST Route Handlers (`src/app/api/*`)** handle external payment gateway callbacks/IPNs (`/api/payments/bkash/*`, `/api/payments/nagad/*`, `/api/payments/sslcommerz/*`), health checks (`/api/health`), public catalog/coupon validation endpoints, and invoice exports.

---

## 4. Payment Integration Specification

All payment integrations reside in `src/lib/payments/` using adapter interfaces (`PaymentGatewayAdapter`). **Simulated/fake successful online payments are strictly prohibited.**

1. **Cash on Delivery (`COD`):**
   - Creates order with `order_status = 'NEW'` and `payment_status = 'PENDING'`.
   - Configurable maximum COD order threshold and zone eligibility in `site_settings` / `delivery_zones`.
2. **bKash Tokenized Checkout (`BKASH`):**
   - Uses official bKash v1.2.0-beta REST endpoints (`BKASH_BASE_URL`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD`).
   - Flow: Server obtains grant token → calls `/tokenized/checkout/create` with `order_id` & server-calculated BDT total → redirects customer to `bkashURL` → callback hits `/api/payments/bkash/callback` → server calls `/tokenized/checkout/execute` and verifies `transactionStatus === 'Completed'` before marking `payments.status = 'PAID'`.
3. **Nagad Merchant PGW (`NAGAD`):**
   - Uses official Nagad PGW endpoints (`NAGAD_BASE_URL`, `NAGAD_MERCHANT_ID`, `NAGAD_PUBLIC_KEY`, `NAGAD_PRIVATE_KEY`).
   - Flow: RSA PKCS1v15 signature generation → `/check-out/initialize/{merchantId}/{orderId}` → `/check-out/complete/{paymentRefId}` → callback verification via `/verify/payment/{paymentRefId}`.
4. **SSLCommerz (`SSLCOMMERZ`):**
   - Uses official SSLCommerz v4 Session & Validation API (`SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_IS_LIVE`).
   - Flow: POST session init to `/gwprocess/v4/api.php` → redirect to `GatewayPageURL` → IPN (`/api/payments/sslcommerz/ipn`) & success callback verify `val_id` against `/validator/api/validationserverAPI.php` checking currency (`BDT`) and exact amount match before marking `PAID`.
5. **Missing Credential Handling:**
   - Gateway adapters expose `isConfigured(): boolean`. Unconfigured gateways display clear setup instructions in `/admin/settings` and return structured `503 PAYMENT_GATEWAY_NOT_CONFIGURED` responses if invoked—never marking an unpaid transaction as `PAID`.

---

## 5. Security Requirements

1. **Secrets Isolation:** `SUPABASE_SERVICE_ROLE_KEY`, `BKASH_APP_SECRET`, `NAGAD_PRIVATE_KEY`, `SSLCOMMERZ_STORE_PASSWD`, and `AUTH_SESSION_SECRET` are accessed only in `server-only` modules. No secret carries a `NEXT_PUBLIC_` prefix.
2. **Row Level Security (RLS):** Enabled on all 24 tables. Public read access is restricted to active categories, published products, active seasonal collections, active banners, public site settings, and approved reviews. Customers can read/write only their own `profiles`, `customer_addresses`, `carts`, `cart_items`, and read their own `orders`.
3. **Server-Side Admin Authorization:** `/admin` layout, Server Actions, and admin API routes verify user session AND active membership in `admin_users` with granular role permission checks (`SUPER_ADMIN`, `ADMIN`, `ORDER_MANAGER`, `CONTENT_MANAGER`).
4. **Rate Limiting:** Sliding-window rate limiter (`src/lib/security/rate-limit.ts`) protects `/api/auth/*`, `/api/checkout`, `/api/contact`, and coupon validation endpoints against brute-force and enumeration abuse.
5. **Input Sanitization & Validation:** All request bodies, URL query filters, and form inputs pass strict Zod schemas (`src/lib/validations/*`). Bangladesh phone numbers validate against `/^(?:\+?88)?01[3-9]\d{8}$/`.
6. **Payment Data Compliance:** Zero storage of card numbers, CVVs, mobile wallet PINs, or OTPs. Only gateway reference IDs (`trxID`, `val_id`, `payment_ref_id`), status, amount, and masked metadata are stored in `payments`.

---

## 6. Performance, SEO & Responsive Requirements

### Performance
- Image optimization via `next/image` with explicit `sizes`, WebP/AVIF negotiation, priority loading on LCP hero image, and lazy loading below the fold.
- Parallel server data fetching (`Promise.all`) on Homepage, Shop, and Admin Overview to eliminate sequential DB waterfalls.
- Pagination on `/shop` and admin tables (default 12 items storefront, 20 items admin).

### SEO
- Root & per-route `generateMetadata()` providing canonical URLs, Bengali/English titles, descriptions, and Open Graph tags.
- Dynamic `/sitemap.xml` (`src/app/sitemap.ts`) indexing static pages, active categories, seasonal collections, and published products.
- `/robots.txt` (`src/app/robots.ts`) allowing storefront indexing while disallowing `/admin`, `/account`, `/checkout`, and `/api`.
- JSON-LD `Organization`, `Product` (with `offers`, `availability`, `priceCurrency: "BDT"`), and `BreadcrumbList` structured data embedded on product and category pages.

### Responsive Design
- Mobile-first breakpoints: `320px–479px` (compact Android/iPhone SE), `480px–767px` (large phones), `768px–1023px` (tablets), `1024px–1279px` (laptops), `1280px+` (desktop).
- Zero horizontal overflow (`overflow-x-clip`), touch targets minimum `44px` height, accessible mobile `Sheet` drawer navigation, and single-column distraction-free mobile checkout.

---

## 7. Error Handling, Validation & Testing Strategy

- **Structured Error Responses:** Server actions and APIs return `{ success: false, code: string, message: string, fieldErrors?: Record<string, string[]> }` with user-friendly Bengali/English messages.
- **Next.js Error Boundaries:** Custom culturally styled `not-found.tsx` and `error.tsx` boundaries at root and `/admin` segments.
- **Automated Testing:**
  - Unit tests (`tests/business-logic.test.ts`): Server-side price calculation, cake variant pricing, zone delivery fees + free-delivery threshold, coupon rules (expiry, min order, max discount, usage cap), pre-order & seasonal availability validation, atomic stock deduction & rollback on insufficient stock, duplicate idempotency blocking, and RBAC permission matrix.
  - Build & Type Verification: `tsc --noEmit` and `next build` must pass with zero errors prior to release.

---

## 8. Deployment Process

1. Provision Supabase project; execute SQL migrations in `supabase/migrations/` in numeric order; configure Storage buckets (`products`, `banners`, `collections`).
2. Populate environment variables in Vercel / hosting platform matching `.env.example`.
3. Run `npm run seed` (optional initial catalog & delivery zones) and promote owner account in `admin_users` as `SUPER_ADMIN`.
4. Deploy Next.js application (`vercel --prod` or standalone Node container); configure SSLCommerz IPN & bKash/Nagad callback URLs to production HTTPS domain.
