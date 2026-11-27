# System Architecture Document
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Document Version:** 1.0.0  
**Last Updated:** 2026-11-27

---

## 1. High-Level System Architecture

The platform follows a modular, server-centric **Next.js App Router** architecture backed by **Supabase (PostgreSQL, Auth, Storage)** and official Bangladeshi payment gateways (**bKash, Nagad, SSLCommerz**) alongside Cash on Delivery.

```mermaid
flowchart TD
    subgraph Client["Browser / Mobile Device"]
        RSC["Server-Rendered HTML + JSON-LD"]
        Islands["Interactive Client Islands (Cart, Filters, Forms)"]
    end

    subgraph NextApp["Next.js App Router Server (Node.js Runtime)"]
        Proxy["Request Proxy / Security & Auth Guard"]
        Pages["Storefront & Admin RSC Pages"]
        Actions["Server Actions (Validated Mutations)"]
        API["Route Handlers (/api/payments, /api/checkout, /api/admin)"]
        Domain["Domain Services (Pricing, Stock, Coupons, RBAC, RateLimit)"]
        Repo["Data Repository Layer"]
    end

    subgraph DataLayer["Persistence & Media"]
        SupaAuth["Supabase Auth"]
        SupaDB["Supabase PostgreSQL (24 Tables + RLS + Triggers)"]
        SupaStorage["Supabase Storage Buckets"]
        LocalFallback["Local Dev Transactional Store (When Env Unset)"]
    end

    subgraph Gateways["External Payment Gateways"]
        Bkash["bKash Tokenized Checkout API"]
        Nagad["Nagad Merchant PGW API"]
        SSL["SSLCommerz v4 Session & Validation API"]
    end

    Client <--> Proxy
    Proxy --> Pages
    Proxy --> Actions
    Proxy --> API
    Pages --> Domain
    Actions --> Domain
    API --> Domain
    Domain --> Repo
    Repo <--> SupaAuth
    Repo <--> SupaDB
    Repo <--> SupaStorage
    Repo <--> LocalFallback
    API <--> Bkash
    API <--> Nagad
    API <--> SSL
```

---

## 2. Directory & Module Structure

```text
/
├── docs/                           # Six authoritative architecture & product specs
├── public/
│   └── images/                     # Authentic pitha SVG/photo placeholders & brand motifs
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql # All 24 relational tables, enums, indexes, constraints
│   │   ├── 0002_rls_policies.sql   # Row Level Security & role helper functions
│   │   └── 0003_triggers_rpc.sql   # Atomic checkout RPC, timestamps, audit triggers
│   └── seed.sql                    # Initial Bangladeshi categories, pitha/cake catalog, zones
├── src/
│   ├── app/
│   │   ├── (storefront)/           # Customer-facing layout (Announcement, Header, Footer)
│   │   │   ├── page.tsx            # Homepage
│   │   │   ├── shop/page.tsx       # Filterable, searchable catalog
│   │   │   ├── category/[slug]/    # Category landing pages
│   │   │   ├── collections/[slug]/ # Seasonal collection landing pages
│   │   │   ├── product/[slug]/     # Product details + Cake customization
│   │   │   ├── cart/page.tsx       # Shopping cart & delivery/coupon estimator
│   │   │   ├── checkout/page.tsx   # Checkout form & payment selection
│   │   │   ├── order-success/[orderNumber]/page.tsx
│   │   │   ├── track-order/page.tsx
│   │   │   ├── account/            # Login, register, profile, addresses, orders
│   │   │   ├── about/page.tsx      # Homemade Bengali kitchen story
│   │   │   ├── contact/page.tsx    # Contact form & admin-configured channels
│   │   │   └── policies/[slug]/    # Privacy, Terms, Refund, Delivery, Food Safety
│   │   ├── admin/                  # RBAC-protected Admin Dashboard
│   │   │   ├── layout.tsx          # Server-enforced admin session & role guard
│   │   │   ├── page.tsx            # KPI Overview, charts, low stock, recent orders
│   │   │   ├── products/           # Product, variant, stock, seasonal CRUD
│   │   │   ├── categories/         # Category CRUD
│   │   │   ├── orders/             # Order queue, status transitions, printable invoice
│   │   │   ├── collections/        # Seasonal campaign management
│   │   │   ├── customers/          # Customer directory & phone search
│   │   │   ├── promotions/         # Coupon management
│   │   │   ├── delivery/           # Delivery zones & charge tiers
│   │   │   ├── content/            # Banners, announcements, gallery, inbox, reviews
│   │   │   ├── settings/           # Brand info, payment toggles, RBAC, audit logs
│   │   │   └── login/page.tsx      # Dedicated admin sign-in portal
│   │   ├── api/                    # REST Route Handlers & Payment Webhooks
│   │   ├── sitemap.ts              # Dynamic XML sitemap
│   │   └── robots.ts               # Crawler directives
│   ├── components/
│   │   ├── ui/                     # Design-system primitives (Button, Card, Sheet, Badge, etc.)
│   │   ├── layout/                 # AnnouncementBar, Header, MobileNav, Footer
│   │   ├── storefront/             # ProductCard, CategoryCard, CakeCustomizer, ReviewSection
│   │   └── admin/                  # AdminSidebar, StatusBadge, ProductForm, OrderActions
│   ├── context/
│   │   └── cart-context.tsx        # Client-side reactive cart synced with server validation
│   ├── lib/
│   │   ├── supabase/               # Browser, Server RSC, and Service-Role Supabase clients
│   │   ├── repositories/           # Unified data access layer (Supabase + Dev Store)
│   │   ├── services/               # Order engine, pricing/coupon calculator, RBAC, audit log
│   │   ├── payments/               # COD, bKash, Nagad, SSLCommerz gateway adapters
│   │   ├── security/               # Rate limiter, CSRF origin check, session helpers
│   │   └── validations/            # Shared Zod schemas
│   └── types/                      # Domain & database TypeScript definitions
└── tests/                          # Automated Vitest suite for business logic
```

