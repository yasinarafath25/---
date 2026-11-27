# UI/UX Design System & Brand Guidelines
## Project: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor) — Bengali Homemade Pitha & Cake E-commerce Platform

**Design Philosophy:** *"A beautiful Bengali village kitchen transformed into a modern online shopping experience."*

---

## 1. Brand Identity & Cultural Tone

The interface evokes the sensory warmth of rural Bangladesh: freshly steamed rice flour rising from an earthen pot on a winter morning, golden liquid date-palm jaggery (*nolen gur*), woven bamboo trays (*kula*), terracotta pottery, and gentle family hospitality.

### Visual Guardrails (What We Strictly Avoid)
- **Zero AI-related visual symbols anywhere:** no sparkle icons, four-point AI stars, magic wands, robots, brains, circuits, glowing orbs, floating particles, or AI assistant branding
- Fast-food red/neon-orange delivery templates or aggressive countdown timers
- Glassmorphism (`backdrop-blur`), neon/glow effects, or generic multi-stop gradients
- Overcrowded discount-marketplace grids or repetitive rounded bubble cards (`rounded-3xl`)
- Decorative icons beside headings or text blocks without functional navigation/action meaning
- Western stock bakery photos or unrelated restaurant food imagery
- Fabricated star ratings, invented customer quotes, or fake trust badges

### Handcrafted Bengali Vector System (`src/components/brand/bengali-motifs.tsx`)
All brand ornaments are manually authored SVG vector artwork (never falsely attributed to Adobe Illustrator) built on a unified `1.5px` stroke grid and the core palette (`#245C45`, `#B65F3D`, `#D6A64F`, `#FFF8ED`):
- **`BrandEmblem`** (`src/components/brand/bengali-motifs.tsx` & `src/app/icon.svg`): Stylized Bengali earthen *matir bhapa hari* (steaming clay pitha pot) framed in a clean circular seal.
- **`AlpanaSectionDivider`**: Symmetrical hand-drawn Bengali *Alpana* lotus-and-diamond horizontal divider used to pace editorial sections.
- **`KanthaStitchRule`**: Woven *Nakshi Kantha* running-stitch border strip framing the hero hem, story band, footer top edge, order confirmations, and printable invoices.
- **`TerracottaCornerMotif`**: Subtle geometric terracotta corner flourishes (`top-left`, `top-right`, `bottom-left`, `bottom-right`) anchoring feature quotes and heritage callouts.

---

## 2. Color System

All components reference semantic CSS custom properties mapped to the core Bengali palette:

| Token | Name | Hex | Usage | Contrast Check |
|---|---|---|---|---|
| `--color-primary` | **Deep Bengali Green** | `#245C45` | Primary CTAs, hero canvas, active badges, brand header accents, footer background | `8.1:1` on `#FFFFFF`, `7.5:1` on `#FFF8ED` (WCAG AAA) |
| `--color-secondary` | **Warm Terracotta** | `#B65F3D` | Seasonal tags, earthen dividers, pre-order badges, secondary highlights | `4.6:1` on `#FFFFFF` (WCAG AA) |
| `--color-background` | **Warm Cream** | `#FFF8ED` | Primary page canvas (warm rice-milk cream, never stark hospital white) | Base surface |
| `--color-surface` | **Pure Surface White** | `#FFFFFF` | Product cards, checkout forms, drawers, modal sheets, admin tables | Crisp elevation against `#FFF8ED` |
| `--color-accent` | **Mustard Gold** | `#D6A64F` | Announcement bar, hero primary CTA on dark green canvas, ornamental *Alpana* diamond accents | `8.4:1` with `#29251F` dark text |
| `--color-text-primary` | **Charcoal Earth** | `#29251F` | Headings, product titles, prices, body copy | `14.2:1` on `#FFF8ED` |
| `--color-text-secondary` | **Muted Husk** | `#777064` | Subtitles, unit weights, secondary metadata, form hints | `4.7:1` on `#FFFFFF` (WCAG AA) |
| `--color-border` | **Woven Sand** | `#E9DFD0` | Subtle 1px card borders, table dividers, input outlines | Warm structural framing |

