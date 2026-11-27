import { PITHA_PHOTOS } from "./pitha-photos";
import crypto from "node:crypto";
import { EXTRA_PITHAS } from "./seed-catalog-extra";
import type {
  AdminUser,
  AuditLog,
  Banner,
  Cart,
  CartItem,
  Category,
  CollectionProduct,
  ContactMessage,
  Coupon,
  CustomerAddress,
  DeliveryCharge,
  DeliveryZone,
  Inventory,
  Order,
  OrderItem,
  Payment,
  Product,
  ProductAvailability,
  ProductImage,
  ProductVariant,
  Profile,
  Review,
  SeasonalCollection,
  SiteSettings,
} from "@/types/domain";

export interface DatabaseState {
  profiles: Profile[];
  admin_users: AdminUser[];
  categories: Category[];
  products: Product[];
  product_variants: ProductVariant[];
  product_images: ProductImage[];
  seasonal_collections: SeasonalCollection[];
  collection_products: CollectionProduct[];
  carts: Cart[];
  cart_items: CartItem[];
  orders: Order[];
  order_items: OrderItem[];
  payments: Payment[];
  delivery_zones: DeliveryZone[];
  delivery_charges: DeliveryCharge[];
  customer_addresses: CustomerAddress[];
  coupons: Coupon[];
  reviews: Review[];
  inventory: Inventory[];
  product_availability: ProductAvailability[];
  site_settings: SiteSettings;
  banners: Banner[];
  contact_messages: ContactMessage[];
  audit_logs: AuditLog[];
  newsletter_subscribers: Array<{ email: string; created_at: string }>;
}

/**
 * Generates a unique per-user 16-byte cryptographic salt + scrypt digest ("saltHex:hashHex").
 */