---

## 3. Core Data & Process Flows

### 3.1 Checkout & Atomic Order Processing Flow

```mermaid
sequenceDiagram
    actor Customer
    participant UI as Checkout UI
    participant API as POST /api/checkout
    participant Engine as Order & Pricing Service
    participant DB as PostgreSQL / Transactional Store
    participant PGW as Payment Gateway (bKash/Nagad/SSL)

    Customer->>UI: Submit address, zone, slot, items, idempotencyKey
    UI->>API: POST JSON payload
    API->>Engine: Validate Zod schema & Rate Limit
    Engine->>DB: Check existing order by idempotency_key
    alt Duplicate Submission
        DB-->>Engine: Existing Order Record
        Engine-->>UI: Return existing Order (200 Idempotent)
    else New Submission
        Engine->>DB: Fetch live products, variants, availability, inventory, zone, coupon
        Engine->>Engine: Verify active status, seasonal window, MOQ, lead time, stock >= qty
        Engine->>Engine: Recalculate subtotal, variant deltas, coupon discount, zone delivery fee
        Engine->>DB: Atomic Transaction: Decrement inventory, increment coupon usage, insert Order (NEW) + OrderItems snapshot + Payment (PENDING)
        alt Payment == COD
            Engine-->>UI: Confirm Order Created -> Redirect /order-success/[orderNumber]
        else Payment in [BKASH, NAGAD, SSLCOMMERZ]
            Engine->>PGW: Initialize official payment session (if credentials configured)
            PGW-->>Engine: Gateway Redirect URL + Payment Ref
            Engine-->>UI: Redirect Customer to Official Gateway URL
        end
    end
```

### 3.2 Payment Verification & Webhook Flow

```mermaid
sequenceDiagram
    participant PGW as bKash / Nagad / SSLCommerz
    participant Callback as /api/payments/[provider]/callback
    participant Adapter as Gateway Adapter
    participant DB as Database

    PGW->>Callback: Redirect / IPN Webhook with trxID / val_id / payment_ref_id
    Callback->>Adapter: Server-to-Server Verification Call (Execute / Validate API)
    Adapter->>PGW: Verify signature, status == Completed/VALID, currency == BDT, amount == order.total
    alt Verification Succeeded
        Callback->>DB: Update payments.status = 'PAID', store gateway_tx_id; log audit event
        Callback-->>PGW: Redirect customer to /order-success/[orderNumber]?paid=1
    else Verification Failed or Cancelled
        Callback->>DB: Update payments.status = 'FAILED' (Order remains separate for retry/cancel)
        Callback-->>PGW: Redirect customer to /order-success/[orderNumber]?payment_error=1
    end
```

### 3.3 Authentication & Admin Authorization Flow

1. **Customer Authentication:** Customers sign up or sign in via `/account/login` using email/phone + password. Sessions are stored in `HttpOnly`, `SameSite=Lax`, signed cookies managed by Supabase Auth (or signed HMAC session cookies in local zero-env fallback mode).
2. **Admin Authorization Boundary:**
   - Every request under `/admin` (except `/admin/login`) passes through the server-side `requireAdminRole()` guard.
   - `requireAdminRole()` resolves the authenticated user ID, queries `admin_users` (`is_active = true`), and checks the role capability matrix:

| Capability | `SUPER_ADMIN` | `ADMIN` | `ORDER_MANAGER` | `CONTENT_MANAGER` |
|---|:---:|:---:|:---:|:---:|
| Manage Admin Users & Roles | Yes | No | No | No |
| Site & Payment Settings | Yes | Yes | No | No |
| Products, Categories, Stock, Coupons, Zones | Yes | Yes | No | No |
| Orders, Status Updates, Invoices, Customers | Yes | Yes | Yes | No |
| Seasonal Campaigns, Banners, Content, Reviews | Yes | Yes | No | Yes |
| View Audit Logs | Yes | Yes | No | No |

---

## 4. Storage Architecture

- **Buckets:**
  - `products`: Product primary photos and gallery images (`public` read, authenticated `ADMIN`/`SUPER_ADMIN`/`CONTENT_MANAGER` upload/delete, max 5MB, MIME restricted to `image/jpeg`, `image/png`, `image/webp`, `image/avif`).
  - `banners`: Hero banners and seasonal campaign artwork.
  - `brand`: Configurable brand logos and Open Graph social cards.
- **Replaceable Asset Strategy:** Until the business owner uploads custom studio/kitchen photographs via `/admin/products`, catalog items reference culturally accurate, clearly labeled replaceable visual assets in `/public/images/products/`.

---

## 5. Security Boundaries

1. **Client ↔ Server Boundary:** Client totals, discounts, and delivery fees are strictly display estimates. The server discards client-submitted prices during checkout and recomputes every BDT figure from canonical database records.
2. **Public ↔ Private Data Boundary:** Customer phone numbers, delivery addresses, order histories, and admin audit logs are never serialized into public RSC payloads or public API routes.
3. **Mutation Origin & Rate Boundary:** State-changing POST endpoints validate `Origin`/`Host` headers for CSRF mitigation and enforce per-IP rate limits.