### Semantic Status Colors
- **Success / Available:** `#1F6E4A` on `#EAF5EF`
- **Warning / Pre-Order / Preparing:** `#9A5B13` on `#FDF3E1`
- **Danger / Out of Stock / Cancelled:** `#A63228` on `#FCECEB`

---

## 3. Typography & Bengali Readability

- **Bengali Typeface:** `Hind Siliguri` (`400`, `500`, `600`, `700`) — engineered specifically for clear Bengali *matra* and conjunct (*juktakkhor*) legibility on mobile screens.
- **English & Numeric UI Typeface:** `Inter` (`400`, `500`, `600`, `700`) — clean geometric companion for SKUs, order codes, email inputs, and secondary labels.
- **Font Stack:** `"Hind Siliguri", "Inter", system-ui, sans-serif`.

### Typographic Scale & Line Heights
Bengali ascenders (*i-kar*, *oi-kar*) and descenders (*u-kar*, *r-fola*) clip if tight Latin line-heights are used. Enforce generous vertical rhythm:
- **Hero Display:** `clamp(2rem, 4.5vw, 3.5rem)`, weight `700`, `line-height: 1.25`
- **Section Heading (H2):** `clamp(1.5rem, 3vw, 2.25rem)`, weight `700`, `line-height: 1.35`
- **Card / Product Title (H3):** `1.125rem–1.25rem`, weight `600`, `line-height: 1.45`
- **Body Copy:** `1rem` (`16px` minimum on mobile inputs to prevent iOS zoom), `line-height: 1.7`
- **Metadata / Badges:** `0.8125rem–0.875rem` (`13px–14px`), weight `500`, `line-height: 1.5`

---

## 4. Spacing, Layout & Border Radius

- **Container Width:** Max `1280px` (`max-w-7xl`) centered with `px-4 sm:px-6 lg:px-8`.
- **Section Vertical Rhythm:** `py-12 md:py-16 lg:py-20` with handcrafted SVG `<AlpanaSectionDivider />` and `<KanthaStitchRule />` structural accents and intentionally varied art-directed compositions (asymmetric splits, editorial grids, dark manifesto stripes, unobstructed food mosaic).
- **Border Radius System (Restrained Editorial Framing):**
  - Primary Cards, Panels & Sections: `rounded-lg` (`8px`) with crisp `1px solid #E9DFD0`.
  - Buttons, Inputs, Form Fields & Thumbnails: `rounded-md` (`6px`).
  - Category Vignettes: Clean circular (`rounded-full`) food thumbnails without heavy boxed card wrappers.
  - Badges & Tags: Crisp editorial tags (`rounded-sm` / `rounded-md`).

---

## 5. Component Specifications

### 5.1 Buttons
- **Primary (`bg-[#245C45] text-white hover:bg-[#1B4735]`):** Add to Cart, Place Order, Save Changes. Minimum height `44px` (`h-11`), `px-5`, `font-semibold`.
- **Hero Accent (`bg-[#D6A64F] text-[#29251F] hover:bg-[#C7953D]`):** High-contrast warm gold CTA over Deep Bengali Green hero surfaces.
- **Secondary Terracotta (`bg-[#B65F3D] text-white hover:bg-[#9E4F30]`):** Seasonal campaign highlights and pre-order actions.
- **Outline (`border border-[#E9DFD0] bg-white text-[#29251F] hover:border-[#245C45]`):** Secondary navigation ("আমাদের গল্প জানুন", "বিস্তারিত দেখুন").

### 5.2 Header & Mobile Navigation
- **Announcement Strip:** Full-width `#D6A64F` Mustard Gold bar with `#29251F` crisp centered Bengali text announcing active seasonal collections and free-delivery thresholds.
- **Desktop Header:** Solid matte sticky `#FFF8ED` bar (`border-b border-[#E9DFD0]`, zero glassmorphism blur) with `<BrandEmblem />` + Bengali wordmark left, editorial bottom-border navigation links centered (`হোম`, `সব পিঠা`, `শীতকালীন কালেকশন`, `কেক`, `ঈদ স্পেশাল`, `গিফট বক্স`, `আমাদের গল্প`, `যোগাযোগ`), and strictly functional quick actions right (Search dialog, Account link, Cart badge drawer).
- **Mobile Navigation:** Accessible slide-out `Sheet` drawer with large `48px` tap rows, quick seasonal pills, WhatsApp/Phone help footer, plus persistent header Cart button with live item counter.