export function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordSync(password: string, storedHash?: string): boolean {
  if (!storedHash) return false;
  if (storedHash.includes(":")) {
    const [salt, expectedHex] = storedHash.split(":");
    if (!salt || !expectedHex) return false;
    const computedHex = crypto.scryptSync(password, salt, 32).toString("hex");
    const a = Buffer.from(computedHex, "hex");
    const b = Buffer.from(expectedHex, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  // Backward compatibility for legacy single-salt hashes
  const computed = crypto
    .scryptSync(password, "ghoroa-pithaghor-v1", 32)
    .toString("hex");
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Which Bengali season(s) each starter product belongs to (empty = year-round). */
export const SEED_SEASONS: Record<string, string[]> = {
  "prod-bhapa-pitha": ["hemonto", "sheet"],
  "prod-patishapta": ["sheet", "hemonto"],
  "prod-dudh-chitoi": ["sheet", "hemonto"],
  "prod-puli-pitha": ["sheet", "hemonto"],
  "prod-nakshi-pitha": ["sheet"],
  "prod-winter-box": ["sheet"],
  "prod-jhuri-pakan": ["borsha"],
  "prod-nabanna-dala": ["hemonto", "grishma"],
};

/** Which occasions each starter product suits. */
export const SEED_OCCASIONS: Record<string, string[]> = {
  "prod-eid-gift-box": ["eid", "family_event"],
  "prod-nakshi-pitha": ["wedding", "poush_sankranti"],
  "prod-beni-jhuri": ["wedding"],
  "prod-nabanna-dala": ["boishakh", "nabanna"],
  "prod-winter-box": ["poush_sankranti", "family_event"],
  "prod-bhapa-pitha": ["poush_sankranti"],
  "prod-patishapta": ["poush_sankranti"],
  "prod-custom-cake": ["birthday", "wedding"],
  "prod-tea-cake": ["birthday", "family_event"],
};

export function createInitialSeedState(): DatabaseState {
  const now = "2026-11-27T00:00:00.000Z";
  const adminEmail =
    process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@ghoroapithaghor.bd";
  const adminPassword =
    process.env.BOOTSTRAP_ADMIN_PASSWORD || "ChangeMeInProduction!2026";

  const adminProfileId = "00000000-0000-4000-8000-000000000001";

  const categories: Category[] = [
    {
      id: "cat-winter-pitha",
      slug: "winter-pitha",
      name_bn: "শীতকালীন পিঠা",
      name_en: "Winter Pitha",
      description_bn:
        "নতুন আতপ চালের গুঁড়া, যশোরের খাঁটি পাটালি ও ঝোলা খেজুর গুড় এবং তাজা নারিকেলে তৈরি কুয়াশাভেজা শীতের ঐতিহ্যবাহী পিঠা।",
      description_en:
        "Steamed and jaggery-soaked Bangladeshi winter pithas made fresh to order.",
      banner_url: "/images/banners/seasonal-winter.jpg",
      image_url: "/images/products/bhapa-pitha.jpg",
      sort_order: 1,
      is_active: true,
      is_featured: true,
      seo_title: "শীতকালীন পিঠা — ভাপা, পাটিসাপটা ও দুধ চিতই",
      seo_description:
        "ঘরে তৈরি গরম ভাপা পিঠা, ক্ষীরসা পাটিসাপটা, দুধ চিতই ও পুলি পিঠা অনলাইনে অর্ডার করুন।",
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-traditional-pitha",
      slug: "traditional-pitha",
      name_bn: "ঐতিহ্যবাহী পিঠা",
      name_en: "Traditional Pitha",
      description_bn:
        "খেজুর কাঁটায় হাতে খোদাই করা নকশি পিঠা, বেনি পিঠা, ঝুরি পিঠা ও চিরায়ত গ্রামবাংলার পিঠাপুলি।",
      description_en:
        "Hand-carved Nakshi pitha, braided Beni pitha, and classic village rice delicacies.",
      banner_url: "/images/story-clay-stove.jpg",
      image_url: "/images/products/nakshi-pitha.jpg",
      sort_order: 2,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-year-round-pitha",
      slug: "year-round-pitha",
      name_bn: "সারা বছরের পিঠা",
      name_en: "Summer & Year-Round Pitha",
      description_bn:
        "বছরের যেকোনো সময় বিকেলের চায়ের আড্ডা, মেহমানদারি ও ঘরোয়া নাস্তার জন্য মচমচে ও নরম পিঠা।",
      description_en:
        "Freshly prepared homemade pithas available year-round for tea time and guests.",
      banner_url: "/images/hero-bengali-kitchen.jpg",
      image_url: "/images/products/teler-pakan-pitha.jpg",
      sort_order: 3,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-eid-special",
      slug: "eid-special",
      name_bn: "ঈদ স্পেশাল",
      name_en: "Eid Special",
      description_bn:
        "ঈদুল ফিতর ও ঈদুল আজহার পারিবারিক দাওয়াত ও প্রিয়জনকে উপহার পাঠানোর জন্য বিশেষ পিঠা ও মিষ্টান্ন ডালা।",
      description_en:
        "Eid-ul-Fitr and Eid-ul-Adha family platters and pre-order gift boxes.",
      banner_url: "/images/products/gift-box.jpg",
      image_url: "/images/products/gift-box.jpg",
      sort_order: 4,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-festival-specials",
      slug: "festival-specials",
      name_bn: "উৎসব স্পেশাল",
      name_en: "Festival Specials",
      description_bn:
        "পহেলা বৈশাখ, নবান্ন উৎসব, গায়ে হলুদ ও পারিবারিক অনুষ্ঠানের ঐতিহ্যবাহী পিঠার ডালা ও কম্বো।",
      description_en:
        "Pohela Boishakh, Nabanna harvest festival, wedding and gaye holud platters.",
      banner_url: "/images/banners/seasonal-winter.jpg",
      image_url: "/images/products/puli-pitha.jpg",
      sort_order: 5,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-homemade-cakes",
      slug: "homemade-cakes",
      name_bn: "ঘরে তৈরি কেক",
      name_en: "Homemade Cakes",
      description_bn:
        "কোনো কৃত্রিম প্রিজারভেটিভ বা মার্জারিন ছাড়াই খাঁটি মাখন, তাজা ডিম ও বেলজিয়ান কোকোতে ঘরে বেক করা জন্মদিন ও টি-কেক।",
      description_en:
        "Preservative-free homemade Chocolate, Vanilla, Red Velvet, Black Forest, Tea Cakes, and Cupcakes.",
      banner_url: "/images/products/homemade-cake.jpg",
      image_url: "/images/products/homemade-cake.jpg",
      sort_order: 6,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cat-special-packages",
      slug: "special-packages",
      name_bn: "স্পেশাল প্যাকেজ",
      name_en: "Special Packages",
      description_bn:
        "ফ্যামিলি পিঠা বক্স, শীতকালীন স্পেশাল বক্স, ঈদ গিফট বক্স ও কাস্টম পার্টি কম্বো প্যাকেজ।",
      description_en:
        "Assorted Family Pitha Boxes, Winter Combos, and Traditional Bengali Gift Boxes.",
      banner_url: "/images/products/gift-box.jpg",
      image_url: "/images/products/gift-box.jpg",
      sort_order: 7,
      is_active: true,
      is_featured: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const rawProducts: Array<{
    product: Omit<Product, "seasons" | "occasions" | "story_bn">;
    variants: ProductVariant[];
    image: string;
    stock: number;
    availability?: Partial<ProductAvailability>;
    collections: string[];
  }> = [
    {
      product: {
        id: "prod-bhapa-pitha",
        category_id: "cat-winter-pitha",
        slug: "khejur-gurer-bhapa-pitha",
        sku: "GP-WP-001",
        name_bn: "খেজুর গুড়ের ভাপা পিঠা",
        name_en: "Khejur Gurer Bhapa Pitha",
        short_description_bn:
          "নতুন আতপ চালের গুঁড়া, যশোরের খাঁটি পাটালি খেজুর গুড় ও তাজা কোরানো নারিকেলে ভাপে তৈরি নরম ভাপা পিঠা।",
        description_bn:
          "কুয়াশাভেজা শীতের সকাল কিংবা সন্ধ্যা—বাঙালির সবচেয়ে প্রিয় ভাপা পিঠা। অর্ডার নিশ্চিত হওয়ার পর আমাদের ঘরোয়া রান্নাঘরে তাজা ভাঙানো আতপ চালের গুঁড়া চেলে, ভেতরে ও ওপরে ভরপুর পাটালি খেজুর গুড় আর কোরানো নারিকেল দিয়ে পাতলা সুতি কাপড়ে ভাপে তৈরি করা হয়। ফুড-গ্রেড ইনসুলেটেড বক্সে গরম অবস্থায় ডেলিভারি করা হয়। (নমুনা ডেমো মূল্য — অ্যাডমিন প্যানেল থেকে পরিবর্তনযোগ্য)",
        description_en:
          "Steamed rice cake layered with pure Jessore date palm jaggery and freshly grated coconut.",
        base_price: 320,
        discount_price: 290,
        unit_label: "৬ পিস বক্স",
        weight_grams: 480,
        min_order_qty: 1,
        max_order_qty: 15,
        prep_time_hours: 3,
        advance_notice_hours: 3,
        ingredients_bn: [
          "নতুন আতপ চালের গুঁড়া",
          "খাঁটি খেজুরের পাটালি গুড়",
          "তাজা কোরানো নারিকেল",
          "সামান্য লবণ",
        ],
        allergens: ["নারিকেল (Coconut)"],
        shelf_life_text: "কক্ষ তাপমাত্রায় ১২ ঘণ্টা, ফ্রিজে ২ দিন",
        storage_instructions:
          "বায়ুরোধী পাত্রে ফ্রিজে রাখুন; খাওয়ার আগে ৩–৪ মিনিট ভাপে বা ওভেনে হালকা গরম করে নিন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["শীতকালীন", "ঘরে তৈরি", "খেজুর গুড়", "বেস্টসেলার"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-bhapa-6",
          product_id: "prod-bhapa-pitha",
          sku: "GP-WP-001-6",
          label_bn: "৬ পিস রেগুলার বক্স",
          label_en: "6 Pcs Regular Box",
          weight_grams: 480,
          price: 320,
          discount_price: 290,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-bhapa-12",
          product_id: "prod-bhapa-pitha",
          sku: "GP-WP-001-12",
          label_bn: "১২ পিস ফ্যামিলি বক্স",
          label_en: "12 Pcs Family Box",
          weight_grams: 960,
          price: 600,
          discount_price: 550,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
      ],
      image: "/images/products/bhapa-pitha.jpg",
      stock: 28,
      availability: {
        mode: "SEASONAL",
        available_from: "2026-10-15",
        available_until: "2027-02-28",
      },
      collections: ["winter-pitha-festival", "nabanna-utsab"],
    },
    {
      product: {
        id: "prod-patishapta",
        category_id: "cat-winter-pitha",
        slug: "kheersha-patishapta-pitha",
        sku: "GP-WP-002",
        name_bn: "ক্ষীরসা পাটিসাপটা পিঠা",
        name_en: "Kheersha Patishapta Pitha",
        short_description_bn:
          "খাঁটি গরুর দুধের ঘন ক্ষীরসা, নারিকেল ও খেজুর গুড়ের সুগন্ধি পুর ভরা মোলায়েম পাটিসাপটা পিঠা।",
        description_bn:
          "ঘণ্টার পর ঘণ্টা খাঁটি গরুর দুধ জাল দিয়ে তৈরি ঘন ক্ষীরসায় সবুজ এলাচের সুবাস আর খেজুর গুড়ের মিশেল—সেই মোলায়েম পুর পাতলা চালের রুটিতে যত্নে মুড়িয়ে বানানো হয় আমাদের ক্ষীরসা পাটিসাপটা। অতিরিক্ত চিনিমুক্ত ও শতভাগ ঘরোয়া।",
        description_en:
          "Delicate rice-flour crepes rolled around slow-cooked milk kheersha, coconut, and date jaggery.",
        base_price: 380,
        discount_price: 350,
        unit_label: "৬ পিস বক্স",
        weight_grams: 520,
        min_order_qty: 1,
        max_order_qty: 15,
        prep_time_hours: 4,
        advance_notice_hours: 4,
        ingredients_bn: [
          "আতপ চালের গুঁড়া",
          "খাঁটি গরুর দুধের ক্ষীরসা",
          "খেজুর গুড়",
          "কোরানো নারিকেল",
          "সবুজ এলাচ ও খাঁটি ঘি",
        ],
        allergens: ["দুধ ও দুগ্ধজাত (Dairy)", "নারিকেল (Coconut)"],
        shelf_life_text: "কক্ষ তাপমাত্রায় ১০ ঘণ্টা, ফ্রিজে ৩ দিন",
        storage_instructions:
          "ফ্রিজে এয়ারটাইট বক্সে সংরক্ষণ করুন; খাওয়ার আগে হালকা কুসুম গরম করলে স্বাদ আরও জমে ওঠে।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["শীতকালীন", "ক্ষীরসা স্পেশাল", "বেস্টসেলার"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-pati-6",
          product_id: "prod-patishapta",
          sku: "GP-WP-002-6",
          label_bn: "৬ পিস বক্স",
          label_en: "6 Pcs Box",
          weight_grams: 520,
          price: 380,
          discount_price: 350,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-pati-12",
          product_id: "prod-patishapta",
          sku: "GP-WP-002-12",
          label_bn: "১২ পিস ডালা বক্স",
          label_en: "12 Pcs Platter Box",
          weight_grams: 1040,
          price: 720,
          discount_price: 670,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
      ],
      image: "/images/products/patishapta-pitha.jpg",
      stock: 22,
      availability: { mode: "YEAR_ROUND" },
      collections: ["winter-pitha-festival", "eid-special", "special-occasions"],
    },
    {
      product: {
        id: "prod-dudh-chitoi",
        category_id: "cat-winter-pitha",
        slug: "khejur-gurer-dudh-chitoi",
        sku: "GP-WP-003",
        name_bn: "খেজুর গুড়ের দুধ চিতই",
        name_en: "Dudh Chitoi in Date Jaggery Milk",
        short_description_bn:
          "মাটির খোলায় ভাজা অসংখ্য ছিদ্রযুক্ত ফুলকো চিতই পিঠা ঘন দুধ ও ঝোলা খেজুর গুড়ের রসে ভেজানো।",
        description_bn:
          "ঐতিহ্যবাহী মাটির ছাঁচে ভাজা তুলতুলে নরম চিতই পিঠা সারা রাত এলাচ, তেজপাতা ও খাঁটি ঝোলা খেজুর গুড় মেশানো ঘন গরুর দুধে ভিজিয়ে প্রস্তুত করা হয়। প্রতিটি পিঠার ভেতরে রস ঢুকে মুখে দিলেই মিলিয়ে যায়।",
        description_en:
          "Earthen-pan porous Chitoi pithas steeped in cardamom-infused milk and liquid date palm jaggery.",
        base_price: 420,
        discount_price: null,
        unit_label: "৬ পিস (রসসহ ১ লিটার বক্স)",
        weight_grams: 1000,
        min_order_qty: 1,
        max_order_qty: 10,
        prep_time_hours: 6,
        advance_notice_hours: 6,
        ingredients_bn: [
          "নতুন আতপ চাল",
          "খাঁটি গরুর দুধ",
          "ঝোলা খেজুর গুড়",
          "এলাচ ও তেজপাতা",
          "কোরানো নারিকেল",
        ],
        allergens: ["দুধ ও দুগ্ধজাত (Dairy)", "নারিকেল (Coconut)"],
        shelf_life_text: "ফ্রিজে ২ দিন",
        storage_instructions:
          "ডেলিভারি পাওয়ার সাথে সাথেই ফ্রিজে রাখুন। ঠান্ডা বা হালকা কুসুম গরম উভয়ভাবেই দারুণ সুস্বাদু।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["শীতকালীন", "রসালো পিঠা", "ঘরে তৈরি"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-dudh-6",
          product_id: "prod-dudh-chitoi",
          sku: "GP-WP-003-6",
          label_bn: "৬ পিস বক্স (রসসহ ১ লিটার)",
          label_en: "6 Pcs Tub with Milk Syrup",
          weight_grams: 1000,
          price: 420,
          discount_price: null,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
      ],
      image: "/images/products/dudh-chitoi.jpg",
      stock: 16,
      availability: {
        mode: "SEASONAL",
        available_from: "2026-10-15",
        available_until: "2027-02-28",
      },
      collections: ["winter-pitha-festival"],
    },
    {
      product: {
        id: "prod-puli-pitha",
        category_id: "cat-winter-pitha",
        slug: "narikel-vapa-o-bhaja-puli-pitha",
        sku: "GP-WP-004",
        name_bn: "নারিকেল ও গুড়ের পুলি পিঠা",
        name_en: "Coconut & Jaggery Puli Pitha",
        short_description_bn:
          "ভাজা সাদা তিল, কোরানো নারিকেল ও খেজুর গুড়ের পুর ভরা হাতে মুড়ানো ঐতিহ্যবাহী পুলি পিঠা।",
        description_bn:
          "সিদ্ধ চালের আটার নরম কাইয়ে লালচে করে পাক দেওয়া নারিকেল, ভাজা সাদা তিল আর খেজুর গুড়ের পুর ভরে নিপুণ হাতে বোনা চন্দ্রাকৃতি পুলি পিঠা। নরম ভাপা পুলি অথবা মচমচে ভাজা পুলি—দুইভাবেই অর্ডার করা যায়।",
        description_en:
          "Crescent rice dumplings stuffed with caramelized coconut, roasted sesame, and jaggery.",
        base_price: 300,
        discount_price: null,
        unit_label: "৮ পিস বক্স",
        weight_grams: 450,
        min_order_qty: 1,
        max_order_qty: 15,
        prep_time_hours: 4,
        advance_notice_hours: 4,
        ingredients_bn: [
          "চালের গুঁড়া",
          "তাজা নারিকেল",
          "খেজুর গুড়",
          "ভাজা সাদা তিল",
          "এলাচ গুঁড়া",
        ],
        allergens: ["নারিকেল (Coconut)", "তিল (Sesame)"],
        shelf_life_text: "ভাপা পুলি: ২৪ ঘণ্টা, ভাজা পুলি: ৩ দিন",
        storage_instructions: "শুষ্ক ও ঠান্ডা স্থানে এয়ারটাইট বক্সে সংরক্ষণ করুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["শীতকালীন", "ঐতিহ্যবাহী", "ঘরে তৈরি"],
        is_featured: false,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-puli-steamed",
          product_id: "prod-puli-pitha",
          sku: "GP-WP-004-ST",
          label_bn: "নরম ভাপা পুলি (৮ পিস)",
          label_en: "Steamed Puli (8 Pcs)",
          weight_grams: 450,
          price: 300,
          discount_price: null,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-puli-fried",
          product_id: "prod-puli-pitha",
          sku: "GP-WP-004-FR",
          label_bn: "মচমচে ভাজা পুলি (৮ পিস)",
          label_en: "Crispy Fried Puli (8 Pcs)",
          weight_grams: 450,
          price: 320,
          discount_price: null,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
      ],
      image: "/images/products/puli-pitha.jpg",
      stock: 20,
      availability: { mode: "YEAR_ROUND" },
      collections: ["winter-pitha-festival", "nabanna-utsab", "pohela-boishakh"],
    },
    {
      product: {
        id: "prod-nakshi-pitha",
        category_id: "cat-traditional-pitha",
        slug: "grambanglar-nakshi-pitha",
        sku: "GP-TP-001",
        name_bn: "গ্রামবাংলার ঐতিহ্যবাহী নকশি পিঠা",
        name_en: "Traditional Hand-Carved Nakshi Pitha",
        short_description_bn:
          "খেজুর কাঁটায় হাতে খোদাই করা ফুল ও লতাপাতার কারুকার্যময় মচমচে নকশি পিঠা, খাঁটি গুড়ের শিরায় মোড়ানো।",
        description_bn:
          "নরসিংদী ও ময়মনসিংহের চিরচেনা লোকশিল্পের স্বাদ। প্রতিটি নকশি পিঠা খেজুর কাঁটা ও বাঁশের শলাকা দিয়ে হাতে নকশা করে ডুবো তেলে মচমচে ভেজে খাঁটি গুড়ের শিরায় ডুবানো হয়। দীর্ঘস্থায়ী হওয়ায় এয়ারটাইট প্যাকিংয়ে সারা বাংলাদেশে কুরিয়ার করা সম্ভব।",
        description_en:
          "Intricately hand-carved floral rice cakes crisped and glazed in jaggery syrup.",
        base_price: 450,
        discount_price: 420,
        unit_label: "৫০০ গ্রাম বক্স (৮–৯ পিস)",
        weight_grams: 500,
        min_order_qty: 1,
        max_order_qty: 20,
        prep_time_hours: 8,
        advance_notice_hours: 12,
        ingredients_bn: [
          "আতপ চালের গুঁড়া",
          "খাঁটি খেজুর ও আখের গুড়",
          "উন্নত সয়াবিন তেল ও সামান্য ঘি",
        ],
        allergens: ["ঘি/দুগ্ধজাত সামান্য (Trace Dairy)"],
        shelf_life_text: "এয়ারটাইট জারে ১৫–২০ দিন মচমচে থাকে",
        storage_instructions:
          "আর্দ্রতামুক্ত কাঁচ বা টিনের মুখবন্ধ বয়ামে কক্ষ তাপমাত্রায় সংরক্ষণ করুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["ঐতিহ্যবাহী", "সারা দেশে ডেলিভারি", "বেস্টসেলার"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-nakshi-500",
          product_id: "prod-nakshi-pitha",
          sku: "GP-TP-001-500",
          label_bn: "৫০০ গ্রাম বক্স",
          label_en: "500g Box",
          weight_grams: 500,
          price: 450,
          discount_price: 420,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-nakshi-1000",
          product_id: "prod-nakshi-pitha",
          sku: "GP-TP-001-1000",
          label_bn: "১ কেজি উপহার টিন",
          label_en: "1 Kg Gift Tin",
          weight_grams: 1000,
          price: 860,
          discount_price: 790,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
      ],
      image: "/images/products/nakshi-pitha.jpg",
      stock: 4, // Low-stock alert demo
      availability: { mode: "YEAR_ROUND" },
      collections: ["pohela-boishakh", "eid-special", "special-occasions"],
    },
    {
      product: {
        id: "prod-beni-jhuri",
        category_id: "cat-traditional-pitha",
        slug: "beni-o-jhuri-pakan-pitha",
        sku: "GP-TP-002",
        name_bn: "ঐতিহ্যবাহী বেনি ও ঝুরি পাকান পিঠা",
        name_en: "Braided Beni & Crisp Jhuri Pakan Pitha",
        short_description_bn:
          "হাতে বেণি করে বোনা মচমচে বেনি পিঠা ও কুড়মুড়ে ঝুরি পাকান—বিকেলের চায়ের সাথে কিংবা দূরের আত্মীয়ের উপহারে অনন্য।",
        description_bn:
          "গ্রামবাংলার বহু পুরোনো ঐতিহ্য বেনি পিঠা ও ঝুরি পাকান। চালের আটার কাইয়ে মিহি সুবাসিত মসলা দিয়ে হাতে বেণি করে সোনালি করে ভাজা হয় এবং হালকা গুড়ের শিরায় মোড়ানো হয়। সারা দেশে কুরিয়ারে পাঠানোর উপযোগী।",
        description_en:
          "Traditional hand-braided Beni pitha and crisp Jhuri Pakan ideal for gifting nationwide.",
        base_price: 390,
        discount_price: 360,
        unit_label: "৫০০ গ্রাম এয়ারটাইট জার",
        weight_grams: 500,
        min_order_qty: 1,
        max_order_qty: 15,
        prep_time_hours: 6,
        advance_notice_hours: 8,
        ingredients_bn: [
          "আতপ চালের গুঁড়া",
          "খেজুর গুড় ও সামান্য চিনি",
          "এলাচ ও মৌরি",
          "খাঁটি তেল",
        ],
        allergens: ["কোনো প্রধান অ্যালার্জেন নেই (রান্নাঘরে বাদাম/দুধের সংস্পর্শ থাকতে পারে)"],
        shelf_life_text: "কক্ষ তাপমাত্রায় ১২–১৫ দিন",
        storage_instructions: "আর্দ্রতা এড়িয়ে মুখবন্ধ বয়ামে সংরক্ষণ করুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["ঐতিহ্যবাহী", "সারা দেশে ডেলিভারি", "সারা বছর"],
        is_featured: false,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [],
      image: "/images/products/teler-pakan-pitha.jpg",
      stock: 18,
      availability: { mode: "YEAR_ROUND" },
      collections: ["pohela-boishakh", "eid-special"],
    },
    {
      product: {
        id: "prod-jhuri-pakan",
        category_id: "cat-year-round-pitha",
        slug: "mochmoche-teler-o-pakan-pitha",
        sku: "GP-YR-001",
        name_bn: "তেলের পিঠা (পোয়া পিঠা) ও পাকান কম্বো",
        name_en: "Teler Pitha & Pakan Pitha Box",
        short_description_bn:
          "খেজুর গুড় ও চালের গুঁড়ায় তৈরি নরম ফুলকো তেলের পিঠা ও মচমচে পাকান পিঠা।",
        description_bn:
          "বর্ষার বিকেলে বা অতিথি আপ্যায়নে গরম চায়ের সাথে ফুলকো তেলের পিঠা (পোয়া পিঠা) ও কালোজিরা-মৌরির সুবাসে ভরা পাকান পিঠা। সারা বছর অর্ডার অনুযায়ী তাজা ভেজে পাঠানো হয়।",
        description_en:
          "Puffed jaggery Teler Pitha and spiced Pakan Pitha fried fresh to order all year round.",
        base_price: 280,
        discount_price: null,
        unit_label: "৮ পিস বক্স",
        weight_grams: 450,
        min_order_qty: 1,
        max_order_qty: 15,
        prep_time_hours: 3,
        advance_notice_hours: 3,
        ingredients_bn: [
          "আতপ চালের গুঁড়া",
          "গমের আটা সামান্য",
          "খেজুর ও আখের গুড়",
          "কালোজিরা ও মৌরি",
        ],
        allergens: ["গ্লুটেন (Gluten)"],
        shelf_life_text: "কক্ষ তাপমাত্রায় ৩ দিন",
        storage_instructions: "মুখবন্ধ পাত্রে শুকনো স্থানে রাখুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["সারা বছর", "ঘরে তৈরি"],
        is_featured: false,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [],
      image: "/images/pitha/mochmoche-teler-o-pakan-pitha.jpg",
      stock: 25,
      availability: { mode: "YEAR_ROUND" },
      collections: ["pohela-boishakh", "nabanna-utsab"],
    },
    {
      product: {
        id: "prod-custom-cake",
        category_id: "cat-homemade-cakes",
        slug: "customized-homemade-celebration-cake",
        sku: "GP-CK-001",
        name_bn: "কাস্টমাইজড হোমমেড বার্থডে ও সেলিব্রেশন কেক",
        name_en: "Customized Homemade Celebration Cake",
        short_description_bn:
          "জন্মদিন, বিবাহবার্ষিকী বা পারিবারিক আয়োজনের জন্য আপনার পছন্দের ফ্লেভার, ওজন ও বার্তাসহ ঘরে বেক করা কেক।",
        description_bn:
          "বাণিজ্যিক বেকারির কৃত্রিম প্রিজারভেটিভ বা ভারী মার্জারিন নয়—আমাদের প্রতিটি কেক খাঁটি মাখন, ফার্মের তাজা ডিম, বেলজিয়ান কোকো ও ফ্রেশ হুইপড ক্রিম দিয়ে শুধুমাত্র আপনার অর্ডারের জন্য ঘরে বেক করা হয়। কেকের ওপর প্রিয়জনের নাম বা শুভেচ্ছা বার্তা লিখে অর্ডার করুন।",
        description_en:
          "Made-to-order preservative-free homemade cake with customizable weight, flavor, and celebration message.",
        base_price: 950,
        discount_price: null,
        unit_label: "হাফ কেজি থেকে শুরু",
        weight_grams: 500,
        min_order_qty: 1,
        max_order_qty: 5,
        prep_time_hours: 12,
        advance_notice_hours: 12,
        ingredients_bn: [
          "উন্নত মানের ময়দা",
          "খাঁটি মাখন (Pure Butter)",
          "তাজা ডিম",
          "ফ্রেশ ক্রিম ও প্রিমিয়াম কোকো/ভ্যানিলা এক্সট্র্যাক্ট",
        ],
        allergens: [
          "ডিম (Eggs)",
          "দুধ ও মাখন (Dairy)",
          "গ্লুটেন/ময়দা (Gluten)",
        ],
        shelf_life_text: "ফ্রিজে ৩–৪ দিন",
        storage_instructions:
          "কেক বক্সসহ ফ্রিজে সংরক্ষণ করুন; কাটার ১৫ মিনিট আগে বের করে রাখলে সবচেয়ে নরম স্বাদ পাওয়া যায়।",
        is_customizable_cake: true,
        available_flavors: [
          "চকলেট ফাজ (Chocolate Fudge)",
          "ক্লাসিক ভ্যানিলা বেরি (Classic Vanilla)",
          "রেড ভেলভেট ক্রিম চিজ (Red Velvet)",
          "ব্ল্যাক ফরেস্ট (Black Forest)",
          "খেজুর গুড় ও বাদাম স্পেশাল (Nolen Gur Nut)",
        ],
        tags: ["কাস্টম কেক", "প্রিজারভেটিভমুক্ত", "অর্ডার অনুযায়ী প্রস্তুত", "বেস্টসেলার"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-cake-500",
          product_id: "prod-custom-cake",
          sku: "GP-CK-001-500",
          label_bn: "হাফ কেজি (৫০০ গ্রাম)",
          label_en: "0.5 Kg (1 Pound+)",
          weight_grams: 500,
          price: 950,
          discount_price: null,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-cake-1000",
          product_id: "prod-custom-cake",
          sku: "GP-CK-001-1000",
          label_bn: "১ কেজি (পরিবার সাইজ)",
          label_en: "1.0 Kg Family Cake",
          weight_grams: 1000,
          price: 1750,
          discount_price: 1650,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
        {
          id: "var-cake-1500",
          product_id: "prod-custom-cake",
          sku: "GP-CK-001-1500",
          label_bn: "১.৫ কেজি (পার্টি সাইজ)",
          label_en: "1.5 Kg Party Cake",
          weight_grams: 1500,
          price: 2550,
          discount_price: 2400,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 3,
          created_at: now,
        },
      ],
      image: "/images/products/homemade-cake.jpg",
      stock: 12,
      availability: { mode: "YEAR_ROUND" },
      collections: ["special-occasions", "eid-special"],
    },
    {
      product: {
        id: "prod-tea-cake",
        category_id: "cat-homemade-cakes",
        slug: "classic-butter-pound-tea-cake",
        sku: "GP-CK-002",
        name_bn: "ঘরোয়া বাটার পাউন্ড টি-কেক ও কাপকেক",
        name_en: "Homemade Butter Pound Tea Cake & Cupcakes",
        short_description_bn:
          "বিকেলের দুধ-চায়ের সাথে খাওয়ার জন্য নরম ও সুগন্ধি খাঁটি বাটার পাউন্ড কেক এবং ভ্যানিলা কাপকেক।",
        description_bn:
          "সকালের নাস্তা, শিশুদের টিফিন কিংবা বিকেলের চায়ের আড্ডার জন্য হালকা মিষ্টি, নরম ও মোলায়েম খাঁটি বাটার পাউন্ড কেক ও বাটারক্রিম কাপকেক। কোনো কৃত্রিম এসেন্স বা প্রিজারভেটিভ নেই।",
        description_en:
          "Moist pure-butter pound loaf and soft homemade cupcakes baked fresh without preservatives.",
        base_price: 420,
        discount_price: 390,
        unit_label: "৪৫০ গ্রাম লোফ / ৬টি কাপকেক",
        weight_grams: 450,
        min_order_qty: 1,
        max_order_qty: 10,
        prep_time_hours: 5,
        advance_notice_hours: 4,
        ingredients_bn: ["ময়দা", "খাঁটি মাখন", "ডিম", "চিনি", "ভ্যানিলা ও দুধ"],
        allergens: ["ডিম (Eggs)", "দুধ ও মাখন (Dairy)", "গ্লুটেন (Gluten)"],
        shelf_life_text: "কক্ষ তাপমাত্রায় ৪ দিন, ফ্রিজে ৭ দিন",
        storage_instructions: "স্লাইস করার পর এয়ারটাইট কন্টেইনারে রাখুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["ঘরে তৈরি কেক", "টি-টাইম", "শিশুদের টিফিন"],
        is_featured: false,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: "var-teacake-loaf",
          product_id: "prod-tea-cake",
          sku: "GP-CK-002-LOAF",
          label_bn: "বাটার পাউন্ড টি-কেক (৪৫০ গ্রাম লোফ)",
          label_en: "Butter Pound Loaf (450g)",
          weight_grams: 450,
          price: 420,
          discount_price: 390,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
        {
          id: "var-cupcake-6",
          product_id: "prod-tea-cake",
          sku: "GP-CK-002-CUP6",
          label_bn: "হোমমেড কাপকেক বক্স (৬ পিস)",
          label_en: "Assorted Homemade Cupcakes (6 Pcs)",
          weight_grams: 480,
          price: 480,
          discount_price: 450,
          stock_override: null,
          is_default: false,
          is_active: true,
          sort_order: 2,
          created_at: now,
        },
      ],
      image: "/images/products/tea-cake.jpg",
      stock: 14,
      availability: { mode: "YEAR_ROUND" },
      collections: ["special-occasions"],
    },
    {
      product: {
        id: "prod-winter-box",
        category_id: "cat-special-packages",
        slug: "winter-special-family-pitha-box",
        sku: "GP-PK-001",
        name_bn: "শীতকালীন ফ্যামিলি পিঠা উৎসব বক্স (২০ পিস)",
        name_en: "Winter Special Family Pitha Box (20 Pcs)",
        short_description_bn:
          "ভাপা পিঠা, ক্ষীরসা পাটিসাপটা, নারিকেল পুলি ও নকশি পিঠার সমন্বয়ে সাজানো পারিবারিক উপহার বক্স।",
        description_bn:
          "এক বক্সেই গ্রামবাংলার সেরা চার পদের পিঠা: ৫টি খেজুর গুড়ের ভাপা পিঠা, ৫টি ক্ষীরসা পাটিসাপটা, ৬টি নারিকেল পুলি পিঠা এবং ৪টি মচমচে নকশি পিঠা। প্রিয়জনের বাসায় বেড়াতে যাওয়া বা পারিবারিক আড্ডার জন্য আদর্শ।",
        description_en:
          "Assorted 20-piece family box with Bhapa, Kheersha Patishapta, Coconut Puli, and Nakshi Pitha.",
        base_price: 1180,
        discount_price: 1050,
        unit_label: "২০ পিস সাজানো বক্স",
        weight_grams: 1550,
        min_order_qty: 1,
        max_order_qty: 10,
        prep_time_hours: 6,
        advance_notice_hours: 6,
        ingredients_bn: [
          "আতপ চালের গুঁড়া",
          "খেজুর গুড়",
          "দুধের ক্ষীরসা",
          "নারিকেল ও তিল",
        ],
        allergens: ["দুধ (Dairy)", "নারিকেল (Coconut)", "তিল (Sesame)"],
        shelf_life_text: "২৪ ঘণ্টা (ফ্রিজে ২ দিন)",
        storage_instructions:
          "ভিন্ন পদের পিঠা আলাদা কম্পার্টমেন্টে রাখা থাকে; ফ্রিজে সংরক্ষণ করুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["ফ্যামিলি কম্বো", "গিফট বক্স", "শীতকালীন", "বেস্টসেলার"],
        is_featured: true,
        is_bestseller: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [],
      image: "/images/products/gift-box.jpg",
      stock: 15,
      availability: { mode: "YEAR_ROUND" },
      collections: ["winter-pitha-festival", "nabanna-utsab", "special-occasions"],
    },
    {
      product: {
        id: "prod-eid-gift-box",
        category_id: "cat-eid-special",
        slug: "eid-shahi-pitha-o-mistanno-dala",
        sku: "GP-ED-001",
        name_bn: "ঈদ শাহী পিঠা ও মিষ্টান্ন গিফট ডালা",
        name_en: "Eid Shahi Pitha & Sweet Gift Box",
        short_description_bn:
          "ঈদের আনন্দ ভাগাভাগি করতে নকশি পিঠা, ক্ষীরসা পাটিসাপটা, বেনি পিঠা ও ঘরোয়া ছানার সন্দেশের প্রিমিয়াম উপহার বক্স।",
        description_bn:
          "প্রিয়জনের বাড়িতে ঈদ উপহার পাঠানোর জন্য ফুড-গ্রেড উৎসব বক্সে সাজানো ২৪ পিস ঐতিহ্যবাহী পিঠা ও ঘরোয়া মিষ্টান্ন। প্রি-অর্ডার সুবিধা চালু রয়েছে।",
        description_en:
          "Festive 24-piece Eid gift box featuring Nakshi Pitha, Patishapta, Beni Pitha, and homemade Shondesh.",
        base_price: 1450,
        discount_price: 1350,
        unit_label: "২৪ পিস গিফট বক্স",
        weight_grams: 1700,
        min_order_qty: 1,
        max_order_qty: 12,
        prep_time_hours: 12,
        advance_notice_hours: 12,
        ingredients_bn: [
          "আতপ চাল",
          "ছানা ও ক্ষীরসা",
          "খেজুর গুড়",
          "পেস্তা ও কাঠবাদাম কুচি",
          "খাঁটি ঘি",
        ],
        allergens: ["দুধ (Dairy)", "বাদাম (Tree Nuts)"],
        shelf_life_text: "ফ্রিজে ৩ দিন",
        storage_instructions: "ঠান্ডা স্থানে বা ফ্রিজে রাখুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["ঈদ স্পেশাল", "প্রি-অর্ডার", "গিফট বক্স"],
        is_featured: true,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [],
      image: "/images/products/gift-box.jpg",
      stock: 18,
      availability: {
        mode: "PRE_ORDER_ONLY",
        preorder_enabled: true,
        preorder_release_date: "2026-11-28",
        preorder_note_bn: "অগ্রিম প্রি-অর্ডারে কমপক্ষে ১ দিন আগে বুকিং নিশ্চিত করুন।",
      },
      collections: ["eid-special", "special-occasions"],
    },
    {
      product: {
        id: "prod-nabanna-dala",
        category_id: "cat-festival-specials",
        slug: "nabanna-o-boishakhi-utsab-dala",
        sku: "GP-FS-001",
        name_bn: "নবান্ন ও বৈশাখী উৎসব পিঠা ডালা (৩০ পিস)",
        name_en: "Nabanna & Boishakh Festival Pitha Platter (30 Pcs)",
        short_description_bn:
          "নবান্ন উৎসব, পহেলা বৈশাখ, গায়ে হলুদ বা অফিস আয়োজনের জন্য ঐতিহ্যবাহী ৩০ পিস পিঠা ডালা।",
        description_bn:
          "পারিবারিক মিলনমেলা, গায়ে হলুদের ডালা বা অফিসের বাংলা উৎসব উদযাপনের জন্য ৫ রকমের ঐতিহ্যবাহী পিঠার (ভাপা, পাটিসাপটা, পুলি, নকশি ও পাকান) ৩০ পিসের সমৃদ্ধ উৎসব ডালা।",
        description_en:
          "30-piece celebratory assortment of five classic Bangladeshi pithas for events and festivals.",
        base_price: 1850,
        discount_price: 1690,
        unit_label: "৩০ পিস উৎসব ডালা",
        weight_grams: 2200,
        min_order_qty: 1,
        max_order_qty: 8,
        prep_time_hours: 16,
        advance_notice_hours: 16,
        ingredients_bn: [
          "নতুন ধানের আতপ চাল",
          "খেজুর গুড়",
          "দুধের ক্ষীরসা",
          "নারিকেল ও তিল",
        ],
        allergens: ["দুধ (Dairy)", "নারিকেল (Coconut)", "তিল (Sesame)"],
        shelf_life_text: "২৪ ঘণ্টা",
        storage_instructions: "পরিবেশনের আগ পর্যন্ত ঠান্ডা স্থানে ঢেকে রাখুন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: ["নবান্ন উৎসব", "পহেলা বৈশাখ", "ইভেন্ট স্পেশাল"],
        is_featured: true,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [],
      image: "/images/pitha/nabanna-o-boishakhi-utsab-dala.jpg",
      stock: 10,
      availability: { mode: "YEAR_ROUND" },
      collections: ["nabanna-utsab", "pohela-boishakh", "special-occasions"],
    },
  ];

  const seasonal_collections: SeasonalCollection[] = [
    {
      id: "col-winter",
      slug: "winter-pitha-festival",
      title_bn: "শীতকালীন পিঠা উৎসব",
      title_en: "Winter Pitha Festival",
      subtitle_bn: "কুয়াশাভেজা সকালে গরম ভাপা, দুধ চিতই ও ক্ষীরসা পাটিসাপটার স্বাদ",
      description_bn:
        "শীতের শুরুতেই যশোর ও ফরিদপুরের খাঁটি খেজুর গুড় আর নতুন আতপ চালের গুঁড়ায় আমাদের ঘরোয়া রান্নাঘরে চলছে শীতকালীন পিঠা উৎসব।",
      banner_url: "/images/banners/seasonal-winter.jpg",
      badge_text: "চলমান মৌসুমী আয়োজন",
      starts_at: "2026-10-15T00:00:00.000Z",
      ends_at: "2027-02-28T23:59:59.000Z",
      is_active: true,
      is_featured_home: true,
      sort_order: 1,
      created_at: now,
      updated_at: now,
    },
    {
      id: "col-eid",
      slug: "eid-special",
      title_bn: "ঈদ স্পেশাল আয়োজন",
      title_en: "Eid Special Collection",
      subtitle_bn: "ঈদের সকালের মেহমানদারি ও প্রিয়জনকে উপহারের রাজকীয় ডালা",
      description_bn:
        "ঈদুল ফিতর ও ঈদুল আজহায় পরিবারের সবার মুখ মিষ্টি করতে আমাদের প্রি-অর্ডার গিফট বক্স, ক্ষীরসা পাটিসাপটা ও কাস্টম কেক কালেকশন।",
      banner_url: "/images/products/gift-box.jpg",
      badge_text: "প্রি-অর্ডার চালু",
      starts_at: null,
      ends_at: null,
      is_active: true,
      is_featured_home: true,
      sort_order: 2,
      created_at: now,
      updated_at: now,
    },
    {
      id: "col-nabanna",
      slug: "nabanna-utsab",
      title_bn: "নবান্ন উৎসব কালেকশন",
      title_en: "Nabanna Harvest Collection",
      subtitle_bn: "নতুন ধানের গন্ধে গ্রামবাংলার চিরচেনা পিঠাপুলির উৎসব",
      description_bn:
        "অগ্রহায়ণের নতুন চালের গুঁড়া ও তাজা নারিকেলে তৈরি নবান্নের বিশেষ পিঠা সম্ভার।",
      banner_url: "/images/story-clay-stove.jpg",
      badge_text: "অগ্রহায়ণ স্পেশাল",
      starts_at: null,
      ends_at: null,
      is_active: true,
      is_featured_home: true,
      sort_order: 3,
      created_at: now,
      updated_at: now,
    },
    {
      id: "col-boishakh",
      slug: "pohela-boishakh",
      title_bn: "পহেলা বৈশাখ আয়োজন",
      title_en: "Pohela Boishakh Collection",
      subtitle_bn: "বর্ষবরণের আপ্যায়নে নকশি পিঠা, পুলি ও ঐতিহ্যবাহী মিষ্টান্ন",
      description_bn:
        "বাংলা নববর্ষে ঘরোয়া ও পারিবারিক উপহারের জন্য ঐতিহ্যবাহী পিঠা ডালা।",
      banner_url: "/images/products/nakshi-pitha.jpg",
      badge_text: "বৈশাখী ঐতিহ্য",
      starts_at: null,
      ends_at: null,
      is_active: true,
      is_featured_home: false,
      sort_order: 4,
      created_at: now,
      updated_at: now,
    },
    {
      id: "col-occasions",
      slug: "special-occasions",
      title_bn: "পারিবারিক অনুষ্ঠান ও গায়ে হলুদ",
      title_en: "Special Occasions & Events",
      subtitle_bn: "জন্মদিন, গায়ে হলুদ, বিয়ে ও পারিবারিক দাওয়াতের কাস্টম অর্ডার",
      description_bn:
        "গায়ে হলুদের নকশি ডালা থেকে শুরু করে জন্মদিনের প্রিজারভেটিভমুক্ত কাস্টম কেক—সবই তৈরি হয় ঘরের যত্নে।",
      banner_url: "/images/products/homemade-cake.jpg",
      badge_text: "ইভেন্ট ও গিফট",
      starts_at: null,
      ends_at: null,
      is_active: true,
      is_featured_home: false,
      sort_order: 5,
      created_at: now,
      updated_at: now,
    },
  ];

  // Extended six-season catalog (src/lib/seed-catalog-extra.ts)
  const extraTags = new Map<string, { seasons: string[]; occasions: string[] }>();
  EXTRA_PITHAS.forEach((x, i) => {
    const id = `prod-x-${x.key}`;
    extraTags.set(id, { seasons: x.seasons, occasions: x.occasions ?? [] });
    rawProducts.push({
      product: {
        id,
        category_id: x.category,
        slug: x.key,
        sku: `GP-X-${String(i + 1).padStart(3, "0")}`,
        name_bn: x.name_bn,
        name_en: x.name_en,
        short_description_bn: x.short_bn,
        description_bn: `${x.short_bn} অর্ডার নিশ্চিত হওয়ার পর আমাদের ঘরোয়া রান্নাঘরে তাজা তৈরি করা হয়। (নমুনা ডেমো মূল্য ও ছবি — অ্যাডমিন প্যানেল থেকে পরিবর্তনযোগ্য)`,
        description_en: x.name_en,
        base_price: x.price,
        discount_price: null,
        unit_label: x.unit,
        weight_grams: null,
        min_order_qty: 1,
        max_order_qty: 20,
        prep_time_hours: 4,
        advance_notice_hours: 6,
        ingredients_bn: x.ingredients,
        allergens: x.allergens ?? [],
        shelf_life_text: x.shelf ?? "কক্ষ তাপমাত্রায় ১২ ঘণ্টা, ফ্রিজে ২ দিন",
        storage_instructions: "বায়ুরোধী পাত্রে রাখুন; খাওয়ার আগে হালকা গরম করে নিন।",
        is_customizable_cake: false,
        available_flavors: [],
        tags: x.tags ?? ["ঘরে তৈরি", ...(x.strict ? ["শুধু মৌসুমে"] : [])],
        is_featured: false,
        is_bestseller: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      variants: [
        {
          id: `var-x-${x.key}`,
          product_id: id,
          sku: `GP-X-${String(i + 1).padStart(3, "0")}-1`,
          label_bn: x.unit,
          label_en: x.unit,
          weight_grams: null,
          price: x.price,
          discount_price: null,
          stock_override: null,
          is_default: true,
          is_active: true,
          sort_order: 1,
          created_at: now,
        },
      ],
      // Real photo of this pitha (Wikimedia Commons, credited on /about) when we
      // have one; otherwise the closest sample photo until the kitchen's own shot.
      image: PITHA_PHOTOS[x.key] ? `/images/pitha/${x.key}.jpg` : x.image,
      stock: 25,
      // Fruit-bound pitha (আম, কাঁঠাল, তাল): orderable only during its own seasons.
      availability: x.strict ? { mode: "SEASONAL" } : undefined,
      collections: [],
    });
  });

  const products: Product[] = [];
  const product_variants: ProductVariant[] = [];
  const product_images: ProductImage[] = [];
  const inventory: Inventory[] = [];
  const product_availability: ProductAvailability[] = [];
  const collection_products: CollectionProduct[] = [];

  const slugToColId = new Map(seasonal_collections.map((c) => [c.slug, c.id]));

  rawProducts.forEach((entry, idx) => {
    products.push({
      ...entry.product,
      story_bn: "", // written by the admin (Admin → Products → পিঠার গল্প)
      seasons: SEED_SEASONS[entry.product.id] ?? extraTags.get(entry.product.id)?.seasons ?? [],
      occasions:
        SEED_OCCASIONS[entry.product.id] ?? extraTags.get(entry.product.id)?.occasions ?? [],
    });
    entry.variants.forEach((v) => product_variants.push(v));
    product_images.push({
      id: `img-${entry.product.id}-1`,
      product_id: entry.product.id,
      url: entry.image,
      alt_bn: `${entry.product.name_bn} — ঘরোয়া পিঠাঘর`,
      alt_en: entry.product.name_en,
      is_primary: true,
      is_placeholder: true, // Transparently marked as demo sample image until real kitchen photo uploaded
      sort_order: 1,
      created_at: now,
    });
    inventory.push({
      product_id: entry.product.id,
      stock_qty: entry.stock,
      reserved_qty: 0,
      low_stock_threshold: 5,
      daily_batch_limit: 30,
      track_inventory: true,
      updated_at: now,
    });
    product_availability.push({
      product_id: entry.product.id,
      mode: entry.availability?.mode ?? "YEAR_ROUND",
      available_from: entry.availability?.available_from ?? null,
      available_until: entry.availability?.available_until ?? null,
      preorder_enabled: entry.availability?.preorder_enabled ?? false,
      preorder_release_date: entry.availability?.preorder_release_date ?? null,
      preorder_note_bn: entry.availability?.preorder_note_bn ?? null,
      available_days_of_week: [0, 1, 2, 3, 4, 5, 6],
      updated_at: now,
    });
    entry.collections.forEach((colSlug) => {
      const colId = slugToColId.get(colSlug);
      if (colId) {
        collection_products.push({
          collection_id: colId,
          product_id: entry.product.id,
          sort_order: idx + 1,
        });
      }
    });
  });

  const delivery_zones: DeliveryZone[] = [
    {
      id: "zone-dhaka-central",
      name_bn: "ঢাকা সিটি সেন্ট্রাল (ধানমন্ডি, গুলশান, বনানী, রমনা, তেজগাঁও)",
      name_en: "Dhaka Metro Central",
      district: "ঢাকা (Dhaka)",
      upazila: "ঢাকা সিটি দক্ষিণ ও মধ্য",
      areas: [
        "ধানমন্ডি",
        "গুলশান",
        "বনানী",
        "কলাবাগান",
        "রমনা",
        "নিউমার্কেট",
        "তেজগাঁও",
        "বাড্ডা",
        "রামপুরা",
      ],
      estimated_hours: "৩–৫ ঘণ্টা (হোম ডেলিভারি)",
      allow_cod: true,
      allow_perishable: true,
      available_slots: [
        "সকাল ৯:০০ – দুপুর ১:০০",
        "দুপুর ২:০০ – সন্ধ্যা ৬:০০",
        "সন্ধ্যা ৬:০০ – রাত ৯:৩০",
      ],
      is_active: true,
      created_at: now,
    },
    {
      id: "zone-dhaka-north-west",
      name_bn: "ঢাকা উত্তর ও পশ্চিম (উত্তরা, মিরপুর, মোহাম্মদপুর, বসুন্ধরা)",
      name_en: "Dhaka Metro North & West",
      district: "ঢাকা (Dhaka)",
      upazila: "ঢাকা সিটি উত্তর",
      areas: [
        "উত্তরা",
        "মিরপুর",
        "মোহাম্মদপুর",
        "বসুন্ধরা",
        "খিলক্ষেত",
        "শ্যামলী",
        "আগারগাঁও",
      ],
      estimated_hours: "৪–৬ ঘণ্টা (হোম ডেলিভারি)",
      allow_cod: true,
      allow_perishable: true,
      available_slots: [
        "সকাল ১০:০০ – দুপুর ২:০০",
        "বিকাল ৩:০০ – সন্ধ্যা ৭:০০",
        "সন্ধ্যা ৭:০০ – রাত ৯:৩০",
      ],
      is_active: true,
      created_at: now,
    },
    {
      id: "zone-dhaka-suburbs",
      name_bn: "ঢাকা শহরতলী (সাভার, কেরানীগঞ্জ, নারায়ণগঞ্জ, গাজীপুর সদর)",
      name_en: "Greater Dhaka Suburbs",
      district: "ঢাকা ও পার্শ্ববর্তী",
      upazila: "সাভার / নারায়ণগঞ্জ / গাজীপুর",
      areas: [
        "সাভার",
        "কেরানীগঞ্জ",
        "নারায়ণগঞ্জ সদর",
        "টঙ্গী",
        "গাজীপুর চৌরাস্তা",
      ],
      estimated_hours: "৬–১২ ঘণ্টা",
      allow_cod: true,
      allow_perishable: true,
      available_slots: ["দুপুর ১২:০০ – সন্ধ্যা ৬:০০", "বিকাল ৪:০০ – রাত ৯:০০"],
      is_active: true,
      created_at: now,
    },
    {
      id: "zone-outside-dhaka",
      name_bn: "ঢাকার বাইরে কুরিয়ার (শুধু শুকনো পিঠা: নকশি ও বেনি পিঠা)",
      name_en: "Outside Dhaka Courier (Dry Pitha Only)",
      district: "সারা বাংলাদেশ (Outside Dhaka)",
      upazila: "জেলা সদর কুরিয়ার",
      areas: [
        "চট্টগ্রাম",
        "সিলেট",
        "রাজশাহী",
        "খুলনা",
        "বরিশাল",
        "রংপুর",
        "ময়মনসিংহ",
        "কুমিল্লা",
      ],
      estimated_hours: "২৪–৪৮ ঘণ্টা (কুরিয়ার সার্ভিস)",
      allow_cod: true,
      allow_perishable: false,
      available_slots: ["কুরিয়ার ডেলিভারি (সকাল ১০টা – সন্ধ্যা ৭টা)"],
      is_active: true,
      created_at: now,
    },
  ];

  const delivery_charges: DeliveryCharge[] = [
    {
      id: "chg-1",
      zone_id: "zone-dhaka-central",
      base_charge: 70,
      free_delivery_min_order: 1500,
      extra_per_kg: 0,
      is_active: true,
      updated_at: now,
    },
    {
      id: "chg-2",
      zone_id: "zone-dhaka-north-west",
      base_charge: 90,
      free_delivery_min_order: 1800,
      extra_per_kg: 0,
      is_active: true,
      updated_at: now,
    },
    {
      id: "chg-3",
      zone_id: "zone-dhaka-suburbs",
      base_charge: 130,
      free_delivery_min_order: 2500,
      extra_per_kg: 15,
      is_active: true,
      updated_at: now,
    },
    {
      id: "chg-4",
      zone_id: "zone-outside-dhaka",
      base_charge: 150,
      free_delivery_min_order: 3000,
      extra_per_kg: 20,
      is_active: true,
      updated_at: now,
    },
  ];

  const coupons: Coupon[] = [
    {
      id: "cpn-shitkal10",
      code: "SHITKAL10",
      title_bn: "শীতকালীন পিঠা উৎসবে ১০% ছাড় (সর্বোচ্চ ২০০৳)",
      discount_type: "PERCENTAGE",
      discount_value: 10,
      min_order_amount: 600,
      max_discount_amount: 200,
      usage_limit: 500,
      used_count: 0,
      starts_at: "2026-10-01T00:00:00.000Z",
      expires_at: "2027-03-31T23:59:59.000Z",
      is_active: true,
      created_at: now,
    },
    {
      id: "cpn-nabanna100",
      code: "NABANNA100",
      title_bn: "১,২০০৳+ অর্ডারে সরাসরি ১০০৳ ছাড়",
      discount_type: "FIXED",
      discount_value: 100,
      min_order_amount: 1200,
      max_discount_amount: null,
      usage_limit: 200,
      used_count: 0,
      starts_at: null,
      expires_at: "2027-06-30T23:59:59.000Z",
      is_active: true,
      created_at: now,
    },
  ];

  const banners: Banner[] = [
    {
      id: "bnr-hero-1",
      placement: "HERO",
      eyebrow_bn: "শীতকালীন বিশেষ আয়োজন • শতভাগ ঘরোয়া",
      title_bn: "বাংলার পিঠা, ঘরের ভালোবাসায়",
      subtitle_bn:
        "গ্রামবাংলার ঐতিহ্যবাহী পিঠা ও ঘরে তৈরি কেক, এখন আপনার দোরগোড়ায়।",
      cta_label_bn: "পিঠা অর্ডার করুন",
      cta_href: "/shop",
      secondary_cta_label_bn: "আমাদের গল্প জানুন",
      secondary_cta_href: "/about",
      image_url: "/images/hero-bengali-kitchen.jpg",
      is_active: true,
      sort_order: 1,
      created_at: now,
    },
    {
      id: "bnr-gallery-1",
      placement: "GALLERY",
      eyebrow_bn: "ভাপা পিঠা",
      title_bn: "খেজুরের পাটালি গুড় ও তাজা নারিকেলে গরম ভাপা পিঠা",
      subtitle_bn: "প্রতিদিন সকালে তাজা চালের গুঁড়ায় প্রস্তুত",
      cta_label_bn: "দেখুন",
      cta_href: "/product/khejur-gurer-bhapa-pitha",
      image_url: "/images/products/bhapa-pitha.jpg",
      is_active: true,
      sort_order: 1,
      created_at: now,
    },
    {
      id: "bnr-gallery-2",
      placement: "GALLERY",
      eyebrow_bn: "ক্ষীরসা পাটিসাপটা",
      title_bn: "ঘন দুধের ক্ষীরসায় মোড়ানো মোলায়েম পাটিসাপটা",
      subtitle_bn: "অর্ডার পাওয়ার পর তাজা তৈরি",
      cta_label_bn: "দেখুন",
      cta_href: "/product/kheersha-patishapta-pitha",
      image_url: "/images/products/patishapta-pitha.jpg",
      is_active: true,
      sort_order: 2,
      created_at: now,
    },
    {
      id: "bnr-gallery-3",
      placement: "GALLERY",
      eyebrow_bn: "নকশি পিঠা",
      title_bn: "হাতে খোদাই করা মচমচে ঐতিহ্যবাহী নকশি পিঠা",
      subtitle_bn: "সারা বাংলাদেশে কুরিয়ারযোগ্য",
      cta_label_bn: "দেখুন",
      cta_href: "/product/grambanglar-nakshi-pitha",
      image_url: "/images/products/nakshi-pitha.jpg",
      is_active: true,
      sort_order: 3,
      created_at: now,
    },
    {
      id: "bnr-gallery-4",
      placement: "GALLERY",
      eyebrow_bn: "হোমমেড কেক",
      title_bn: "প্রিজারভেটিভমুক্ত খাঁটি মাখনের জন্মদিন ও টি-কেক",
      subtitle_bn: "কাস্টম বার্তা ও ফ্লেভারে অর্ডারযোগ্য",
      cta_label_bn: "দেখুন",
      cta_href: "/product/customized-homemade-celebration-cake",
      image_url: "/images/products/homemade-cake.jpg",
      is_active: true,
      sort_order: 4,
      created_at: now,
    },
  ];

  const site_settings: SiteSettings = {
    business_name_bn: "ঘরোয়া পিঠাঘর",
    business_name_en: "Ghoroa Pithaghor",
    tagline_bn: "বাংলার পিঠা, ঘরের ভালোবাসায়",
    logo_text_bn: "ঘরোয়া পিঠাঘর",
    phone: "01700-000000 (ডেমো নম্বর)",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801700000000",
    email: "hello@ghoroapithaghor.bd",
    address_bn:
      "হোম কিচেন — ঢাকা, বাংলাদেশ",
    business_hours_bn: "প্রতিদিন সকাল ৮:৩০ মিনিট – রাত ৯:৩০ মিনিট",
    facebook_url: "https://facebook.com",
    instagram_url: "https://instagram.com",
    announcement_bn:
      "শীতকালীন খেজুর গুড়ের ভাপা ও ক্ষীরসা পাটিসাপটা পিঠার অর্ডার চলছে • ঢাকা সেন্ট্রালে ১,৫০০৳+ অর্ডারে ফ্রি ডেলিভারি!",
    announcement_active: true,
    currency: "BDT",
    default_language: "bn",
    default_prep_hours: 4,
    enable_cod: true,
    enable_bkash: true,
    enable_nagad: true,
    enable_sslcommerz: true,
    story_headline_bn: "মাটির চুলার উষ্ণতা ও মায়ের হাতের খাঁটি স্বাদ",
    story_excerpt_bn:
      "আমাদের প্রতিটি পিঠা ও কেক তৈরি হয় নিজস্ব পারিবারিক রান্নাঘরে—কোনো কারখানার মেশিনে নয়। ঢেঁকিছাঁটা ও তাজা ভাঙানো আতপ চাল, যশোরের খাঁটি খেজুর গুড় এবং প্রিজারভেটিভমুক্ত উপকরণে আমরা ধরে রেখেছি আবহমান বাংলার ঘরের স্বাদ।",
    seo_default_title: "ঘরোয়া পিঠাঘর | বাংলার ঐতিহ্যবাহী পিঠা ও ঘরে তৈরি কেক",
    seo_default_description:
      "গ্রামবাংলার ঐতিহ্যবাহী ভাপা পিঠা, ক্ষীরসা পাটিসাপটা, দুধ চিতই, নকশি পিঠা ও প্রিজারভেটিভমুক্ত ঘরে তৈরি কেক অনলাইনে অর্ডার করুন।",
  };

  return {
    profiles: [
      {
        id: adminProfileId,
        full_name: "কিচেন সুপার অ্যাডমিন",
        phone: "01700000000",
        email: adminEmail,
        password_hash: hashPasswordSync(adminPassword),
        preferred_language: "bn",
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    admin_users: [
      {
        id: "adm-001",
        user_id: adminProfileId,
        role: "SUPER_ADMIN",
        is_active: true,
        invited_by: null,
        last_login_at: null,
        created_at: now,
        updated_at: now,
      },
    ],
    categories,
    products,
    product_variants,
    product_images,
    seasonal_collections,
    collection_products,
    carts: [],
    cart_items: [],
    orders: [],
    order_items: [],
    payments: [],
    delivery_zones,
    delivery_charges,
    customer_addresses: [],
    coupons,
    reviews: [], // Strictly empty until real customers submit verified reviews!
    inventory,
    product_availability,
    site_settings,
    banners,
    contact_messages: [],
    audit_logs: [],
    newsletter_subscribers: [],
  };
}
