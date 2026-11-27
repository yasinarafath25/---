# ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Product Requirements Document (PRD)

Version 2.0 · 2026-11-27 · Status: Approved for build · Priority keys: **P0** launch-critical · **P1** important · **P2** future

Stack (same flow as FreshMart and Bangal Footwear): Next.js App Router · TypeScript · Tailwind CSS · **PostgreSQL + Drizzle ORM** · local embedded-postgres · **Neon + Render** in production. Technical detail lives in the [TRD](TRD.md).

---

## 1. Product vision

"বাংলার পিঠা, ঘরের ভালোবাসায়" — a single family kitchen selling authentic Bangladeshi homemade pitha, homemade cakes and festival gift boxes online. Ordering should feel as trustworthy as buying from a relative: honest photos, ingredients and allergens up front, clear preparation time and delivery date, and cash on delivery by default.

Integrity rules (non-negotiable): no fake reviews, ratings, certifications or shop addresses; reviews only from real delivered orders; seasonal limits, batch limits, lead times and pre-order dates are always shown before checkout; an unconfigured payment gateway is never shown as "paid".

## 2. Business goals

| Goal | Metric (first 6 months) |
|---|---|
| Move orders off Facebook/WhatsApp inboxes | ≥ 70% of orders placed through the website |
| Acquire customers | 1,000 registered customers |
| Conversion | ≥ 2.5% session-to-order |
| Retention | ≥ 35% of customers order again within one season |
| Basket size | Average order ≥ ৳1,200 |
| Kitchen operations | ≥ 95% of orders delivered on the promised date/slot; zero oversold batches |

## 3. Personas

| Persona | Needs | Pain points today |
|---|---|---|
| **ফারহানা, 34, working mother (Dhanmondi)** | Fresh bhapa/patishapta on weekends, homemade birthday cakes without preservatives | Doesn't know ingredients, prep time or delivery slot until she messages and waits |
| **তানভীর, 28, young professional (Uttara)** | Winter and Eid gift boxes delivered to parents on a chosen date | Inbox ordering is slow; no confirmation or tracking |
| **রাবেয়া, 52, homemaker (Chattogram)** | Bulk nakshi/pakan pitha for family events; large Bangla text; phone/WhatsApp help | Small text, confusing forms, unclear courier charges |
| **Kitchen owner / staff** | One list of today's orders, cake messages, stock and delivery addresses | Orders scattered across chats; batches oversold |

## 4. Problems → solutions

| Problem | Solution |
|---|---|
| Can't trust homemade food online | Ingredients, allergens, shelf life, storage, "made to order" badges; verified-purchase reviews only |
| Prep time / seasonality unclear | Per-product lead time, seasonal windows, pre-order release dates, daily batch limits enforced at checkout |
| Custom cakes lost in chat | Cake module: weight, flavor, 60-char message, date, notes — snapshotted on the order |
| Fear of online payment | Cash on delivery by default; bKash / Nagad / SSLCommerz only when configured |
| Wrong delivery charges | Admin-managed delivery zones with fee, free-delivery threshold, COD and perishable rules |
| Oversold batches | Atomic stock deduction under a database write lock; stock restored on cancellation |
| Owner misses new orders | Telegram alert to the kitchen for every order; admin "needs attention" panel |

---

## 5. Feature requirements

### 5.1 Customer registration & authentication — P0
- Register with name, Bangladeshi mobile (`01[3-9]XXXXXXXX`), email, password (≥ 8 characters).
- Login with email **or** mobile + password; logout clears the session.
- Session: signed, `HttpOnly`, `SameSite=Lax`, `Secure` in production; signing secret required in production (`AUTH_SESSION_SECRET`).
- Rate limits stored in PostgreSQL (shared by every server instance): login 12/min per IP, register 8/min per IP, admin login 8/min per IP.
- Suspended accounts cannot log in and existing sessions stop working.

**Acceptance:** duplicate email or mobile rejected with a clear Bangla message; wrong password shows a generic error; passwords stored as salted scrypt hashes; a suspended customer is logged out on the next request.

### 5.2 Product discovery & search — P0
- `/shop` with keyword search (Bangla & English), filters (category, seasonal collection, price range, availability: in stock / pre-order / seasonal) and sorting (featured, newest, price ↑/↓), paginated.
- Empty and no-result states.

**Acceptance:** filters combine; the URL reflects filters so links are shareable; results are server-rendered (SEO).

### 5.3 Categories & seasonal collections — P0
- Admin-managed categories (Bangla/English name, slug, image, description, sort order, active flag).
- Seasonal collections (শীতকালীন পিঠা উৎসব, নবান্ন, পহেলা বৈশাখ, ঈদ) with banner, badge, date window, product list and "show on home page" flag.
- Pages `/category/[slug]` and `/collections/[slug]`.

**Acceptance:** inactive categories/collections are hidden from the storefront; a category with products cannot be deleted (must be deactivated or emptied first).

