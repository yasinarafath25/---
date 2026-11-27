# Final Production Audit & Readiness Report
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Audit Date:** 2026-11-27  
**Application Version:** 1.0.0 (`Next.js 15.5.29`, React 19, TypeScript 5.8, Tailwind CSS v4)  
**Audit Method:** Static code & security review, automated unit testing (`Vitest`), live production server HTTP E2E verification, dependency security audit (`npm audit`), and real Google Chrome multi-viewport visual & 13-journey functional testing (`1440×900`, `768×1024`, `390×844`).

---

## 1. Executive Production Readiness Verdict

> **Status: `READY FOR STAGING / LOCAL DEMO — NOT YET READY FOR LIVE PUBLIC LAUNCH`**

The application codebase, UI/UX, Bengali cultural identity, server-side e-commerce business logic, RBAC admin panel, security hardening, SEO infrastructure, and test coverage are complete and verified in a real browser with **zero console errors, zero broken images, and zero horizontal overflow**.

However, per strict launch integrity standards, **live public production readiness is NOT yet claimed** because the following external cloud infrastructure and business-owner dependencies have not been connected or tested against live third-party endpoints in this workspace:

1. **Supabase Cloud Connection & Live PostgreSQL Runtime Adapter:** All 24-table SQL migrations (`0001`–`0004`), RLS policies, storage bucket policies, and atomic `place_order_atomic` PL/pgSQL RPC are authored and ready in `supabase/migrations/`, and `@supabase/ssr` clients exist in `src/lib/supabase/`, **but** no live Supabase credentials exist in `.env.local`, and `src/lib/repositories/store.ts` currently executes against the local transactional JSON store (`data/local-store.json`). Before multi-instance/serverless deployment (e.g., Vercel), `Repository` must be bound to live Supabase PostgreSQL queries/RPCs and verified against a real Supabase project.
2. **Payment Gateway Sandbox/Live Verification:** Official server-side adapters and replay-protected callback/IPN routes are implemented for **bKash Tokenized Checkout**, **Nagad Merchant PGW**, and **SSLCommerz v4**, and verified to honestly return `GATEWAY_NOT_CONFIGURED` (never faking `PAID`), **but** no sandbox or live merchant credentials were supplied to execute live gateway handshakes.
3. **Real Business Photography & Contact Information:** All 12 seeded editorial photographs are clearly disclosed as replaceable sample/demo imagery (`নমুনা ডেমো ছবি • প্রতিস্থাপনযোগ্য`), and contact phone/address defaults are demo placeholders editable from `/admin/settings`.
4. **Dependency Security Upgrades:** `npm audit` flags upstream major-version advisories in `postcss` (via `next@15.x`), `zod <4.6.6`, and dev-only `vitest/tinypool` that should be upgraded before public production traffic.

---

## 2. Completed & Verified Features

### Storefront & Cultural Experience
- **Bengali-First Editorial Design System:** Authentic warm palette (`#245C45` Deep Bengali Green, `#B65F3D` Warm Terracotta, `#FFF8ED` Warm Cream, `#D6A64F` Mustard Gold) with `Hind Siliguri` + `Inter` fonts loaded via `next/font/google`.
- **12 Authentic Editorial Bangladeshi Photographs:** Custom natural-light photography for Hero Banner, Village Clay Stove (`Matir Chula`) Kitchen Story, Winter Morning Collection Banner, Bhapa Pitha, Kheersha Patishapta, Dudh Chitoi, Hand-Carved Nakshi Pitha, Coconut Puli Pitha, Teler & Pakan Pitha, Homemade Chocolate Fudge Cake, Butter Pound Tea Cake & Cupcakes, and Festive Pitha Gift Box—all transparently labeled as replaceable demo imagery.
- **12 Seeded Demo Products across 7 Category Groups & 5 Seasonal Collections:** Every item includes natural Bengali descriptions, ingredients, allergens, weight/unit labels, MOQ, preparation lead times, shelf life, storage instructions, and seasonal/pre-order rules. Zero fake customer reviews or invented business certifications exist.
- **Full Customer Journey:** Homepage (13 sections), filterable/searchable/paginated `/shop`, `/category/[slug]`, `/collections/[slug]`, `/product/[slug]` with Cake Customization module (weight, flavor, 60-char message, date, notes), Cart Drawer & `/cart`, zone-aware `/checkout`, privacy-shielded `/order-success/[orderNumber]`, rate-limited `/track-order`, `/account` (registration, login, profile, password, saved addresses, order history, live tracking, verified purchase reviews), `/about`, `/contact`, and all 5 policy/food-safety pages.

