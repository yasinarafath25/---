import "server-only";
import crypto from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { desc, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { audit_logs as auditLogsTable } from "@/lib/db/schema";
import {
  ALL_TABLES,
  loadTables,
  persistDiff,
  type TableName,
} from "@/lib/db/state-sync";
import {
  hashPasswordSync,
  verifyPasswordSync,
  type DatabaseState,
} from "@/lib/seed-data";
import {
  calculateZoneDeliveryCharge,
  canTransitionOrderStatus,
  evaluateProductOrderability,
  isProductPerishable,
  resolveUnitPrice,
  validateCakeCustomization,
  validateCouponServerSide,
  validateRequestedDeliveryDate,
} from "@/lib/services/ecommerce-engine";
import { generateOrderNumber, normalizeBDPhone, slugify } from "@/lib/utils";
import { getCurrentSeason, seasonOrder, seasonRank } from "@/lib/seasons";
import type {
  AdminDashboardMetrics,
  AdminRole,
  AdminUser,
  AuditLog,
  Banner,
  Category,
  ContactMessage,
  Coupon,
  CustomerAddress,
  DeliveryZoneWithCharge,
  Order,
  OrderItem,
  OrderStatus,
  OrderWithDetails,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductWithDetails,
  Profile,
  Review,
  SeasonalCollection,
  SiteSettings,
} from "@/types/domain";

/*
 * ─── PostgreSQL unit of work ────────────────────────────────────────────────
 * The repository's business rules below are written against an in-memory
 * `DatabaseState`. Each public call runs inside a context that holds exactly
 * the tables that method needs, loaded from PostgreSQL:
 *
 *  - Reads: tables are loaded in parallel, no locks.
 *  - Writes (any method that calls `saveStore`): the call is re-run inside a
 *    transaction holding a global advisory lock, then only changed rows are
 *    written (`persistDiff`). Writes are therefore serialised — stock
 *    deduction, coupon usage and order numbers can never race.
 *  - Which tables a method touches is discovered on its first call (touching
 *    an unloaded table aborts and retries with that table added) and then
 *    remembered for the life of the process.
 */
type UnitOfWork = { state: DatabaseState; dirty: boolean };
const unitOfWork = new AsyncLocalStorage<UnitOfWork>();
const WRITE_LOCK_ID = 7316; // pg_advisory_xact_lock key for this app

class NeedTable extends Error {
  constructor(public table: TableName) {
    super(`table ${table} not loaded`);
  }
}

const TABLE_SET = new Set<string>(ALL_TABLES);

function stateProxy(target: Partial<DatabaseState>): DatabaseState {
  return new Proxy(target as DatabaseState, {
    get(t, prop, receiver) {
      if (typeof prop === "string" && TABLE_SET.has(prop) && !(prop in t)) {
        throw new NeedTable(prop as TableName);
      }
      return Reflect.get(t, prop, receiver);
    },
  });
}

function ensureStoreLoaded(): DatabaseState {
  const uow = unitOfWork.getStore();
  if (!uow) throw new Error("Repository used outside of a unit of work");
  return uow.state;
}

function saveStore(_state: DatabaseState): void {
  void _state;
  const uow = unitOfWork.getStore();
  if (uow) uow.dirty = true;
}

const tablesByMethod = new Map<string, Set<TableName>>();
const writerMethods = new Set<string>();

async function runUnitOfWork(
  name: string,
  fn: (...a: unknown[]) => unknown,
  args: unknown[]
): Promise<unknown> {
  const db = getDb();
  let tables = tablesByMethod.get(name);
  if (!tables) {
    tables = new Set<TableName>();
    tablesByMethod.set(name, tables);
  }

  if (!writerMethods.has(name)) {
    const base = await loadTables(db, tables);
    for (let attempt = 0; attempt <= ALL_TABLES.length; attempt++) {
      const working = structuredClone(base);
      const uow: UnitOfWork = { state: stateProxy(working), dirty: false };
      try {
        const out = unitOfWork.run(uow, () => fn(...args));
        if (!uow.dirty) return out;
        writerMethods.add(name); // it writes: redo inside a locked transaction
        break;
      } catch (err) {
        if (!(err instanceof NeedTable)) throw err;
        tables.add(err.table);
        Object.assign(base, await loadTables(db, [err.table]));
      }
    }
  }

  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${WRITE_LOCK_ID})`);
    const before = await loadTables(tx, tables, true);
    for (let attempt = 0; attempt <= ALL_TABLES.length; attempt++) {
      const working = structuredClone(before);
      const uow: UnitOfWork = { state: stateProxy(working), dirty: false };
      try {
        const out = unitOfWork.run(uow, () => fn(...args));
        if (uow.dirty) await persistDiff(tx, tables, before, working);
        return out;
      } catch (err) {
        if (!(err instanceof NeedTable)) throw err; // rolls the transaction back
        tables.add(err.table);
        Object.assign(before, await loadTables(tx, [err.table], true));
      }
    }
    throw new Error(`Could not resolve tables for ${name}`);
  });
}

function enrichProduct(
  state: DatabaseState,
  product: Product
): ProductWithDetails {
  const category =
    state.categories.find((c) => c.id === product.category_id) ??
    state.categories[0];
  const variants = state.product_variants
    .filter((v) => v.product_id === product.id && v.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
  const images = state.product_images
    .filter((img) => img.product_id === product.id)
    .sort((a, b) => a.sort_order - b.sort_order);
  const inventory = state.inventory.find(
    (inv) => inv.product_id === product.id
  ) ?? {
    product_id: product.id,
    stock_qty: 0,
    reserved_qty: 0,
    low_stock_threshold: 5,
    daily_batch_limit: null,
    track_inventory: true,
    updated_at: product.updated_at,
  };
  const availability = state.product_availability.find(
    (av) => av.product_id === product.id
  ) ?? {
    product_id: product.id,
    mode: "YEAR_ROUND",
    available_from: null,
    available_until: null,
    preorder_enabled: false,
    preorder_release_date: null,
    preorder_note_bn: null,
    available_days_of_week: [0, 1, 2, 3, 4, 5, 6],
    updated_at: product.updated_at,
  };

  const colIds = state.collection_products
    .filter((cp) => cp.product_id === product.id)
    .map((cp) => cp.collection_id);
  const collection_slugs = state.seasonal_collections
    .filter((c) => colIds.includes(c.id))
    .map((c) => c.slug);

  const defaultVariant = variants.find((v) => v.is_default) ?? variants[0];
  const effective_price = resolveUnitPrice(product, defaultVariant);
  const status = evaluateProductOrderability(product, inventory, availability);

  return {
    ...product,
    category,
    variants,
    images:
      images.length > 0
        ? images
        : [
            {
              id: `fallback-${product.id}`,
              product_id: product.id,
              url: "/images/products/bhapa-pitha.jpg",
              alt_bn: product.name_bn,
              alt_en: product.name_en,
              is_primary: true,
              is_placeholder: true,
              sort_order: 1,
              created_at: product.created_at,
            },
          ],
    inventory,
    availability,
    collection_slugs,
    effective_price,
    is_orderable_now: status.orderable,
    orderability_reason_bn: status.reason_bn,
  };
}

function enrichOrder(state: DatabaseState, order: Order): OrderWithDetails {
  return {
    ...order,
    items: state.order_items.filter((i) => i.order_id === order.id),
    payments: state.payments.filter((p) => p.order_id === order.id),
  };
}

type Actor = { userId: string; role: string };

function pushAudit(
  state: DatabaseState,
  actor: Actor,
  action: string,
  entity_type: string,
  entity_id: string,
  metadata: Record<string, unknown> = {}
): void {
  state.audit_logs.unshift({
    id: crypto.randomUUID(),
    actor_user_id: actor.userId,
    actor_role: actor.role,
    action,
    entity_type,
    entity_id,
    metadata,
    ip_address: null,
    created_at: new Date().toISOString(),
  });
}

function stripPassword(p: Profile): Omit<Profile, "password_hash"> {
  const { password_hash: _removed, ...safe } = p;
  void _removed;
  return safe;
}

const RepositoryImpl = {
  getSiteSettings(): SiteSettings {
    return ensureStoreLoaded().site_settings;
  },

  updateSiteSettings(
    patch: Partial<SiteSettings>,
    actor?: { userId: string; role: string }
  ): SiteSettings {
    const state = ensureStoreLoaded();
    state.site_settings = { ...state.site_settings, ...patch };
    if (actor) {
      state.audit_logs.unshift({
        id: crypto.randomUUID(),
        actor_user_id: actor.userId,
        actor_role: actor.role,
        action: "SITE_SETTINGS_UPDATED",
        entity_type: "site_settings",
        entity_id: "general",
        metadata: { updated_keys: Object.keys(patch) },
        ip_address: null,
        created_at: new Date().toISOString(),
      });
    }
    saveStore(state);
    return state.site_settings;
  },

  getBanners(placement?: "HERO" | "PROMO" | "GALLERY", includeInactive = false): Banner[] {
    const state = ensureStoreLoaded();
    return state.banners
      .filter((b) => (includeInactive ? true : b.is_active))
      .filter((b) => (placement ? b.placement === placement : true))
      .sort((a, b) => a.sort_order - b.sort_order);
  },

  upsertBanner(
    banner: Omit<Banner, "id" | "created_at"> & { id?: string },
    actor: { userId: string; role: string }
  ): Banner {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    let saved: Banner;
    if (banner.id) {
      const idx = state.banners.findIndex((b) => b.id === banner.id);
      if (idx >= 0) {
        saved = { ...state.banners[idx], ...banner, id: banner.id };
        state.banners[idx] = saved;
      } else {
        saved = { ...banner, id: banner.id, created_at: now };
        state.banners.push(saved);
      }
    } else {
      saved = { ...banner, id: crypto.randomUUID(), created_at: now };
      state.banners.push(saved);
    }
    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: "BANNER_UPSERTED",
      entity_type: "banners",
      entity_id: saved.id,
      metadata: { title_bn: saved.title_bn, placement: saved.placement },
      ip_address: null,
      created_at: now,
    });
    saveStore(state);
    return saved;
  },

  getCategories(includeInactive = false): Category[] {
    const state = ensureStoreLoaded();
    return state.categories
      .filter((c) => (includeInactive ? true : c.is_active))
      .sort((a, b) => a.sort_order - b.sort_order);
  },

  getCategoryBySlug(slug: string): Category | null {
    const state = ensureStoreLoaded();
    return state.categories.find((c) => c.slug === slug && c.is_active) ?? null;
  },

  upsertCategory(
    input: Partial<Category> & { name_bn: string; name_en: string },
    actor: { userId: string; role: string }
  ): Category {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    const slug = input.slug?.trim() || slugify(input.name_en || input.name_bn);
    let cat: Category;
    if (input.id) {
      const idx = state.categories.findIndex((c) => c.id === input.id);
      if (idx < 0) throw new Error("ক্যাটাগরি পাওয়া যায়নি");
      cat = {
        ...state.categories[idx],
        ...input,
        slug,
        updated_at: now,
      };
      state.categories[idx] = cat;
    } else {
      cat = {
        id: crypto.randomUUID(),
        slug,
        name_bn: input.name_bn,
        name_en: input.name_en,
        description_bn: input.description_bn ?? "",
        description_en: input.description_en ?? "",
        banner_url: input.banner_url ?? "/images/hero-bengali-kitchen.jpg",
        image_url: input.image_url ?? "/images/products/bhapa-pitha.jpg",
        sort_order: input.sort_order ?? state.categories.length + 1,
        is_active: input.is_active ?? true,
        is_featured: input.is_featured ?? true,
        created_at: now,
        updated_at: now,
      };
      state.categories.push(cat);
    }
    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: input.id ? "CATEGORY_UPDATED" : "CATEGORY_CREATED",
      entity_type: "categories",
      entity_id: cat.id,
      metadata: { slug: cat.slug, name_bn: cat.name_bn },
      ip_address: null,
      created_at: now,
    });
    saveStore(state);
    return cat;
  },

  getSeasonalCollections(includeInactive = false): SeasonalCollection[] {
    const state = ensureStoreLoaded();
    return state.seasonal_collections
      .filter((c) => (includeInactive ? true : c.is_active))
      .sort((a, b) => a.sort_order - b.sort_order);
  },

  getCollectionBySlug(slug: string): {
    collection: SeasonalCollection;
    products: ProductWithDetails[];
  } | null {
    const state = ensureStoreLoaded();
    const collection = state.seasonal_collections.find(
      (c) => c.slug === slug && c.is_active
    );
    if (!collection) return null;
    const links = state.collection_products
      .filter((cp) => cp.collection_id === collection.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    const products = links
      .map((l) => state.products.find((p) => p.id === l.product_id && p.is_active))
      .filter((p): p is Product => Boolean(p))
      .map((p) => enrichProduct(state, p));
    return { collection, products };
  },

  getCollectionProductIds(collectionId: string): string[] {
    return ensureStoreLoaded()
      .collection_products.filter((cp) => cp.collection_id === collectionId)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((cp) => cp.product_id);
  },

  upsertSeasonalCollection(
    input: Partial<SeasonalCollection> & {
      title_bn: string;
      title_en: string;
      product_ids?: string[];
    },
    actor: { userId: string; role: string }
  ): SeasonalCollection {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    const slug = input.slug?.trim() || slugify(input.title_en);
    let col: SeasonalCollection;
    if (input.id) {
      const idx = state.seasonal_collections.findIndex((c) => c.id === input.id);
      if (idx < 0) throw new Error("কালেকশন পাওয়া যায়নি");
      const { product_ids: _pids, ...fields } = input;
      void _pids;
      col = {
        ...state.seasonal_collections[idx],
        ...fields,
        slug,
        updated_at: now,
      };
      state.seasonal_collections[idx] = col;
    } else {
      col = {
        id: crypto.randomUUID(),
        slug,
        title_bn: input.title_bn,
        title_en: input.title_en,
        subtitle_bn: input.subtitle_bn ?? "",
        description_bn: input.description_bn ?? "",
        banner_url: input.banner_url ?? "/images/hero-bengali-kitchen.jpg",
        badge_text: input.badge_text ?? "মৌসুমী আয়োজন",
        starts_at: input.starts_at ?? null,
        ends_at: input.ends_at ?? null,
        is_active: input.is_active ?? true,
        is_featured_home: input.is_featured_home ?? true,
        sort_order: input.sort_order ?? state.seasonal_collections.length + 1,
        created_at: now,
        updated_at: now,
      };
      state.seasonal_collections.push(col);
    }

    if (input.product_ids) {
      state.collection_products = state.collection_products.filter(
        (cp) => cp.collection_id !== col.id
      );
      input.product_ids.forEach((pid, idx) => {
        state.collection_products.push({
          collection_id: col.id,
          product_id: pid,
          sort_order: idx + 1,
        });
      });
    }

    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: "SEASONAL_COLLECTION_UPSERTED",
      entity_type: "seasonal_collections",
      entity_id: col.id,
      metadata: { slug: col.slug, title_bn: col.title_bn },
      ip_address: null,
      created_at: now,
    });
    saveStore(state);
    return col;
  },

  queryProducts(filters?: {
    search?: string;
    categorySlug?: string;
    collectionSlug?: string;
    minPrice?: number;
    maxPrice?: number;
    availability?: "all" | "in_stock" | "preorder" | "seasonal";
    featuredOnly?: boolean;
    bestsellerOnly?: boolean;
    includeInactive?: boolean;
    sort?: "featured" | "price_asc" | "price_desc" | "newest";
    /** Only products of this Bengali season (SeasonKey). */
    season?: string;
    /** Only products for this occasion (OccasionKey). */
    occasion?: string;
    page?: number;
    pageSize?: number;
  }): {
    items: ProductWithDetails[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  } {
    const state = ensureStoreLoaded();
    let list = state.products
      .filter((p) => (filters?.includeInactive ? true : p.is_active))
      .map((p) => enrichProduct(state, p));

    if (filters?.categorySlug) {
      list = list.filter((p) => p.category.slug === filters.categorySlug);
    }
    if (filters?.collectionSlug) {
      list = list.filter((p) =>
        p.collection_slugs.includes(filters.collectionSlug!)
      );
    }
    if (filters?.season) {
      list = list.filter((p) => (p.seasons ?? []).includes(filters.season!));
    }
    if (filters?.occasion) {
      list = list.filter((p) => (p.occasions ?? []).includes(filters.occasion!));
    }
    if (filters?.featuredOnly) {
      list = list.filter((p) => p.is_featured);
    }
    if (filters?.bestsellerOnly) {
      list = list.filter((p) => p.is_bestseller);
    }
    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name_bn.toLowerCase().includes(q) ||
          p.name_en.toLowerCase().includes(q) ||
          p.short_description_bn.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.category.name_bn.toLowerCase().includes(q)
      );
    }
    if (filters?.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      list = list.filter((p) => p.effective_price >= filters.minPrice!);
    }
    if (filters?.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      list = list.filter((p) => p.effective_price <= filters.maxPrice!);
    }
    if (filters?.availability === "in_stock") {
      list = list.filter(
        (p) => p.is_orderable_now && p.availability.mode !== "PRE_ORDER_ONLY"
      );
    } else if (filters?.availability === "preorder") {
      list = list.filter(
        (p) =>
          p.availability.mode === "PRE_ORDER_ONLY" ||
          p.availability.preorder_enabled
      );
    } else if (filters?.availability === "seasonal") {
      list = list.filter((p) => p.availability.mode === "SEASONAL");
    }

    const sort = filters?.sort ?? "featured";
    if (sort === "price_asc") {
      list.sort((a, b) => a.effective_price - b.effective_price);
    } else if (sort === "price_desc") {
      list.sort((a, b) => b.effective_price - a.effective_price);
    } else if (sort === "newest") {
      list.sort((a, b) => b.created_at.localeCompare(a.created_at));
    } else {
      // Season-first: current Bengali season → next → … (6 steps) → year-round,
      // then bestsellers/featured within each season.
      const order = seasonOrder(
        getCurrentSeason(new Date(), state.site_settings.season_override)
      );
      list.sort(
        (a, b) =>
          seasonRank(a.seasons, order) - seasonRank(b.seasons, order) ||
          Number(b.is_bestseller) - Number(a.is_bestseller) ||
          Number(b.is_featured) - Number(a.is_featured)
      );
    }

    const page = Math.max(1, filters?.page ?? 1);
    const pageSize = Math.max(1, filters?.pageSize ?? 12);
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return {
      items: list.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    };
  },

  getProductBySlug(slug: string, includeInactive = false): ProductWithDetails | null {
    const state = ensureStoreLoaded();
    const product = state.products.find(
      (p) => p.slug === slug && (includeInactive || p.is_active)
    );
    return product ? enrichProduct(state, product) : null;
  },

  getProductById(id: string): ProductWithDetails | null {
    const state = ensureStoreLoaded();
    const product = state.products.find((p) => p.id === id);
    return product ? enrichProduct(state, product) : null;
  },

  upsertProduct(
    input: {
      id?: string;
      category_id: string;
      slug: string;
      sku: string;
      name_bn: string;
      name_en: string;
      short_description_bn: string;
      description_bn: string;
      description_en?: string;
      story_bn?: string;
      base_price: number;
      discount_price?: number | null;
      unit_label: string;
      weight_grams?: number | null;
      min_order_qty: number;
      max_order_qty: number;
      prep_time_hours: number;
      advance_notice_hours: number;
      ingredients_bn: string[];
      allergens: string[];
      shelf_life_text: string;
      storage_instructions: string;
      is_customizable_cake: boolean;
      available_flavors: string[];
      tags: string[];
      seasons?: string[];
      occasions?: string[];
      is_featured: boolean;
      is_bestseller: boolean;
      is_active: boolean;
      image_url: string;
      is_placeholder_image?: boolean;
      stock_qty: number;
      low_stock_threshold: number;
      availability_mode: "YEAR_ROUND" | "SEASONAL" | "PRE_ORDER_ONLY" | "UNAVAILABLE";
      available_from?: string | null;
      available_until?: string | null;
      preorder_enabled: boolean;
      preorder_release_date?: string | null;
      preorder_note_bn?: string | null;
    },
    actor: { userId: string; role: string }
  ): ProductWithDetails {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    const productId = input.id || crypto.randomUUID();
    const cleanSlug = slugify(input.slug || input.name_en);

    const existingIdx = state.products.findIndex((p) => p.id === productId);
    const prodRecord: Product = {
      id: productId,
      category_id: input.category_id,
      slug: cleanSlug,
      sku: input.sku,
      name_bn: input.name_bn,
      name_en: input.name_en,
      short_description_bn: input.short_description_bn,
      description_bn: input.description_bn,
      description_en: input.description_en ?? "",
      story_bn: input.story_bn ?? "",
      base_price: input.base_price,
      discount_price:
        input.discount_price && input.discount_price > 0
          ? input.discount_price
          : null,
      unit_label: input.unit_label,
      weight_grams: input.weight_grams ?? 500,
      min_order_qty: input.min_order_qty,
      max_order_qty: input.max_order_qty,
      prep_time_hours: input.prep_time_hours,
      advance_notice_hours: input.advance_notice_hours,
      ingredients_bn: input.ingredients_bn,
      allergens: input.allergens,
      shelf_life_text: input.shelf_life_text,
      storage_instructions: input.storage_instructions,
      is_customizable_cake: input.is_customizable_cake,
      available_flavors: input.available_flavors,
      tags: input.tags,
      seasons: input.seasons ?? (existingIdx >= 0 ? state.products[existingIdx].seasons ?? [] : []),
      occasions: input.occasions ?? (existingIdx >= 0 ? state.products[existingIdx].occasions ?? [] : []),
      is_featured: input.is_featured,
      is_bestseller: input.is_bestseller,
      is_active: input.is_active,
      created_at:
        existingIdx >= 0 ? state.products[existingIdx].created_at : now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      state.products[existingIdx] = prodRecord;
    } else {
      state.products.unshift(prodRecord);
    }

    // Update primary image
    const imgIdx = state.product_images.findIndex(
      (i) => i.product_id === productId && i.is_primary
    );
    const imgRecord = {
      id: imgIdx >= 0 ? state.product_images[imgIdx].id : crypto.randomUUID(),
      product_id: productId,
      url: input.image_url,
      alt_bn: input.name_bn,
      alt_en: input.name_en,
      is_primary: true,
      is_placeholder:
        input.is_placeholder_image ??
        input.image_url.startsWith("/images/products/"),
      sort_order: 1,
      created_at: now,
    };
    if (imgIdx >= 0) {
      state.product_images[imgIdx] = imgRecord;
    } else {
      state.product_images.push(imgRecord);
    }

    // Update inventory
    const invIdx = state.inventory.findIndex((i) => i.product_id === productId);
    const invRecord = {
      product_id: productId,
      stock_qty: input.stock_qty,
      reserved_qty: invIdx >= 0 ? state.inventory[invIdx].reserved_qty : 0,
      low_stock_threshold: input.low_stock_threshold,
      daily_batch_limit: 30,
      track_inventory: true,
      updated_at: now,
    };
    if (invIdx >= 0) {
      state.inventory[invIdx] = invRecord;
    } else {
      state.inventory.push(invRecord);
    }

    // Update availability
    const avIdx = state.product_availability.findIndex(
      (a) => a.product_id === productId
    );
    const avRecord = {
      product_id: productId,
      mode: input.availability_mode,
      available_from: input.available_from || null,
      available_until: input.available_until || null,
      preorder_enabled: input.preorder_enabled,
      preorder_release_date: input.preorder_release_date || null,
      preorder_note_bn: input.preorder_note_bn || null,
      available_days_of_week: [0, 1, 2, 3, 4, 5, 6],
      updated_at: now,
    };
    if (avIdx >= 0) {
      state.product_availability[avIdx] = avRecord;
    } else {
      state.product_availability.push(avRecord);
    }

    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: existingIdx >= 0 ? "PRODUCT_UPDATED" : "PRODUCT_CREATED",
      entity_type: "products",
      entity_id: productId,
      metadata: { name_bn: input.name_bn, stock_qty: input.stock_qty },
      ip_address: null,
      created_at: now,
    });

    saveStore(state);
    return enrichProduct(state, prodRecord);
  },

  deleteProduct(productId: string, actor: { userId: string; role: string }): void {
    const state = ensureStoreLoaded();
    const target = state.products.find((p) => p.id === productId);
    if (!target) return;
    state.products = state.products.filter((p) => p.id !== productId);
    state.product_variants = state.product_variants.filter(
      (v) => v.product_id !== productId
    );
    state.product_images = state.product_images.filter(
      (i) => i.product_id !== productId
    );
    state.inventory = state.inventory.filter((i) => i.product_id !== productId);
    state.product_availability = state.product_availability.filter(
      (a) => a.product_id !== productId
    );
    state.collection_products = state.collection_products.filter(
      (cp) => cp.product_id !== productId
    );
    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: "PRODUCT_DELETED",
      entity_type: "products",
      entity_id: productId,
      metadata: { name_bn: target.name_bn },
      ip_address: null,
      created_at: new Date().toISOString(),
    });
    saveStore(state);
  },

  getDeliveryZones(includeInactive = false): DeliveryZoneWithCharge[] {
    const state = ensureStoreLoaded();
    return state.delivery_zones
      .filter((z) => (includeInactive ? true : z.is_active))
      .map((z) => {
        const charge = state.delivery_charges.find(
          (c) => c.zone_id === z.id
        ) ?? {
          id: `chg-${z.id}`,
          zone_id: z.id,
          base_charge: 80,
          free_delivery_min_order: null,
          extra_per_kg: 0,
          is_active: true,
          updated_at: z.created_at,
        };
        return { ...z, charge };
      });
  },

  upsertDeliveryZone(
    input: {
      id?: string;
      name_bn: string;
      name_en: string;
      district: string;
      upazila: string;
      areas: string[];
      estimated_hours: string;
      allow_cod: boolean;
      allow_perishable: boolean;
      is_active: boolean;
      base_charge: number;
      free_delivery_min_order: number | null;
      extra_per_kg?: number;
    },
    actor: { userId: string; role: string }
  ): DeliveryZoneWithCharge {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    const zoneId = input.id || crypto.randomUUID();
    const zIdx = state.delivery_zones.findIndex((z) => z.id === zoneId);
    const zoneRecord = {
      id: zoneId,
      name_bn: input.name_bn,
      name_en: input.name_en,
      district: input.district,
      upazila: input.upazila,
      areas: input.areas,
      estimated_hours: input.estimated_hours,
      allow_cod: input.allow_cod,
      allow_perishable: input.allow_perishable,
      available_slots:
        zIdx >= 0
          ? state.delivery_zones[zIdx].available_slots
          : [
              "সকাল ৯:০০ – দুপুর ১:০০",
              "দুপুর ২:০০ – সন্ধ্যা ৬:০০",
              "সন্ধ্যা ৬:০০ – রাত ৯:৩০",
            ],
      is_active: input.is_active,
      created_at: zIdx >= 0 ? state.delivery_zones[zIdx].created_at : now,
    };
    if (zIdx >= 0) {
      state.delivery_zones[zIdx] = zoneRecord;
    } else {
      state.delivery_zones.push(zoneRecord);
    }

    const cIdx = state.delivery_charges.findIndex((c) => c.zone_id === zoneId);
    const chargeRecord = {
      id: cIdx >= 0 ? state.delivery_charges[cIdx].id : crypto.randomUUID(),
      zone_id: zoneId,
      base_charge: input.base_charge,
      free_delivery_min_order: input.free_delivery_min_order,
      extra_per_kg: input.extra_per_kg ?? 0,
      is_active: input.is_active,
      updated_at: now,
    };
    if (cIdx >= 0) {
      state.delivery_charges[cIdx] = chargeRecord;
    } else {
      state.delivery_charges.push(chargeRecord);
    }

    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: "DELIVERY_ZONE_UPSERTED",
      entity_type: "delivery_zones",
      entity_id: zoneId,
      metadata: { name_bn: input.name_bn, base_charge: input.base_charge },
      ip_address: null,
      created_at: now,
    });
    saveStore(state);
    return { ...zoneRecord, charge: chargeRecord };
  },

  getCoupons(includeInactive = false): Coupon[] {
    const state = ensureStoreLoaded();
    return state.coupons.filter((c) => (includeInactive ? true : c.is_active));
  },

  getCouponByCode(code: string): Coupon | null {
    const state = ensureStoreLoaded();
    const normalized = code.trim().toUpperCase();
    return state.coupons.find((c) => c.code.toUpperCase() === normalized) ?? null;
  },

  upsertCoupon(
    input: Omit<Coupon, "id" | "used_count" | "created_at"> & { id?: string },
    actor: { userId: string; role: string }
  ): Coupon {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    const normalizedCode = input.code.trim().toUpperCase();
    if (
      state.coupons.some(
        (c) => c.code.toUpperCase() === normalizedCode && c.id !== input.id
      )
    ) {
      throw new Error(`"${normalizedCode}" কোডটি ইতিমধ্যে ব্যবহৃত হচ্ছে`);
    }
    let saved: Coupon;
    if (input.id) {
      const idx = state.coupons.findIndex((c) => c.id === input.id);
      if (idx < 0) throw new Error("কুপন পাওয়া যায়নি");
      saved = {
        ...state.coupons[idx],
        ...input,
        code: normalizedCode,
      };
      state.coupons[idx] = saved;
    } else {
      saved = {
        ...input,
        id: crypto.randomUUID(),
        code: normalizedCode,
        used_count: 0,
        created_at: now,
      };
      state.coupons.unshift(saved);
    }
    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: "COUPON_UPSERTED",
      entity_type: "coupons",
      entity_id: saved.id,
      metadata: { code: saved.code, discount_value: saved.discount_value },
      ip_address: null,
      created_at: now,
    });
    saveStore(state);
    return saved;
  },

  /**
   * Atomic Checkout Placement:
   * - Idempotent via idempotency_key
   * - Server-side price, coupon, zone, perishable, MOQ, stock, and lead-time enforcement
   * - Atomically deducts stock and snapshots order items
   */
  placeOrderAtomic(params: {
    idempotency_key: string;
    user_id: string | null;
    customer_name: string;
    customer_phone: string;
    customer_email?: string | null;
    district: string;
    upazila: string;
    area: string;
    delivery_address: string;
    delivery_zone_id: string;
    delivery_instructions?: string | null;
    delivery_date: string;
    delivery_time_slot: string;
    payment_method: PaymentMethod;
    coupon_code?: string | null;
    items: Array<{
      product_id: string;
      variant_id?: string | null;
      quantity: number;
      customization?: Record<string, string | undefined>;
    }>;
  }): { order: OrderWithDetails; isDuplicate: boolean } {
    const state = ensureStoreLoaded();

    // 1. Idempotency Guard
    const existingOrder = state.orders.find(
      (o) => o.idempotency_key === params.idempotency_key
    );
    if (existingOrder) {
      return { order: enrichOrder(state, existingOrder), isDuplicate: true };
    }

    // 2. Delivery Zone Check
    const zone = state.delivery_zones.find(
      (z) => z.id === params.delivery_zone_id
    );
    const charge = state.delivery_charges.find(
      (c) => c.zone_id === params.delivery_zone_id
    );
    if (!zone || !charge) {
      throw new Error("সঠিক ডেলিভারি জোন নির্বাচন করুন");
    }

    if (params.payment_method === "CASH_ON_DELIVERY" && !zone.allow_cod) {
      throw new Error("নির্বাচিত জোনে ক্যাশ অন ডেলিভারি প্রযোজ্য নয়");
    }

    const settings = state.site_settings;
    if (params.payment_method === "CASH_ON_DELIVERY" && !settings.enable_cod) {
      throw new Error("ক্যাশ অন ডেলিভারি সাময়িকভাবে বন্ধ আছে");
    }

    // 3. Validate every item, stock, MOQ, customization, and schedule
    let subtotal = 0;
    let totalWeightGrams = 0;
    let hasPerishableItems = false;

    const preparedItems: Array<{
      product: Product;
      variant: { id: string; label_bn: string } | null;
      inventoryIdx: number;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
      customization: Record<string, string | undefined>;
    }> = [];

    // Aggregate quantities per product_id in case multiple variants/customizations share stock
    const qtyByProduct = new Map<string, number>();

    for (const rawItem of params.items) {
      const product = state.products.find((p) => p.id === rawItem.product_id);
      if (!product) {
        throw new Error("কার্টের একটি পণ্য খুঁজে পাওয়া যায়নি");
      }

      const invIdx = state.inventory.findIndex(
        (i) => i.product_id === product.id
      );
      const inv = state.inventory[invIdx];
      const avail = state.product_availability.find(
        (a) => a.product_id === product.id
      );

      if (!inv || !avail) {
        throw new Error(`"${product.name_bn}" এর স্টক তথ্য পাওয়া যায়নি`);
      }

      const orderability = evaluateProductOrderability(product, inv, avail);
      if (!orderability.orderable) {
        throw new Error(
          `"${product.name_bn}": ${orderability.reason_bn ?? "অর্ডারযোগ্য নয়"}`
        );
      }

      if (rawItem.quantity < product.min_order_qty) {
        throw new Error(
          `"${product.name_bn}" ন্যূনতম ${product.min_order_qty}টি অর্ডার করতে হবে`
        );
      }
      if (rawItem.quantity > product.max_order_qty) {
        throw new Error(
          `"${product.name_bn}" এক অর্ডারে সর্বোচ্চ ${product.max_order_qty}টি নেওয়া যাবে`
        );
      }

      const cumulativeQty =
        (qtyByProduct.get(product.id) ?? 0) + rawItem.quantity;
      qtyByProduct.set(product.id, cumulativeQty);

      if (inv.track_inventory && cumulativeQty > inv.stock_qty) {
        throw new Error(
          `"${product.name_bn}" এর পর্যাপ্ত স্টক নেই (বর্তমানে স্টকে আছে: ${inv.stock_qty})`
        );
      }

      const dateCheck = validateRequestedDeliveryDate({
        deliveryDateISO: params.delivery_date,
        product,
        availability: avail,
      });
      if (!dateCheck.valid) {
        throw new Error(dateCheck.error_bn);
      }

      const cakeCheck = validateCakeCustomization(
        product,
        rawItem.customization
      );
      if (!cakeCheck.valid) {
        throw new Error(cakeCheck.error_bn);
      }

      const variant = rawItem.variant_id
        ? state.product_variants.find(
            (v) =>
              v.id === rawItem.variant_id &&
              v.product_id === product.id &&
              v.is_active
          ) ?? null
        : state.product_variants.find(
            (v) => v.product_id === product.id && v.is_default && v.is_active
          ) ?? null;

      const unitPrice = resolveUnitPrice(product, variant);
      const lineTotal = unitPrice * rawItem.quantity;
      subtotal += lineTotal;

      const itemWeight = variant?.weight_grams ?? product.weight_grams ?? 500;
      totalWeightGrams += itemWeight * rawItem.quantity;

      if (isProductPerishable(product)) {
        hasPerishableItems = true;
      }

      preparedItems.push({
        product,
        variant: variant ? { id: variant.id, label_bn: variant.label_bn } : null,
        inventoryIdx: invIdx,
        unitPrice,
        quantity: rawItem.quantity,
        lineTotal,
        customization: rawItem.customization ?? {},
      });
    }

    // 4. Server-side Coupon Calculation
    let discountAmount = 0;
    let appliedCoupon: Coupon | null = null;
    if (params.coupon_code && params.coupon_code.trim()) {
      const cpn = state.coupons.find(
        (c) =>
          c.code.toUpperCase() === params.coupon_code!.trim().toUpperCase()
      );
      const cpnResult = validateCouponServerSide({
        coupon: cpn,
        subtotal,
      });
      if (!cpnResult.valid) {
        throw new Error(cpnResult.error_bn);
      }
      discountAmount = cpnResult.discountAmount;
      appliedCoupon = cpn ?? null;
    }

    const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);

    // 5. Zone Delivery Calculation
    const deliveryCalc = calculateZoneDeliveryCharge({
      zone,
      charge,
      subtotalAfterDiscount,
      totalWeightGrams,
      hasPerishableItems,
    });
    if (!deliveryCalc.allowed) {
      throw new Error(deliveryCalc.error_bn);
    }

    const totalAmount = subtotalAfterDiscount + deliveryCalc.fee;
    const now = new Date().toISOString();
    const orderId = crypto.randomUUID();
    const orderNumber = generateOrderNumber();

    // 6. Commit Stock Deduction & Coupon Usage Atomically
    for (const [prodId, deductQty] of qtyByProduct.entries()) {
      const inv = state.inventory.find((i) => i.product_id === prodId);
      if (inv && inv.track_inventory) {
        inv.stock_qty -= deductQty;
        inv.updated_at = now;
      }
    }

    if (appliedCoupon) {
      appliedCoupon.used_count += 1;
    }

    const initialPaymentStatus: PaymentStatus =
      params.payment_method === "CASH_ON_DELIVERY" ? "PENDING" : "UNPAID";

    const newOrder: Order = {
      id: orderId,
      order_number: orderNumber,
      idempotency_key: params.idempotency_key,
      user_id: params.user_id,
      customer_name: params.customer_name,
      customer_phone: normalizeBDPhone(params.customer_phone),
      customer_email: params.customer_email || null,
      district: params.district,
      upazila: params.upazila,
      area: params.area,
      delivery_address: params.delivery_address,
      delivery_zone_id: zone.id,
      delivery_zone_name: zone.name_bn,
      delivery_instructions: params.delivery_instructions || null,
      delivery_date: params.delivery_date,
      delivery_time_slot: params.delivery_time_slot,
      order_status: "NEW",
      payment_status: initialPaymentStatus,
      payment_method: params.payment_method,
      subtotal,
      discount_amount: discountAmount,
      coupon_id: appliedCoupon?.id ?? null,
      coupon_code_snapshot: appliedCoupon?.code ?? null,
      delivery_charge: deliveryCalc.fee,
      total_amount: totalAmount,
      status_history: [
        {
          status: "NEW",
          at: now,
          note: "অর্ডার সফলভাবে গৃহীত হয়েছে",
        },
      ],
      admin_notes: null,
      cancelled_reason: null,
      created_at: now,
      updated_at: now,
    };

    const newItems: OrderItem[] = preparedItems.map((pi) => ({
      id: crypto.randomUUID(),
      order_id: orderId,
      product_id: pi.product.id,
      variant_id: pi.variant?.id ?? null,
      product_name_bn_snapshot: pi.product.name_bn,
      product_name_en_snapshot: pi.product.name_en,
      variant_label_snapshot: pi.variant?.label_bn ?? pi.product.unit_label,
      unit_price_snapshot: pi.unitPrice,
      quantity: pi.quantity,
      line_total: pi.lineTotal,
      customization_snapshot: pi.customization,
    }));

    const paymentRecord: Payment = {
      id: crypto.randomUUID(),
      order_id: orderId,
      provider: params.payment_method,
      status: initialPaymentStatus,
      amount: totalAmount,
      currency: "BDT",
      provider_payment_id: null,
      provider_trx_id: null,
      verified_at: null,
      failure_reason: null,
      gateway_summary: {},
      created_at: now,
      updated_at: now,
    };

    state.orders.unshift(newOrder);
    state.order_items.push(...newItems);
    state.payments.push(paymentRecord);

    saveStore(state);
    return { order: enrichOrder(state, newOrder), isDuplicate: false };
  },

  getOrders(filters?: {
    userId?: string;
    status?: OrderStatus | "ALL";
    search?: string;
  }): OrderWithDetails[] {
    const state = ensureStoreLoaded();
    let list = state.orders.slice();
    if (filters?.userId) {
      list = list.filter((o) => o.user_id === filters.userId);
    }
    if (filters?.status && filters.status !== "ALL") {
      list = list.filter((o) => o.order_status === filters.status);
    }
    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer_phone.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q)
      );
    }
    return list
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((o) => enrichOrder(state, o));
  },

  getOrderByNumber(orderNumber: string): OrderWithDetails | null {
    const state = ensureStoreLoaded();
    const found = state.orders.find(
      (o) => o.order_number.toUpperCase() === orderNumber.trim().toUpperCase()
    );
    return found ? enrichOrder(state, found) : null;
  },

  getOrderById(id: string): OrderWithDetails | null {
    const state = ensureStoreLoaded();
    const found = state.orders.find((o) => o.id === id);
    return found ? enrichOrder(state, found) : null;
  },

  trackOrderPublic(orderNumber: string, phone: string): OrderWithDetails | null {
    const state = ensureStoreLoaded();
    const normalizedPhone = normalizeBDPhone(phone);
    const found = state.orders.find(
      (o) =>
        o.order_number.toUpperCase() === orderNumber.trim().toUpperCase() &&
        normalizeBDPhone(o.customer_phone) === normalizedPhone
    );
    return found ? enrichOrder(state, found) : null;
  },

  updateOrderStatus(params: {
    orderId: string;
    nextStatus: OrderStatus;
    paymentStatus?: PaymentStatus;
    note?: string;
    actor: { userId: string; role: string };
  }): OrderWithDetails {
    const state = ensureStoreLoaded();
    const order = state.orders.find((o) => o.id === params.orderId);
    if (!order) throw new Error("অর্ডারটি খুঁজে পাওয়া যায়নি");

    if (
      order.order_status !== params.nextStatus &&
      !canTransitionOrderStatus(order.order_status, params.nextStatus)
    ) {
      throw new Error(
        `${order.order_status} থেকে সরাসরি ${params.nextStatus} স্ট্যাটাসে পরিবর্তন অনুমোদিত নয়`
      );
    }

    const now = new Date().toISOString();
    const wasCancelled = order.order_status === "CANCELLED";

    if (!wasCancelled && params.nextStatus === "CANCELLED") {
      // Restore stock safely
      const items = state.order_items.filter((i) => i.order_id === order.id);
      for (const item of items) {
        if (item.product_id) {
          const inv = state.inventory.find(
            (x) => x.product_id === item.product_id
          );
          if (inv && inv.track_inventory) {
            inv.stock_qty += item.quantity;
            inv.updated_at = now;
          }
        }
      }
      order.cancelled_reason = params.note || "অ্যাডমিন কর্তৃক বাতিলকৃত";
    }

    if (order.order_status !== params.nextStatus) {
      order.order_status = params.nextStatus;
      order.status_history.push({
        status: params.nextStatus,
        at: now,
        note: params.note,
        actor: params.actor.role,
      });
    }

    if (params.paymentStatus) {
      order.payment_status = params.paymentStatus;
      const payment = state.payments.find((p) => p.order_id === order.id);
      if (payment) {
        payment.status = params.paymentStatus;
        if (params.paymentStatus === "PAID" && !payment.verified_at) {
          payment.verified_at = now;
        }
        payment.updated_at = now;
      }
    }

    // Status-change notes live in status_history; admin_notes is edited separately.
    order.updated_at = now;

    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: params.actor.userId,
      actor_role: params.actor.role,
      action: "ORDER_STATUS_UPDATED",
      entity_type: "orders",
      entity_id: order.id,
      metadata: {
        order_number: order.order_number,
        order_status: order.order_status,
        payment_status: order.payment_status,
      },
      ip_address: null,
      created_at: now,
    });

    saveStore(state);
    return enrichOrder(state, order);
  },

  recordGatewayVerification(params: {
    orderId: string;
    provider: PaymentMethod;
    status: PaymentStatus;
    providerPaymentId?: string | null;
    providerTrxId?: string | null;
    failureReason?: string | null;
    summary?: Record<string, string | number | boolean | null>;
  }): OrderWithDetails {
    const state = ensureStoreLoaded();
    const order = state.orders.find((o) => o.id === params.orderId);
    if (!order) throw new Error("Order not found");
    const now = new Date().toISOString();

    order.payment_status = params.status;
    order.updated_at = now;

    const payment = state.payments.find((p) => p.order_id === order.id);
    if (payment) {
      payment.provider = params.provider;
      payment.status = params.status;
      if (params.providerPaymentId) {
        payment.provider_payment_id = params.providerPaymentId;
      }
      if (params.providerTrxId) {
        payment.provider_trx_id = params.providerTrxId;
      }
      if (params.status === "PAID") {
        payment.verified_at = now;
      }
      if (params.failureReason) {
        payment.failure_reason = params.failureReason;
      }
      if (params.summary) {
        payment.gateway_summary = {
          ...payment.gateway_summary,
          ...params.summary,
        };
      }
      payment.updated_at = now;
    }

    saveStore(state);
    return enrichOrder(state, order);
  },

  /* Customer Auth & Profile Methods */
  registerCustomer(input: {
    full_name: string;
    phone: string;
    email: string;
    password: string;
  }): Omit<Profile, "password_hash"> {
    const state = ensureStoreLoaded();
    const email = input.email.trim().toLowerCase();
    const phone = normalizeBDPhone(input.phone);

    if (state.profiles.some((p) => p.email.toLowerCase() === email)) {
      throw new Error("এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে");
    }
    if (state.profiles.some((p) => normalizeBDPhone(p.phone) === phone)) {
      throw new Error("এই মোবাইল নম্বর দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে");
    }

    const now = new Date().toISOString();
    const profile: Profile = {
      id: crypto.randomUUID(),
      full_name: input.full_name.trim(),
      phone,
      email,
      password_hash: hashPasswordSync(input.password),
      preferred_language: "bn",
      is_active: true,
      created_at: now,
      updated_at: now,
    };

    state.profiles.push(profile);
    saveStore(state);
    const { password_hash: _removed, ...safeProfile } = profile;
    void _removed;
    return safeProfile;
  },

  authenticateUser(
    identifier: string,
    password: string
  ): { profile: Omit<Profile, "password_hash">; adminRole: AdminRole | null } | null {
    const state = ensureStoreLoaded();
    const clean = identifier.trim().toLowerCase();
    const normalizedPhone = normalizeBDPhone(identifier);

    const user = state.profiles.find(
      (p) =>
        p.is_active &&
        (p.email.toLowerCase() === clean ||
          normalizeBDPhone(p.phone) === normalizedPhone)
    );
    if (!user || !verifyPasswordSync(password, user.password_hash)) {
      return null;
    }

    const adminRec = state.admin_users.find(
      (a) => a.user_id === user.id && a.is_active
    );
    if (adminRec) {
      adminRec.last_login_at = new Date().toISOString();
      saveStore(state);
    }

    const { password_hash: _removed, ...safeProfile } = user;
    void _removed;
    return { profile: safeProfile, adminRole: adminRec?.role ?? null };
  },

  getProfileById(userId: string): {
    profile: Omit<Profile, "password_hash">;
    adminRole: AdminRole | null;
  } | null {
    const state = ensureStoreLoaded();
    const user = state.profiles.find((p) => p.id === userId && p.is_active);
    if (!user) return null;
    const adminRec = state.admin_users.find(
      (a) => a.user_id === user.id && a.is_active
    );
    const { password_hash: _removed, ...safeProfile } = user;
    void _removed;
    return { profile: safeProfile, adminRole: adminRec?.role ?? null };
  },

  updateProfile(
    userId: string,
    patch: { full_name?: string; phone?: string; preferred_language?: "bn" | "en" }
  ): Omit<Profile, "password_hash"> {
    const state = ensureStoreLoaded();
    const user = state.profiles.find((p) => p.id === userId);
    if (!user) throw new Error("ব্যবহারকারী পাওয়া যায়নি");
    if (patch.full_name) user.full_name = patch.full_name.trim();
    if (patch.phone) user.phone = normalizeBDPhone(patch.phone);
    if (patch.preferred_language)
      user.preferred_language = patch.preferred_language;
    user.updated_at = new Date().toISOString();
    saveStore(state);
    const { password_hash: _removed, ...safe } = user;
    void _removed;
    return safe;
  },

  changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): void {
    const state = ensureStoreLoaded();
    const user = state.profiles.find((p) => p.id === userId);
    if (!user || !verifyPasswordSync(currentPassword, user.password_hash)) {
      throw new Error("বর্তমান পাসওয়ার্ডটি সঠিক নয়");
    }
    user.password_hash = hashPasswordSync(newPassword);
    user.updated_at = new Date().toISOString();
    saveStore(state);
  },

  getCustomerAddresses(userId: string): CustomerAddress[] {
    const state = ensureStoreLoaded();
    return state.customer_addresses.filter((a) => a.user_id === userId);
  },

  addCustomerAddress(
    userId: string,
    input: Omit<CustomerAddress, "id" | "user_id" | "created_at" | "updated_at">
  ): CustomerAddress {
    const state = ensureStoreLoaded();
    const now = new Date().toISOString();
    if (input.is_default) {
      state.customer_addresses.forEach((a) => {
        if (a.user_id === userId) a.is_default = false;
      });
    }
    const addr: CustomerAddress = {
      ...input,
      id: crypto.randomUUID(),
      user_id: userId,
      created_at: now,
      updated_at: now,
    };
    state.customer_addresses.unshift(addr);
    saveStore(state);
    return addr;
  },

  deleteCustomerAddress(userId: string, addressId: string): void {
    const state = ensureStoreLoaded();
    state.customer_addresses = state.customer_addresses.filter(
      (a) => !(a.id === addressId && a.user_id === userId)
    );
    saveStore(state);
  },

  /* Reviews — Only genuine verified reviews! */
  getApprovedReviews(productId?: string): Review[] {
    const state = ensureStoreLoaded();
    return state.reviews
      .filter((r) => r.is_approved)
      .filter((r) => (productId ? r.product_id === productId : true))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getAllReviewsAdmin(): Review[] {
    const state = ensureStoreLoaded();
    return state.reviews
      .slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  submitCustomerReview(params: {
    userId: string;
    reviewerName: string;
    productId: string;
    orderId: string;
    rating: number;
    comment: string;
  }): Review {
    const state = ensureStoreLoaded();
    const order = state.orders.find(
      (o) => o.id === params.orderId && o.user_id === params.userId
    );
    if (!order) {
      throw new Error("শুধুমাত্র প্রকৃত অর্ডারকারী গ্রাহক রিভিউ দিতে পারবেন");
    }
    const purchased = state.order_items.some(
      (oi) => oi.order_id === order.id && oi.product_id === params.productId
    );
    if (!purchased) {
      throw new Error("এই পণ্যটি নির্বাচিত অর্ডারে অন্তর্ভুক্ত ছিল না");
    }
    const duplicate = state.reviews.find(
      (r) => r.order_id === order.id && r.product_id === params.productId
    );
    if (duplicate) {
      throw new Error("এই অর্ডারের জন্য আপনি ইতিমধ্যে রিভিউ প্রদান করেছেন");
    }

    const review: Review = {
      id: crypto.randomUUID(),
      product_id: params.productId,
      order_id: params.orderId,
      user_id: params.userId,
      reviewer_name: params.reviewerName,
      rating: params.rating,
      comment: params.comment,
      is_verified_purchase: true,
      is_approved: order.order_status === "DELIVERED",
      created_at: new Date().toISOString(),
    };
    state.reviews.unshift(review);
    saveStore(state);
    return review;
  },

  moderateReview(
    reviewId: string,
    approve: boolean,
    actor: { userId: string; role: string }
  ): void {
    const state = ensureStoreLoaded();
    const rev = state.reviews.find((r) => r.id === reviewId);
    if (!rev) return;
    rev.is_approved = approve;
    state.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: actor.userId,
      actor_role: actor.role,
      action: approve ? "REVIEW_APPROVED" : "REVIEW_HIDDEN",
      entity_type: "reviews",
      entity_id: reviewId,
      metadata: { rating: rev.rating },
      ip_address: null,
      created_at: new Date().toISOString(),
    });
    saveStore(state);
  },

  /* Contact & Newsletter */
  submitContactMessage(input: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }): ContactMessage {
    const state = ensureStoreLoaded();
    const msg: ContactMessage = {
      id: crypto.randomUUID(),
      name: input.name,
      phone: normalizeBDPhone(input.phone),
      email: input.email || null,
      subject: input.subject,
      message: input.message,
      is_resolved: false,
      created_at: new Date().toISOString(),
    };
    state.contact_messages.unshift(msg);
    saveStore(state);
    return msg;
  },

  getContactMessages(): ContactMessage[] {
    return ensureStoreLoaded().contact_messages;
  },

  resolveContactMessage(
    id: string,
    actor: { userId: string; role: string }
  ): void {
    const state = ensureStoreLoaded();
    const msg = state.contact_messages.find((m) => m.id === id);
    if (!msg) return;
    msg.is_resolved = true;
    msg.resolved_by = actor.userId;
    saveStore(state);
  },

  subscribeNewsletter(email: string): void {
    const state = ensureStoreLoaded();
    const clean = email.trim().toLowerCase();
    if (!state.newsletter_subscribers.some((s) => s.email === clean)) {
      state.newsletter_subscribers.push({
        email: clean,
        created_at: new Date().toISOString(),
      });
      saveStore(state);
    }
  },

  /* Customers & Admin Directory */
  getCustomersAdmin(phoneSearch?: string): Array<{
    profile: Omit<Profile, "password_hash">;
    orders_count: number;
    total_spent: number;
    addresses: CustomerAddress[];
  }> {
    const state = ensureStoreLoaded();
    const adminIds = new Set(state.admin_users.map((a) => a.user_id));
    let customers = state.profiles.filter((p) => !adminIds.has(p.id));
    if (phoneSearch?.trim()) {
      const q = phoneSearch.trim().toLowerCase();
      customers = customers.filter(
        (c) =>
          c.phone.toLowerCase().includes(q) ||
          c.full_name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      );
    }

    return customers.map((c) => {
      const { password_hash: _removed, ...safe } = c;
      void _removed;
      const userOrders = state.orders.filter(
        (o) => o.user_id === c.id && o.order_status !== "CANCELLED"
      );
      return {
        profile: safe,
        orders_count: userOrders.length,
        total_spent: userOrders.reduce((acc, o) => acc + o.total_amount, 0),
        addresses: state.customer_addresses.filter((a) => a.user_id === c.id),
      };
    });
  },

  getAdminUsers(): Array<{ admin: AdminUser; profile: Omit<Profile, "password_hash"> }> {
    const state = ensureStoreLoaded();
    return state.admin_users
      .map((a) => {
        const p = state.profiles.find((x) => x.id === a.user_id);
        if (!p) return null;
        const { password_hash: _removed, ...safe } = p;
        void _removed;
        return { admin: a, profile: safe };
      })
      .filter(
        (x): x is { admin: AdminUser; profile: Omit<Profile, "password_hash"> } =>
          Boolean(x)
      );
  },

  getAuditLogs(limit = 50): AuditLog[] {
    return ensureStoreLoaded().audit_logs.slice(0, limit);
  },

  getAdminDashboardMetrics(): AdminDashboardMetrics {
    const state = ensureStoreLoaded();
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const validOrders = state.orders.filter(
      (o) => o.order_status !== "CANCELLED"
    );

    const total_orders = state.orders.length;
    const todays_orders = state.orders.filter((o) =>
      o.created_at.startsWith(todayPrefix)
    ).length;
    const total_revenue = validOrders.reduce(
      (sum, o) => sum + o.total_amount,
      0
    );
    const pending_orders = state.orders.filter((o) =>
      [
        "NEW",
        "CONFIRMED",
        "PREPARING",
        "READY_FOR_DELIVERY",
        "OUT_FOR_DELIVERY",
      ].includes(o.order_status)
    ).length;
    const completed_orders = state.orders.filter(
      (o) => o.order_status === "DELIVERED"
    ).length;

    const salesMap = new Map<
      string,
      { name_bn: string; units_sold: number; revenue: number }
    >();
    const validOrderIds = new Set(validOrders.map((o) => o.id));
    for (const item of state.order_items) {
      if (!validOrderIds.has(item.order_id)) continue;
      const key = item.product_id || item.product_name_bn_snapshot;
      const cur = salesMap.get(key) ?? {
        name_bn: item.product_name_bn_snapshot,
        units_sold: 0,
        revenue: 0,
      };
      cur.units_sold += item.quantity;
      cur.revenue += item.line_total;
      salesMap.set(key, cur);
    }

    const bestselling_products = Array.from(salesMap.entries())
      .map(([product_id, v]) => ({ product_id, ...v }))
      .sort((a, b) => b.units_sold - a.units_sold)
      .slice(0, 5);

    const recent_orders = state.orders
      .slice(0, 8)
      .map((o) => enrichOrder(state, o));

    const low_stock_products = state.products
      .map((p) => enrichProduct(state, p))
      .filter(
        (p) =>
          p.inventory.track_inventory &&
          p.inventory.stock_qty <= p.inventory.low_stock_threshold
      )
      .sort((a, b) => a.inventory.stock_qty - b.inventory.stock_qty);

    return {
      total_orders,
      todays_orders,
      total_revenue,
      pending_orders,
      completed_orders,
      bestselling_products,
      recent_orders,
      low_stock_products,
    };
  },
  /* ---------- Admin: deletes & toggles ---------- */
  deleteCategory(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const cat = state.categories.find((c) => c.id === id);
    if (!cat) throw new Error("ক্যাটাগরি পাওয়া যায়নি");
    const used = state.products.filter((p) => p.category_id === id).length;
    if (used > 0) {
      throw new Error(
        `এই ক্যাটাগরিতে ${used}টি পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে সরান অথবা ক্যাটাগরিটি নিষ্ক্রিয় করুন।`
      );
    }
    state.categories = state.categories.filter((c) => c.id !== id);
    pushAudit(state, actor, "CATEGORY_DELETED", "categories", id, {
      name_bn: cat.name_bn,
    });
    saveStore(state);
  },

  setCategoryActive(id: string, active: boolean, actor: Actor): void {
    const state = ensureStoreLoaded();
    const cat = state.categories.find((c) => c.id === id);
    if (!cat) throw new Error("ক্যাটাগরি পাওয়া যায়নি");
    cat.is_active = active;
    cat.updated_at = new Date().toISOString();
    pushAudit(state, actor, "CATEGORY_UPDATED", "categories", id, {
      is_active: active,
    });
    saveStore(state);
  },

  deleteSeasonalCollection(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const col = state.seasonal_collections.find((c) => c.id === id);
    if (!col) throw new Error("কালেকশন পাওয়া যায়নি");
    state.seasonal_collections = state.seasonal_collections.filter(
      (c) => c.id !== id
    );
    state.collection_products = state.collection_products.filter(
      (cp) => cp.collection_id !== id
    );
    pushAudit(state, actor, "COLLECTION_DELETED", "seasonal_collections", id, {
      title_bn: col.title_bn,
    });
    saveStore(state);
  },

  deleteCoupon(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const c = state.coupons.find((x) => x.id === id);
    if (!c) throw new Error("কুপন পাওয়া যায়নি");
    state.coupons = state.coupons.filter((x) => x.id !== id);
    pushAudit(state, actor, "COUPON_DELETED", "coupons", id, { code: c.code });
    saveStore(state);
  },

  setCouponActive(id: string, active: boolean, actor: Actor): void {
    const state = ensureStoreLoaded();
    const c = state.coupons.find((x) => x.id === id);
    if (!c) throw new Error("কুপন পাওয়া যায়নি");
    c.is_active = active;
    pushAudit(state, actor, "COUPON_UPSERTED", "coupons", id, {
      code: c.code,
      is_active: active,
    });
    saveStore(state);
  },

  deleteDeliveryZone(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const z = state.delivery_zones.find((x) => x.id === id);
    if (!z) throw new Error("ডেলিভারি জোন পাওয়া যায়নি");
    state.delivery_zones = state.delivery_zones.filter((x) => x.id !== id);
    state.delivery_charges = state.delivery_charges.filter(
      (c) => c.zone_id !== id
    );
    pushAudit(state, actor, "DELIVERY_ZONE_DELETED", "delivery_zones", id, {
      name_bn: z.name_bn,
    });
    saveStore(state);
  },

  setDeliveryZoneActive(id: string, active: boolean, actor: Actor): void {
    const state = ensureStoreLoaded();
    const z = state.delivery_zones.find((x) => x.id === id);
    if (!z) throw new Error("ডেলিভারি জোন পাওয়া যায়নি");
    z.is_active = active;
    const ch = state.delivery_charges.find((c) => c.zone_id === id);
    if (ch) ch.is_active = active;
    pushAudit(state, actor, "DELIVERY_ZONE_UPSERTED", "delivery_zones", id, {
      is_active: active,
    });
    saveStore(state);
  },

  deleteBanner(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const b = state.banners.find((x) => x.id === id);
    if (!b) throw new Error("ব্যানার পাওয়া যায়নি");
    state.banners = state.banners.filter((x) => x.id !== id);
    pushAudit(state, actor, "BANNER_DELETED", "banners", id, {
      title_bn: b.title_bn,
    });
    saveStore(state);
  },

  deleteReview(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const r = state.reviews.find((x) => x.id === id);
    if (!r) return;
    state.reviews = state.reviews.filter((x) => x.id !== id);
    pushAudit(state, actor, "REVIEW_DELETED", "reviews", id, {
      rating: r.rating,
    });
    saveStore(state);
  },

  deleteContactMessage(id: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    state.contact_messages = state.contact_messages.filter((m) => m.id !== id);
    pushAudit(state, actor, "CONTACT_MESSAGE_DELETED", "contact_messages", id);
    saveStore(state);
  },

  getNewsletterSubscribers(): Array<{ email: string; created_at: string }> {
    return ensureStoreLoaded()
      .newsletter_subscribers.slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  /* ---------- Admin: orders ---------- */
  updateOrderAdminNote(orderId: string, note: string, actor: Actor): void {
    const state = ensureStoreLoaded();
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) throw new Error("অর্ডারটি খুঁজে পাওয়া যায়নি");
    order.admin_notes = note.trim() || null;
    order.updated_at = new Date().toISOString();
    pushAudit(state, actor, "ORDER_NOTE_UPDATED", "orders", orderId, {
      order_number: order.order_number,
    });
    saveStore(state);
  },

  getSalesByDay(days = 14): Array<{ date: string; orders: number; revenue: number }> {
    const state = ensureStoreLoaded();
    const out: Array<{ date: string; orders: number; revenue: number }> = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayOrders = state.orders.filter(
        (o) => o.created_at.startsWith(key) && o.order_status !== "CANCELLED"
      );
      out.push({
        date: key,
        orders: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + o.total_amount, 0),
      });
    }
    return out;
  },

  getOrderStatusCounts(): Record<OrderStatus, number> {
    const state = ensureStoreLoaded();
    const counts: Record<OrderStatus, number> = {
      NEW: 0,
      CONFIRMED: 0,
      PREPARING: 0,
      READY_FOR_DELIVERY: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    for (const o of state.orders) counts[o.order_status] += 1;
    return counts;
  },

  /* ---------- Admin: customers ---------- */
  getCustomerDetail(userId: string): {
    profile: Omit<Profile, "password_hash">;
    orders: OrderWithDetails[];
    addresses: CustomerAddress[];
    reviews: Review[];
    total_spent: number;
    is_staff: boolean;
  } | null {
    const state = ensureStoreLoaded();
    const p = state.profiles.find((x) => x.id === userId);
    if (!p) return null;
    const orders = state.orders
      .filter((o) => o.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((o) => enrichOrder(state, o));
    return {
      profile: stripPassword(p),
      orders,
      addresses: state.customer_addresses.filter((a) => a.user_id === userId),
      reviews: state.reviews.filter((r) => r.user_id === userId),
      total_spent: orders
        .filter((o) => o.order_status !== "CANCELLED")
        .reduce((s, o) => s + o.total_amount, 0),
      is_staff: state.admin_users.some((a) => a.user_id === userId),
    };
  },

  setCustomerActive(userId: string, active: boolean, actor: Actor): void {
    const state = ensureStoreLoaded();
    if (state.admin_users.some((a) => a.user_id === userId)) {
      throw new Error("স্টাফ অ্যাকাউন্ট এখান থেকে পরিবর্তন করা যাবে না");
    }
    const p = state.profiles.find((x) => x.id === userId);
    if (!p) throw new Error("গ্রাহক পাওয়া যায়নি");
    p.is_active = active;
    p.updated_at = new Date().toISOString();
    pushAudit(state, actor, "CUSTOMER_STATUS_UPDATED", "profiles", userId, {
      is_active: active,
    });
    saveStore(state);
  },

  /* ---------- Admin: staff (RBAC) ---------- */
  createStaffUser(
    input: {
      full_name: string;
      email: string;
      phone: string;
      password: string;
      role: AdminRole;
    },
    actor: Actor
  ): void {
    const state = ensureStoreLoaded();
    const email = input.email.trim().toLowerCase();
    const phone = normalizeBDPhone(input.phone);
    const now = new Date().toISOString();
    let profile = state.profiles.find((p) => p.email.toLowerCase() === email);
    if (profile) {
      const existingId = profile.id;
      if (state.admin_users.some((a) => a.user_id === existingId)) {
        throw new Error("এই ইমেইলটি ইতিমধ্যে স্টাফ হিসেবে যুক্ত আছে");
      }
    } else {
      if (state.profiles.some((p) => normalizeBDPhone(p.phone) === phone)) {
        throw new Error("এই মোবাইল নম্বর দিয়ে অন্য একটি অ্যাকাউন্ট আছে");
      }
      profile = {
        id: crypto.randomUUID(),
        full_name: input.full_name.trim(),
        phone,
        email,
        password_hash: hashPasswordSync(input.password),
        preferred_language: "bn",
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      state.profiles.push(profile);
    }
    const adminRec: AdminUser = {
      id: crypto.randomUUID(),
      user_id: profile.id,
      role: input.role,
      is_active: true,
      invited_by: actor.userId,
      last_login_at: null,
      created_at: now,
      updated_at: now,
    };
    state.admin_users.push(adminRec);
    pushAudit(state, actor, "STAFF_CREATED", "admin_users", adminRec.id, {
      email,
      role: input.role,
    });
    saveStore(state);
  },

  updateStaffUser(
    adminId: string,
    patch: { role?: AdminRole; is_active?: boolean },
    actor: Actor
  ): void {
    const state = ensureStoreLoaded();
    const rec = state.admin_users.find((a) => a.id === adminId);
    if (!rec) throw new Error("স্টাফ পাওয়া যায়নি");
    if (rec.user_id === actor.userId) {
      throw new Error("নিজের ভূমিকা বা অবস্থা নিজে পরিবর্তন করা যাবে না");
    }
    const nextRole = patch.role ?? rec.role;
    const nextActive = patch.is_active ?? rec.is_active;
    const losesSuper =
      rec.role === "SUPER_ADMIN" && (nextRole !== "SUPER_ADMIN" || !nextActive);
    if (losesSuper) {
      const otherSupers = state.admin_users.filter(
        (a) => a.id !== rec.id && a.role === "SUPER_ADMIN" && a.is_active
      ).length;
      if (otherSupers === 0) {
        throw new Error("কমপক্ষে একজন সক্রিয় সুপার অ্যাডমিন থাকতে হবে");
      }
    }
    rec.role = nextRole;
    rec.is_active = nextActive;
    rec.updated_at = new Date().toISOString();
    pushAudit(state, actor, "STAFF_UPDATED", "admin_users", adminId, {
      role: nextRole,
      is_active: nextActive,
    });
    saveStore(state);
  },
};

type RepositoryImplApi = typeof RepositoryImpl;
type AsyncApi<T> = {
  [K in keyof T]: T[K] extends (...a: infer A) => infer R
    ? (...a: A) => Promise<Awaited<R>>
    : never;
};
export type RepositoryApi = AsyncApi<RepositoryImplApi>;

/** Every repository method is async and backed by PostgreSQL. */
export const Repository: RepositoryApi = {
  ...(Object.fromEntries(
    Object.entries(RepositoryImpl).map(([name, fn]) => [
      name,
      (...args: unknown[]) =>
        runUnitOfWork(name, fn as (...a: unknown[]) => unknown, args),
    ])
  ) as RepositoryApi),

  /** Audit log can grow large — read only the newest rows straight from SQL. */
  async getAuditLogs(limit = 50) {
    const rows = await getDb()
      .select()
      .from(auditLogsTable)
      .orderBy(desc(auditLogsTable.created_at))
      .limit(limit);
    return rows.map((r) => ({
      ...r,
      metadata: (r.metadata ?? {}) as Record<string, unknown>,
      created_at: r.created_at.toISOString(),
    }));
  },
};