### 5.3a Six-season (ষড়ঋতু) ordering & occasion shelves — P0
- Every product can be tagged with one or more Bengali seasons — গ্রীষ্ম (১৪ এপ্রিল–১৪ জুন), বর্ষা (১৫ জুন–১৫ আগস্ট), শরৎ (১৬ আগস্ট–১৬ অক্টোবর), হেমন্ত (১৭ অক্টোবর–১৫ ডিসেম্বর), শীত (১৬ ডিসেম্বর–১৩ ফেব্রুয়ারি), বসন্ত (১৪ ফেব্রুয়ারি–১৩ এপ্রিল) — per Bangladesh's revised Bangla calendar, evaluated in Bangladesh time. No season = year-round.
- The current season is detected automatically; the admin can override it in Settings (e.g. bring শীত forward while the calendar still says হেমন্ত).
- **Ordering everywhere products are listed by default:** current season first → next season → … through all six steps → year-round products last.
- Homepage: "ঋতু অনুযায়ী পিঠা" right after the hero, six steps in rotation order (each product shown once, under its nearest season); `/seasons` shows all six seasons with full lists and an empty-state note for seasons with no pitha yet.
- Occasions — ঈদ, বিয়ে ও গায়ে হলুদ, পহেলা বৈশাখ, নবান্ন, পৌষ সংক্রান্তি, জন্মদিন, পারিবারিক অনুষ্ঠান — each in its own section, one after another in this fixed order, on the homepage and at `/occasions`.
- Shop filters `?season=` and `?occasion=`; admin product form has season and occasion checkboxes; product list shows season badges.

**Acceptance:** on 27 Nov the order is হেমন্ত → শীত → বসন্ত → গ্রীষ্ম → বর্ষা → শরৎ; on 16 Dec it becomes শীত first; with the override set to বর্ষা the বর্ষা pitha is first in `/shop` (automated tests).

### 5.4 Product details & homemade-food metadata — P0
- Gallery, Bangla/English name, price and discount, variants (e.g. ৬ পিস / ১২ পিস, ১ কেজি), stock, preparation time, advance notice, minimum/maximum quantity, ingredients, allergens, shelf life, storage instructions, pre-order release date.
- **Cake customization**: weight, flavor, message on cake (≤ 60 characters), delivery date, instructions.
- JSON-LD `Product` + `BreadcrumbList`.

**Acceptance:** unavailable, out-of-season or out-of-stock products cannot be added; a cake with flavors cannot be ordered without choosing one.

### 5.5 Shopping cart — P0
- Browser-persisted cart with variant and cake-customization lines, quantity bounded by MOQ and stock, live subtotal, zone delivery estimate, coupon preview.

**Acceptance:** tampering with prices in the browser has no effect — the server recalculates every line at checkout.

### 5.6 Checkout — P0
- Recipient, mobile, district, upazila, area, address, delivery instructions, delivery date (respects lead time and pre-order date) and time slot, delivery zone, coupon, payment method.
- Guest checkout allowed; logged-in customers get the order in their account.
- Server recomputes prices, coupon and delivery fee and places the order **in one PostgreSQL transaction under a write lock**, decrementing stock atomically.
- Idempotency key per checkout form.

**Acceptance:** double-submit never creates two orders; two customers buying the last items at the same moment can never both succeed (automated test); the success page shows order details only to the buyer (signed receipt cookie), owner or staff.

### 5.7 Order management — P0
- Status flow `NEW → CONFIRMED → PREPARING → READY_FOR_DELIVERY → OUT_FOR_DELIVERY → DELIVERED`, or `CANCELLED` from any open state; payment status tracked separately (`UNPAID, PENDING, PAID, FAILED, REFUNDED`). Bangla labels everywhere.
- Customer: order list, detail with timeline, guest tracking at `/track-order` (order number + mobile, rate-limited).
- Staff: list with status tabs and counts, search, delivery-date filter, pagination, CSV export; detail page with items, cake messages, timeline, payment records, internal notes, call / WhatsApp buttons; printable invoice.

**Acceptance:** invalid transitions are rejected server-side and not offered in the UI; cancelling requires a reason and restores stock; every change is written to the status history and the audit log.

### 5.8 Payments — P0 (COD) / P1 (online)
- Cash on delivery always available (unless disabled for a zone).
- bKash Tokenized Checkout, Nagad PGW and SSLCommerz v4 adapters with server-side verification and replay protection on callbacks/IPN.
- Each gateway is hidden or reported "not configured" until its credentials exist.

**Acceptance:** a forged success redirect never marks an order paid; with no credentials the order stays `UNPAID` and the customer sees a plain-language note.

### 5.9 Delivery management — P0
- Delivery zones: Bangla/English name, district, upazila, areas, ETA text, base charge, free-delivery threshold, COD allowed, perishable allowed, time slots, active flag.