### Admin Dashboard (`/admin`)
- **Role-Based Access Control (RBAC):** Server-enforced roles (`SUPER_ADMIN`, `ADMIN`, `ORDER_MANAGER`, `CONTENT_MANAGER`) gated at both layout/page level (`checkAdminPagePermission`) and Server Action level (`requireAdminSession`), with role-filtered navigation and immutable `audit_logs`.
- **10 Admin Modules:** Overview KPIs & Low-Stock Alerts, Orders Management & Printable A4/Thermal Invoices, Products & Stock CRUD with verified raster-only image upload (`/api/admin/upload`), Categories, Seasonal Collections (with live active toggle), Customer Directory (phone search), Promotions/Coupons, Delivery Zones & Charges, Content/Banners/Reviews/Inbox Moderation, and Site Settings.

### Technical, SEO & Testing
- Dynamic `generateMetadata`, Open Graph tags, `src/app/icon.svg`, `/sitemap.xml`, `/robots.txt`, and JSON-LD `Product` + `BreadcrumbList` schemas.
- Automated Vitest business-logic & security suite (`tests/ecommerce-business-logic.test.ts` — **9/9 passing**).
- Real Google Chrome multi-viewport visual & 13-journey E2E suite (`scripts/browser-qa.mjs` — **25/25 viewports and 13/13 journeys passing**).
- Production HTTP E2E smoke test (`scripts/verify-e2e.mjs` — **7/7 passing**).

---

## 3. Issues Found & Fixed During This Audit

