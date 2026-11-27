# ঘরোয়া পিঠাঘর (Ghoroa Pithaghor)
### Bengali Homemade Pitha & Cake E-commerce Platform

A production-ready, Bengali-first direct-to-customer (D2C) homemade food e-commerce platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Supabase PostgreSQL**.

---

## 1. Architecture & Documentation

All six primary architectural and product specifications are located in [`/docs`](./docs):

1. [`docs/PRD.md`](./docs/PRD.md) — Product Requirements Document
2. [`docs/TRD.md`](./docs/TRD.md) — Technical Requirements Document
3. [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System & Security Architecture
4. [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md) — 24-Table Relational Schema & RLS
5. [`docs/UI_UX_GUIDELINES.md`](./docs/UI_UX_GUIDELINES.md) — Cultural Bengali Design System
6. [`docs/DEVELOPMENT_ROADMAP.md`](./docs/DEVELOPMENT_ROADMAP.md) — Phase-by-Phase Delivery Roadmap

---

## 2. Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Copy environment configuration
cp .env.example .env.local

# 3. Start development server
npm run dev
```

> **Bangla font:** the site uses *Li Shohid Abu Sayed* (Unicode) by [Lipighor](https://lipighor.com). Its license does not allow the `.ttf` files to be redistributed, so they are not in this repository. Download the font from lipighor.com and copy `Li Shohid Abu Sayed Unicode.ttf` → `src/app/fonts/ShohidAbuSayed-Regular.ttf` and `Li Shohid Abu Sayed Unicode Italic.ttf` → `src/app/fonts/ShohidAbuSayed-Italic.ttf` before `npm run dev` / `npm run build`. Web-font use also requires written permission from admin@lipighor.com.

Visit `http://localhost:3000` for the customer storefront and `http://localhost:3000/admin` for the RBAC Admin Dashboard.

### Zero-Credential Local Persistence Mode
When `NEXT_PUBLIC_SUPABASE_URL` is left blank during local evaluation, the unified server repository (`src/lib/repositories/store.ts`) automatically persists all 24 relational entities into a transactional local datastore (`data/local-store.json`) seeded from [`src/lib/seed-data.ts`](./src/lib/seed-data.ts). Every order, stock deduction, coupon redemption, review, and admin edit persists across server restarts—with zero hardcoded product arrays in UI components.

Default local bootstrap admin credentials (configurable in `.env.local`):
- **Email:** `admin@ghoroapithaghor.bd`
- **Password:** `ChangeMeInProduction!2026`

---

## 3. Supabase Cloud Setup (Production)

1. Create a new project on [Supabase](https://supabase.com).
2. Run the SQL migrations inside [`supabase/migrations/`](./supabase/migrations) in numeric order:
   - `0001_initial_schema.sql` (24 tables, enums, constraints, indexes)
   - `0002_rls_policies.sql` (Row Level Security & `has_admin_role()` RBAC helper)
   - `0003_triggers_rpc.sql` (`updated_at` triggers, auth profile sync, stock restoration on order cancel)
3. Execute [`supabase/seed.sql`](./supabase/seed.sql) to populate initial categories and settings.
4. Create a public Storage bucket named `products` for product photography uploads.
5. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY` to your hosting environment variables.

---

## 4. Payment Gateways (Bangladesh)

Official server-side integrations are implemented in [`src/lib/payments/gateways.ts`](./src/lib/payments/gateways.ts):

- **Cash on Delivery (`CASH_ON_DELIVERY`):** Works immediately; sets `order_status = 'NEW'` and `payment_status = 'PENDING'`.
- **bKash Tokenized Checkout (`BKASH`):** Requires `BKASH_BASE_URL`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD`. Callback verified at `/api/payments/bkash/callback`.
- **Nagad Merchant PGW (`NAGAD`):** Requires `NAGAD_BASE_URL`, `NAGAD_MERCHANT_ID`, `NAGAD_PUBLIC_KEY`, `NAGAD_PRIVATE_KEY`. Callback verified at `/api/payments/nagad/callback`.
- **SSLCommerz v4 (`SSLCOMMERZ`):** Requires `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_IS_LIVE`. Callback & IPN verified at `/api/payments/sslcommerz/callback` and `/api/payments/sslcommerz/ipn`.

> **Important:** Missing gateway credentials are never faked or simulated as paid. Orders remain `UNPAID` until verified server-to-server against the official gateway validation endpoint.

---

## 5. Scripts & Testing

- `npm run dev` — Start local development server
- `npm test` — Run automated Vitest suite for critical e-commerce business logic
- `npm run typecheck` — Run strict TypeScript validation (`tsc --noEmit`)
- `npm run build` — Build production Next.js bundle
- `npm run seed:reset` — Reset local transactional store back to clean seed state
