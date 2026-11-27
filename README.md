# ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Homemade Pitha & Cake E-commerce

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · **Drizzle ORM · PostgreSQL** · Render + Neon.
Same backend flow as FreshMart and Bangal Footwear.

Project documentation lives in [`docs/`](docs): [PRD](docs/PRD.md) · [TRD](docs/TRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Database schema](docs/DATABASE_SCHEMA.md) · [UI/UX](docs/UI_UX_GUIDELINES.md) · [Roadmap](docs/DEVELOPMENT_ROADMAP.md).

---

## 1. Local development

Requirements: Node.js 20.9+ (tested on 25), npm. No Docker or Postgres install needed — a real PostgreSQL 17 runs from `node_modules` via `embedded-postgres`.

```bash
npm install
cp .env.example .env.local          # optional: fill SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
npm run db:start                    # terminal 1 — Postgres on port 54330 (data in ./.data/pg)
npm run db:migrate                  # terminal 2
npm run db:seed                     # categories, products, collections, zones, coupons, banners, settings
npm run admin:create                # first Super Admin (asks for email + hidden password)
npm run dev                         # http://localhost:3000  ·  admin (own link, not shown on the site): http://localhost:3000/admin/login
```

> **Bangla font:** the site uses *Li Shohid Abu Sayed* (Unicode) by [Lipighor](https://lipighor.com). Its license does not allow the `.ttf` files to be redistributed, so they are not in this repository. Download the font from lipighor.com and copy `Li Shohid Abu Sayed Unicode.ttf` → `src/app/fonts/ShohidAbuSayed-Regular.ttf` and `Li Shohid Abu Sayed Unicode Italic.ttf` → `src/app/fonts/ShohidAbuSayed-Italic.ttf` before `npm run dev` / `npm run build`. Web-font use also requires written permission from admin@lipighor.com.

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev server / production build / production server |
| `npm run typecheck` / `test` | `tsc --noEmit` · Vitest (starts its own throw-away Postgres on port 54331) |
| `npm run smoke` | Hits every key route against a running server (`BASE_URL`, default localhost:3000) |
| `npm run db:start` | Local PostgreSQL 17 (embedded-postgres), port 54330 |
| `npm run db:generate` / `db:migrate` | Create a migration from `src/lib/db/schema.ts` / apply migrations |
| `npm run db:seed` | Idempotent seed — safe to re-run; never overwrites existing rows |
| `npm run db:import-local` | One-time import of the old `data/local-store.json` into PostgreSQL (skips existing rows) |
| `npm run admin:create` | Create a Super Admin or reset an admin password; clears the admin sign-in lockout and verifies the password |
| `npm run render:build` | What Render runs: migrate → seed → build |

## 2. How the backend works

- **Schema:** `src/lib/db/schema.ts` (27 tables) → migrations in `drizzle/`.
- **Repository:** `src/lib/repositories/store.ts` keeps all business rules (pricing, coupons, zones, MOQ, lead times, pre-orders, status transitions, stock) and runs each call as a PostgreSQL unit of work:
  reads load only the tables that method uses; writes run in a transaction under a global advisory lock and save only changed rows. Stock can therefore never be oversold (tested).
- **Rate limits:** `rate_limits` table — holds across restarts and multiple instances.
- **Uploads:** admin images are stored in the `media` table and served from `/media/<id>` — they survive redeploys.
- **Alerts:** optional Telegram message to the kitchen for every new order.
- **Health:** `GET /api/health` → `{"data":{"status":"ok","db":"ok"}}`.

## 3. Before launch — owner checklist

- [ ] **Admin password:** create your own Super Admin with `npm run admin:create`; never keep a demo password.
- [ ] **Font permission:** email admin@lipighor.com for web-font permission (footer credit is already in place).
- [ ] **Photos:** all product photos are sample images — upload real kitchen photos (Admin → পণ্য ও স্টক, ব্যানার).
- [ ] **Store details:** phone, WhatsApp, email, address, hours, announcement (Admin → সেটিংস).
- [ ] **Prices & stock:** review every seeded price, variant and stock count.
- [ ] **Delivery zones & fees:** Admin → ডেলিভারি জোন.
- [ ] **Coupons:** starter coupons exist — edit or delete in Admin → কুপন ও প্রমোশন.
- [ ] **Policies:** have the privacy, terms, refund, delivery and food-safety pages reviewed.

## 4. Production deployment (Render + Neon — same as the footwear site)

This folder is linked to Neon project `twilight-pine-18585900`, branch `production` (`neon.ts`, git-ignored `.neon`).
`neon env pull` (or `neon deploy`) writes `DATABASE_URL` + `DATABASE_URL_UNPOOLED` into `.env.local`;
then `npm run db:migrate && npm run db:seed`.
The Lipighor Bangla font is git-ignored (licence), so it lives in the database: run `npm run fonts:upload` once
from a computer that has `src/app/fonts/*.ttf`; `render:build` fetches it before `next build`. Use `npm run db:start` + the local URL from `.env.example` to work offline.

1. **Database:** neon.tech → new project (region Singapore) → copy the connection string (`postgresql://…neon.tech/neondb?sslmode=require`).
2. **Render:** render.com → **New → Blueprint** → pick this GitHub repo (uses [`render.yaml`](render.yaml)), or **New → Web Service** with:
   Build `npm ci --include=dev && npm run render:build` · Start `npm start` · Health check `/api/health` · Region Singapore.
3. **Environment variables:**

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | **yes** | Neon **pooled** connection string (`-pooler` host) |
| `DATABASE_URL_UNPOOLED` | **yes** | Neon direct string — used by migrations and seed |
| `NEXT_PUBLIC_DEMO_ADMIN_EMAIL` / `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` | no | Public **read-only** demo admin shown on `/admin/login` (sees every page, every save is refused) |
| `NEXT_PUBLIC_SITE_URL` | **yes** | `https://your-domain` (sitemap, Open Graph, payment callbacks) |
| `AUTH_SESSION_SECRET` | **yes** | 32+ random characters (Render "Generate") |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | first deploy | creates the first Super Admin (password 10+ characters) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | optional | new-order alerts |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional | `8801XXXXXXXXX` |
| `BKASH_*`, `NAGAD_*`, `SSLCOMMERZ_*` | optional | online payments — test in sandbox first |

4. **Font files:** the Lipighor `.ttf` files are not in git. Until permission is granted the build needs them present — either commit them to a **private** repo after permission, or remove the `localFont` block in `src/app/layout.tsx` to fall back to Hind Siliguri.
5. **Custom domain:** Render → Settings → Custom Domains; add the CNAME at your DNS provider.

Each deploy runs migrations and the repeat-safe seed before building. The free plan sleeps after ~15 minutes idle (first visit then takes about a minute).

### Database changes later

```bash
npm run db:generate               # after editing src/lib/db/schema.ts — commit the new drizzle/*.sql
```
Render applies it on the next deploy (`render:build` runs `drizzle-kit migrate`).

### Post-deployment verification

- [ ] `GET /api/health` → `db: ok`
- [ ] `BASE_URL=https://your-domain npm run smoke` passes
- [ ] Place a COD order → Telegram alert arrives → move it to *ডেলিভারি সম্পন্ন* in `/admin`
- [ ] Upload a product photo and reload after a redeploy (stored in the database)
- [ ] `/sitemap.xml` and `/robots.txt` show the real domain

## 5. Project status (2026-11-27)

**Done and tested locally:** storefront (home, shop with filters/search/pagination, categories, seasonal collections, product details with cake customization, cart, checkout with server-side pricing, coupons, zones, idempotent atomic orders, order success, tracking, account, reviews, content & policy pages); full Bangla admin (dashboard with sales chart, orders with detail/notes/invoice/CSV, products, categories, collections, customers, coupons, delivery zones, banners/reviews/inbox/newsletter, staff & roles, settings & audit log); PostgreSQL backend with migrations, seed, import and admin scripts; DB rate limiting; DB image storage; health check; Telegram alerts; 10 automated tests on a real PostgreSQL.

**Not verified / pending:**
- First live deploy on Render + Neon (needs your accounts).
- bKash / Nagad / SSLCommerz are written against the public APIs but **untested** (no sandbox credentials).
- Telegram alerts untested without a bot token.
- Lipighor web-font permission.