**Acceptance:** the fee shown in cart/checkout equals the server-computed fee; perishable items cannot be ordered to a dry-courier-only zone.

### 5.10 Coupons & promotions — P0
- Percentage or fixed amount; minimum order, maximum discount, usage limit, expiry, active flag; codes unique.
- Admin can create, edit, toggle and delete; expired/exhausted coupons are labelled.

**Acceptance:** expired, exhausted or below-minimum coupons are rejected with a specific message; discount never exceeds subtotal; usage count increases only on a placed order.

### 5.11 Customer accounts — P0
- Profile, password change, saved addresses, order history and detail, verified-purchase review submission.

### 5.12 Reviews & ratings — P1
- 1–5 stars + comment, only for products in the customer's own order; auto-published when the order is delivered, otherwise queued for moderation; admin can approve, hide or delete.

### 5.13 Notifications — P1
- **Telegram** new-order alert to the kitchen (items, cake messages, address, slot, total, admin link) — optional `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`; failures never block checkout.
- SMS / WhatsApp status updates to customers — P2.

### 5.14 Admin dashboard — P0
- Greeting, "needs attention" panel (new orders, low stock, unanswered messages, pending reviews), KPIs (today's orders, open orders, revenue, average order value, delivered/total), 14-day sales chart with week-over-week trend, order status breakdown, today's deliveries, recent orders, low-stock list, best sellers.

### 5.15 Products & inventory — P0
- Product CRUD with variants, image upload, availability mode (year-round / seasonal / pre-order only / unavailable), stock, low-stock threshold, daily batch limit; search, category and low-stock/inactive filters.
- "পিঠার গল্প" (story_bn): the admin writes the story behind each pitha; it appears as its own section on the product page (hidden when empty).
- Admin is reached only by its own link (`/admin`, sign-in at `/admin/login`); the storefront never shows an admin button, even to signed-in staff.
- Uploaded images stored in PostgreSQL (`media` table) so they survive redeploys.

### 5.16 Customers — P0
- Directory with search, sort (newest / highest spend / most orders), repeat-customer count, CSV export; customer page with order history, addresses, reviews, call/WhatsApp, suspend/reactivate.

### 5.17 Content & support — P1
- Banners (hero / promo / gallery) with image upload, order and active flag; announcement bar; about, contact form (stored, rate-limited), policy pages; newsletter signup with CSV export; contact inbox with resolve/delete.

### 5.18 Staff, roles & audit — P0
- Roles: সুপার অ্যাডমিন (everything), অ্যাডমিন (all but staff management), অর্ডার ম্যানেজার (orders & customers), কন্টেন্ট ম্যানেজার (banners, collections, reviews, inbox).
- Super Admin adds staff, changes roles, blocks access; the last active Super Admin can never be demoted or blocked; nobody can change their own role.
- Every admin write is recorded in the audit log (shown in Bangla in Settings).
- `npm run admin:create` creates or resets a Super Admin from the terminal.

**Acceptance:** each role sees only its menu items; every admin page and server action re-checks the permission server-side.

### 5.19 SEO — P0
- Server rendering, unique titles/descriptions, Open Graph, `sitemap.xml`, `robots.txt`, product & breadcrumb JSON-LD, Bangla `lang`, image alt text.

### 5.20 Mobile experience & Bangla typography — P0
- Mobile-first layouts, tap targets ≥ 44 px, collapsible filters and admin menu; Bangla text in *Li Shohid Abu Sayed* (Lipighor, web-font permission required) with Hind Siliguri fallback; English and numbers in Inter.

### 5.21 Operations — P0
- `GET /api/health` reports app and database status; `npm run smoke` checks every key route against any URL.
- Render build runs migrations and the repeat-safe seed before building.

### P2 backlog
Online payment go-live per gateway, customer SMS/WhatsApp notifications, password reset by email/OTP, wishlist, courier integration (Pathao / Steadfast / RedX) for dry pitha, subscription winter pitha box, loyalty points, inventory movement history screen, reports by date range and category.

---

## 6. Acceptance criteria — release gate (P0)

1. A new customer can register, add a pitha box and a customized cake, apply a valid coupon, check out with COD, and see the order in their account and on `/track-order`.
2. The kitchen receives the Telegram alert; staff move the order through every status to `DELIVERED`, printing the invoice on the way; the customer timeline shows each change.
3. Stock decreases on order and is restored on cancellation; two simultaneous orders for the last items never both succeed (`npm test`).
4. Admin can create, edit, deactivate and delete a product, category, collection, coupon, delivery zone and banner; the storefront updates accordingly.
5. Non-staff users are redirected from every `/admin` route, and every admin server action and export rejects them; each role sees only its modules.
6. `npm run db:migrate && npm run db:seed` succeeds on an empty Neon database and again on a populated one without overwriting admin edits.
7. `/api/health` returns `db: ok` and `npm run smoke` passes against the live URL.
8. All pages render without horizontal scroll at 360 px, 768 px and 1440 px.
