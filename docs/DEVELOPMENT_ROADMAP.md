# Development Roadmap
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Current Status:** Phases 1–10 + Final Quality Audit Complete (Staging/Local Verified — Pending External Cloud Credentials for Live Launch)  
**Last Updated:** 2026-11-27

---

## Phase 1: Project Setup and Documentation `[COMPLETED]`
- [x] Inspected workspace and verified Node.js / TypeScript toolchain
- [x] Authored `docs/PRD.md`, `docs/TRD.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/UI_UX_GUIDELINES.md`, and `docs/DEVELOPMENT_ROADMAP.md`
- [x] Verified cross-document consistency across all 24 database tables, RBAC roles, payment methods, and brand tokens

## Phase 2: Design System and Frontend Foundation `[COMPLETED]`
- [x] Initialized Next.js 15 App Router + TypeScript + Tailwind CSS v4 + shadcn/ui component primitives
- [x] Configured `Hind Siliguri` (Bengali) and `Inter` (English) via `next/font/google`
- [x] Configured brand design tokens (`#245C45`, `#B65F3D`, `#FFF8ED`, `#FFFFFF`, `#D6A64F`, `#29251F`, `#777064`, `#E9DFD0`)
- [x] Added Bengali `পি` brand icon (`src/app/icon.svg`) and replaced initial SVG vectors with 12 natural-light Bangladeshi homemade pitha, cake, gift box, and village clay-stove editorial photographs (transparently badged as replaceable demo imagery)

## Phase 3: Homepage, Brand Pages & Product Catalog `[COMPLETED]`
- [x] Authored Supabase PostgreSQL migrations (`0001_initial_schema.sql` through `0004_storage_and_atomic_rpc.sql`) covering 24 tables, RLS, storage buckets, and atomic PL/pgSQL stock-locking RPC
- [x] Built dynamic Homepage (`/`) with all 13 sections, symmetric 3-card Special Packages, and balanced mobile category layout
- [x] Built `/shop` (multi-filter, search, sort, pagination, collapsible mobile filter shell), `/category/[slug]`, `/collections/[slug]` with dark-scrimmed photographic seasonal banners, `/about`, `/contact`, and all 5 policy/allergen pages

## Phase 4: Product Details and Shopping Cart `[COMPLETED]`
- [x] Built `/product/[slug]` with ingredients, allergens, prep time, MOQ, shelf life, storage instructions, pre-order release dates, verified reviews, related products, and JSON-LD structured data
- [x] Built Cake Customization module (weight variants, flavor, message up to 60 chars, preferred delivery date, special notes)
- [x] Built persistent `CartProvider`, slide-out Cart Drawer, and `/cart` with zone delivery estimator and server-validated coupons

## Phase 5: Authentication and Customer Accounts `[COMPLETED]`
- [x] Implemented Customer Registration, Login, Logout, Profile Edit, Password Change, Address Book, Order History, Order Details (`/account/orders/[id]`), and Verified Purchase Review submission
- [x] Built rate-limited public Order Tracking (`/track-order`) requiring Order Number + Phone Number

## Phase 6: Checkout and Payment Integration `[COMPLETED]`
- [x] Built `/checkout` with BD phone validation, zone-based fee & perishable-item enforcement, delivery schedule slots, and duplicate-safe idempotency keys
- [x] Implemented server-side pricing, coupon validation, atomic stock deduction, and signed `HttpOnly` order receipt cookies (`gp_order_receipt`) protecting `/order-success/[orderNumber]` against PII exposure
- [x] Implemented official COD, bKash Tokenized Checkout, Nagad Merchant PGW, and SSLCommerz v4 adapters + replay-protected callbacks/IPN (never simulating paid status without verified gateway responses)

## Phase 7: Order and Delivery Management `[COMPLETED]`
- [x] Implemented 7-stage order workflow (`NEW` → `CONFIRMED` → `PREPARING` → `READY_FOR_DELIVERY` → `OUT_FOR_DELIVERY` → `DELIVERED` / `CANCELLED` with stock restoration)
- [x] Built print-ready Bengali/English Order Invoice (`/admin/orders/[id]/invoice`)

## Phase 8: Complete Admin Dashboard (`/admin`) `[COMPLETED]`
- [x] Enforced role-based access control (`SUPER_ADMIN`, `ADMIN`, `ORDER_MANAGER`, `CONTENT_MANAGER`) at both page level and Server Action level, with role-filtered navigation and immutable `audit_logs`
- [x] Built all 10 admin modules: Overview KPIs, Orders & Invoices, Products & Stock (with verified raster-only file uploads), Categories, Seasonal Collections (with live active toggle), Customers (phone search), Promotions/Coupons, Delivery Zones, Content/Reviews/Inbox, and Site Settings
- [x] Added collapsible mobile admin navigation for smooth smartphone management

## Phase 9: SEO, Accessibility and Performance `[COMPLETED]`
- [x] Implemented dynamic `generateMetadata`, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD `Product` & `BreadcrumbList`, and HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`)
- [x] Audited WCAG contrast, Bengali `Hind Siliguri` readability, image decoding (`0` broken images), and responsive layout (`0px` horizontal overflow across `390px`, `768px`, and `1440px`)

## Phase 10: Final Quality Audit & Pre-Launch Readiness `[COMPLETED — EXTERNAL CLOUD INTEGRATION PENDING]`
- [x] Passed `9/9` Vitest unit tests (`tests/ecommerce-business-logic.test.ts`), `tsc --noEmit`, and production `npm run build`
- [x] Passed `25/25` real Google Chrome viewport checks (`0` console errors, `0` broken images, `0px` overflow) and all `13` live Chrome user journeys (`scripts/browser-qa.mjs`) + `7/7` HTTP E2E checks (`scripts/verify-e2e.mjs`)
- [x] Published full readiness report in `FINAL_PRODUCTION_AUDIT.md`
- [ ] **Pre-Launch Operator Actions Required:** Wire live Supabase project (migrations `0001`–`0004` + PostgreSQL repository adapter switch for multi-instance serverless), configure production `AUTH_SESSION_SECRET`, supply real bKash/Nagad/SSLCommerz sandbox & live keys, replace demo sample imagery with real kitchen photographs, and upgrade flagged npm dependencies (`next`/`postcss`, `zod`, `vitest`) before opening public traffic