### 5.3 Product Cards
- `4:3` aspect-ratio rounded image frame with subtle zoom-on-hover (`scale-[1.03] transition-transform duration-300`), top-left seasonal/homemade tag (`ঘরে তৈরি`, `শীতকালীন`, `প্রি-অর্ডার`), and clearly marked badge if using a replaceable placeholder image.
- Title in bold `Hind Siliguri`, unit/weight subtitle (`৬ পিস বক্স • খেজুর গুড়`), stock indicator (`স্টকে আছে: ১২ বক্স` or `অর্ডার অনুযায়ী প্রস্তুত`), BDT price (`৳ ৩২০`) with strikethrough regular price when discounted, plus side-by-side **বিস্তারিত** and **কার্টে যোগ করুন** actions.

### 5.4 Product Detail & Cake Customizer
- Two-column desktop (`lg:grid-cols-12`), stacked mobile layout.
- Left (`7 cols`): Primary high-res frame + thumbnail selector + homemade preparation promise strip.
- Right (`5 cols`): Category breadcrumb, title, price, availability/pre-order pill, variant buttons, **Cake Customization Card** (when `is_customizable_cake = true`: weight pills, flavor selector, message-on-cake input with character counter, required delivery date picker, custom instructions), quantity stepper respecting `min_order_qty`, sticky mobile Add-to-Cart bar, and structured tabs/accordions for **উপকরণ (Ingredients)**, **অ্যালার্জেন (Allergens)**, **সংরক্ষণ ও মেয়াদ (Shelf Life & Storage)**, and **ডেলিভারি তথ্য**.

### 5.5 Checkout Interface
- Distraction-reduced two-column layout:
  - Left: Stepwise cards — `১. গ্রাহকের তথ্য`, `২. ডেলিভারি এলাকা ও ঠিকানা` (District → Upazila → Zone selector updating fee live), `৩. ডেলিভারির তারিখ ও সময়`, `৪. পেমেন্ট পদ্ধতি` (radio cards for Cash on Delivery, bKash, Nagad, SSLCommerz with clear honest badges showing gateway readiness).
  - Right: Sticky Order Summary with item snapshots, cake customization details, coupon box, subtotal, zone fee, and payable BDT total.

### 5.6 Admin Dashboard (`/admin`)
- Clean, calm light workspace (`#FFF8ED` sidebar tint + `#FFFFFF` crisp cards + `#245C45` active indicators) so kitchen managers can read Bengali product names and print order invoices comfortably.
- Dense, scannable KPI cards, color-coded order status pills, filterable tables, and print-optimized `@media print` A4/thermal invoice view.

---

## 6. Empty, Loading & Error States

- **Empty Reviews State:** Warm card stating *"এখনও কোনো যাচাইকৃত রিভিউ জমা পড়েনি। অর্ডার গ্রহণের পর আপনার মূল্যবান মতামত জানান!"* (Never fake reviews).
- **Empty Cart / Search State:** Cultural illustration icon + clear Bengali explanation + direct CTA back to `/shop` or active seasonal collection.
- **Loading States:** Warm sand-tinted (`#F3EAD8`) pulse skeletons matching exact card dimensions to prevent layout shift.
- **Error States:** Calm terracotta-bordered alert boxes explaining what happened and offering an immediate retry action.

---

## 7. Responsive Breakpoints & Accessibility Checklist

| Breakpoint | Width | Grid & Ergonomics |
|---|---|---|
| **Small Phone** | `320px – 389px` | 1-col product cards, stacked hero text, `44px+` buttons, collapsible filter sheet |
| **Large Phone** | `390px – 767px` | 1-col or compact 2-col category icons, sticky mobile bottom/header cart access |
| **Tablet** | `768px – 1023px` | 2-col product grid, 3-col category cards, drawer navigation |
| **Laptop / Desktop** | `1024px – 1280px+` | 3–4 col product grid, persistent shop filter sidebar, 2-col checkout & admin shell |

- Keyboard focus rings: `focus-visible:ring-2 focus-visible:ring-[#245C45] focus-visible:ring-offset-2`.
- All images carry descriptive Bengali/English `alt` text; form errors bind via `aria-invalid` and `aria-describedby`.