| # | Severity | Area | Issue Found | Fix Implemented |
|---|---|---|---|---|
| 1 | **Critical** | Security / Privacy | `/order-success/[orderNumber]` displayed customer full name, phone, and home address to any unauthenticated visitor who guessed an order number (`IDOR`). | Implemented signed `HttpOnly` receipt cookies (`gp_order_receipt`) issued by `POST /api/checkout`; `/order-success/[orderNumber]` now strictly requires a matching receipt cookie, authenticated order owner, or admin role—blocking third-party PII access (verified via Incognito browser test). |
| 2 | **High** | Security / XSS | `/api/admin/upload` permitted `image/svg+xml` uploads and relied solely on client MIME headers (`file.type`), enabling potential stored XSS via crafted SVG uploads. | Removed SVG upload support completely, restricted uploads to raster formats (`JPEG`, `PNG`, `WEBP`, `AVIF`), added server-side magic-byte signature verification, and disabled `dangerouslyAllowSVG` in `next.config.ts`. |
| 3 | **High** | Security / Auth | Password hashing in local store used a single static salt, and session signing fell back to a predictable hardcoded string in source code. | Upgraded `hashPasswordSync` to unique 16-byte random cryptographic salts per user (`salt:hash` with `timingSafeEqual`), and replaced the hardcoded session fallback string with an auto-generated cryptographic secret stored in gitignored `data/.dev-secret` when `AUTH_SESSION_SECRET` is unset locally. |
| 4 | **High** | Security / Abuse | Customer login, registration, admin login, contact form, and `/track-order` lacked IP rate limiting; API routes lacked Same-Origin CSRF checks. | Added IP-based sliding-window rate limits across all auth actions, contact submission, newsletter, and `/track-order`; added `verifySameOriginRequest` CSRF guard on `/api/checkout`, `/api/coupons/validate`, and `/api/admin/upload`; added HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`. |
| 5 | **High** | Security / RBAC | Individual `/admin/*` pages relied only on layout-level admin authentication, allowing e.g. an `ORDER_MANAGER` to view `/admin/settings` or `/admin/products` read-only. | Added `checkAdminPagePermission(...)` guards + `AdminAccessDenied` (403) screens on every `/admin/*` subpage and filtered sidebar navigation links by the logged-in staff role. |
| 6 | **Medium** | Payments / DB | Payment callbacks lacked explicit replay guards against already-`PAID` or `CANCELLED` orders; Supabase migrations lacked Storage bucket RLS policies and the `place_order_atomic` PL/pgSQL RPC. | Added replay protection to bKash, Nagad, and SSLCommerz callbacks/IPN, and authored `supabase/migrations/0004_storage_and_atomic_rpc.sql` (Storage buckets, admin-only upload RLS, `payments` update policy, and row-locking `place_order_atomic` RPC). |
| 7 | **Medium** | Visuals / Branding | All product, hero, story, and seasonal images were flat geometric SVGs rather than natural Bangladeshi food photography; dry courier eligibility missed `Beni & Jhuri Pitha`. | Generated and integrated 12 natural-light Bangladeshi editorial food & village kitchen `.jpg` photos, added `ঐতিহ্যবাহী বেনি ও ঝুরি পাকান পিঠা` + `হোমমেড কাপকেক বক্স` variant, updated perishable classification, and added clear demo/sample photo disclosures. |
| 8 | **Medium** | Visual / Mobile UX | Real-Chrome visual audit caught: (a) missing favicon `404` console error; (b) duplicate brand name in `/category/winter-pitha` `<title>`; (c) mobile header title wrapping into 2 lines at `390px`; (d) mobile `/shop` filter drawer & `/admin` sidebar starting expanded above content; (e) 2-card orphan gap in Homepage Special Packages on desktop; (f) 7th category dangling left on mobile; (g) light card background behind white gallery text while loading. | Created `src/app/icon.svg`, deduplicated category `seo_title`, refined mobile header sizing for crisp single-line branding, added `ShopFilterShell` (collapsed on mobile, expanded on desktop), made mobile admin nav collapsible, populated all 3 Special Package cards evenly, centered the 7th mobile category card (`last:col-span-2`), and set dark-green loading backgrounds on gallery cards. |

---

## 4. Remaining Issues & Pre-Launch Blockers

1. **[BLOCKER FOR SERVERLESS PRODUCTION] Live Supabase Repository Binding:**
   - Currently `src/lib/repositories/store.ts` persists to disk (`data/local-store.json`). While ideal for local development, single-node testing, and zero-credential QA, serverless platforms (like Vercel) have ephemeral filesystems.
   - **Action Required:** Once Supabase credentials are provisioned, wire a Supabase PostgreSQL driver inside `src/lib/repositories/` calling the migrated 24 tables and `place_order_atomic` RPC, and switch `src/lib/auth/session.ts` to read Supabase Auth sessions directly via `createSupabaseServerClient()`.
2. **[BLOCKER FOR ONLINE PAYMENTS] Live/Sandbox Payment Gateway Verification:**
   - bKash, Nagad, and SSLCommerz merchant credentials are not present in this environment. Real sandbox transactions and IPN/callback webhooks must be tested with live credentials before enabling online payment toggles in `/admin/settings`.
3. **[HIGH] Dependency Advisories (`npm audit`):**
   - Production dependencies: `postcss <=8.5.22` (bundled inside `next@15.5.29`, fixed in `next@16.4.6+`) and `zod <4.6.6` (fixed in `zod@4.6.7`).
   - Dev-only dependencies: `@vitest/mocker` / `tinypool` (fixed in `vitest@4.1.12`).
   - **Action Required:** Schedule a controlled major upgrade (`next@16`, `zod@4`, `vitest@4`) and re-run `npm test && npm run typecheck && npm run build` prior to public launch.
4. **[MEDIUM] Distributed Rate Limiter:**
   - `src/lib/security/rate-limit.ts` uses in-memory `Map` buckets, which reset across serverless cold starts. For multi-instance production hosting, back rate limiting with Upstash Redis or Vercel WAF rules.
5. **[CONTENT] Replace Demo Photography & Business Contact Placeholders:**
   - Upload genuine photographs from the owner's kitchen via `/admin/products` and `/admin/content`, and replace demo phone (`01700-000000`), WhatsApp, email, and kitchen area details inside `/admin/settings`.

---

## 5. External Credentials & Services Required for Launch

Configure the following in your production environment (reference [.env.example](./.env.example)):

| Service | Required Environment Variables | External Portal Setup Needed |
|---|---|---|
| **Domain & App** | `NEXT_PUBLIC_SITE_URL`, `AUTH_SESSION_SECRET` (`>= 32` random chars) | Point custom HTTPS domain; update `NEXT_PUBLIC_SITE_URL` so sitemap, Open Graph, and payment callbacks resolve cleanly. |
| **Supabase** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Run migrations `0001` → `0004` and `seed.sql`; configure Auth **Site URL** and **Redirect URLs** (`/account`, `/admin`); verify Storage buckets `products`, `banners`, `brand`. |
| **Bootstrap Admin** | `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` | Promote owner account in `admin_users` with role `SUPER_ADMIN`; remove/rotate default dev password immediately. |
| **WhatsApp & Contact** | `NEXT_PUBLIC_WHATSAPP_NUMBER` (and `/admin/settings`) | Enter real Bangladeshi WhatsApp number (`8801XXXXXXXXX`) and active Facebook/Instagram URLs. |
| **bKash Checkout** | `BKASH_BASE_URL`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD` | Register callback URL `https://<domain>/api/payments/bkash/callback` in bKash Merchant Portal. |
| **Nagad PGW** | `NAGAD_BASE_URL`, `NAGAD_MERCHANT_ID`, `NAGAD_MERCHANT_NUMBER`, `NAGAD_PUBLIC_KEY`, `NAGAD_PRIVATE_KEY` | Whitelist server IP & register callback URL `https://<domain>/api/payments/nagad/callback`. |
| **SSLCommerz v4** | `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_IS_LIVE` | Register IPN URL `https://<domain>/api/payments/sslcommerz/ipn` in SSLCommerz Merchant Panel. |

---

## 6. Deployment Instructions

1. **Provision Supabase:**
   - Create a Supabase project in `ap-southeast-1` (Singapore — lowest latency for Bangladesh).
   - Execute `supabase/migrations/0001_initial_schema.sql`, `0002_rls_policies.sql`, `0003_triggers_rpc.sql`, and `0004_storage_and_atomic_rpc.sql` via Supabase CLI (`supabase db push`) or SQL Editor.
   - Optionally execute `supabase/seed.sql` for baseline categories and settings.
2. **Configure Hosting & Secrets (Vercel / Node Server):**
   - Set all required environment variables from `.env.example` (never prefix secrets with `NEXT_PUBLIC_`).
   - Connect the PostgreSQL repository driver for serverless deployments.
3. **Verify Pre-Launch Checklist:**
   - Run `npm test`, `npm run typecheck`, `npm run build`, and `node scripts/browser-qa.mjs` against staging.
   - Complete at least one real sandbox transaction per enabled payment gateway (bKash / Nagad / SSLCommerz) and confirm server-side verification updates `payments.status = 'PAID'` without changing `orders.order_status` automatically.
   - Replace all demo sample product photos and demo prices/phone numbers via `/admin`.

---

## 7. Final Verification Results Summary

| Check | Command / Tool | Outcome |
|---|---|---|
| **Unit & Security Business Logic Tests** | `npm test` (`tests/ecommerce-business-logic.test.ts`) | **PASS — 9/9 tests passed** |
| **TypeScript Strict Typecheck** | `npm run typecheck` (`tsc --noEmit`) | **PASS — 0 errors** |
| **Production Build** | `npm run build` (`next build`) | **PASS — 34/34 routes compiled, 0 warnings** |
| **Real Chrome Visual & Responsive Audit** | `node scripts/browser-qa.mjs` (`1440px`, `768px`, `390px`) | **PASS — 25/25 page-viewports, `0px` overflow, `0` broken images, `0` console errors** |
| **Real Chrome 13 User Journeys + PII Shield** | `node scripts/browser-qa.mjs` | **PASS — 13/13 journeys + Customer Dashboard + Third-party PII Shield passed** |
| **Live Production HTTP E2E Suite** | `node scripts/verify-e2e.mjs` | **PASS — 7/7 checks passed** |
| **Dependency Security Audit** | `npm audit` | **ACTION RECOMMENDED — 3 prod / 6 total advisories documented in Section 4** |
