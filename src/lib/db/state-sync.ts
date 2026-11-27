/**
 * Bridges the domain-shaped `DatabaseState` (used by the repository's
 * business logic) and the PostgreSQL tables.
 *
 * - `loadTables`   — SELECT the requested tables into DatabaseState shape
 * - `persistDiff`  — write back only rows that were inserted, changed or removed
 *
 * No "server-only" import: the seed / import / admin scripts use it too.
 */
import { and, desc, asc, eq, getTableColumns, inArray, sql, type SQL } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import * as s from "./schema";
import type { DatabaseState } from "@/lib/seed-data";

export type Db = NodePgDatabase<typeof s>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type AnyDb = Db | Tx;

export type TableName = Exclude<keyof DatabaseState, "site_settings"> | "site_settings";

type TableDef = {
  table: PgTable;
  /** Primary-key column names (used for diffing, upserts and deletes). */
  pk: string[];
  /** Load order — mirrors the old JSON arrays (newest-first where code used unshift). */
  order?: (t: PgTable) => SQL[];
  /**
   * Append-only tables are never read for writes: the business logic only adds
   * rows (e.g. audit logs), so they start empty and every row present at the
   * end is inserted. Keeps writes fast no matter how large the log grows.
   */
  appendOnly?: boolean;
};

const col = (t: PgTable, name: string) =>
  (getTableColumns(t) as Record<string, PgColumn>)[name];
const newest = (t: PgTable) => [desc(col(t, "created_at"))];
const oldest = (t: PgTable) => [asc(col(t, "created_at"))];
const bySort = (t: PgTable) => [asc(col(t, "sort_order"))];

/** Parent tables first (FK-safe insert order); deletes run in reverse. */
export const TABLES: Record<Exclude<TableName, "site_settings">, TableDef> = {
  profiles: { table: s.profiles, pk: ["id"], order: oldest },
  admin_users: { table: s.admin_users, pk: ["id"], order: oldest },
  categories: { table: s.categories, pk: ["id"], order: oldest },
  products: { table: s.products, pk: ["id"], order: oldest },
  product_variants: { table: s.product_variants, pk: ["id"], order: oldest },
  product_images: { table: s.product_images, pk: ["id"], order: oldest },
  inventory: { table: s.inventory, pk: ["product_id"] },
  product_availability: { table: s.product_availability, pk: ["product_id"] },
  seasonal_collections: { table: s.seasonal_collections, pk: ["id"], order: oldest },
  collection_products: { table: s.collection_products, pk: ["collection_id", "product_id"], order: bySort },
  carts: { table: s.carts, pk: ["id"], order: oldest },
  cart_items: { table: s.cart_items, pk: ["id"], order: oldest },
  delivery_zones: { table: s.delivery_zones, pk: ["id"], order: oldest },
  delivery_charges: { table: s.delivery_charges, pk: ["id"] },
  customer_addresses: { table: s.customer_addresses, pk: ["id"], order: oldest },
  coupons: { table: s.coupons, pk: ["id"], order: newest },
  orders: { table: s.orders, pk: ["id"], order: newest },
  order_items: { table: s.order_items, pk: ["id"] },
  payments: { table: s.payments, pk: ["id"], order: oldest },
  reviews: { table: s.reviews, pk: ["id"], order: newest },
  banners: { table: s.banners, pk: ["id"], order: oldest },
  contact_messages: { table: s.contact_messages, pk: ["id"], order: newest },
  newsletter_subscribers: { table: s.newsletter_subscribers, pk: ["email"], order: oldest },
  audit_logs: { table: s.audit_logs, pk: ["id"], order: newest, appendOnly: true },
};

export const TABLE_ORDER = Object.keys(TABLES) as Array<Exclude<TableName, "site_settings">>;
export const ALL_TABLES: TableName[] = [...TABLE_ORDER, "site_settings"];

type Row = Record<string, unknown>;

function isTimestamp(c: PgColumn) {
  return c.columnType === "PgTimestamp";
}

/** DB row → domain object (Date → ISO string). */
function fromDb(table: PgTable, row: Row): Row {
  const out: Row = {};
  for (const [key, c] of Object.entries(getTableColumns(table) as Record<string, PgColumn>)) {
    const v = row[key];
    out[key] = v instanceof Date && isTimestamp(c) ? v.toISOString() : v;
  }
  return out;
}

/** Domain object → DB row (only known columns; ISO strings → Date). */
function toDb(table: PgTable, row: Row): Row {
  const out: Row = {};
  for (const [key, c] of Object.entries(getTableColumns(table) as Record<string, PgColumn>)) {
    let v = row[key];
    if (v === undefined) {
      if (c.hasDefault) continue;
      v = null;
    }
    if (isTimestamp(c) && typeof v === "string") v = new Date(v);
    out[key] = v;
  }
  return out;
}

/** Stable comparison form (only table columns, undefined → null). */
function comparable(table: PgTable, row: Row): string {
  const keys = Object.keys(getTableColumns(table)).sort();
  return JSON.stringify(keys.map((k) => (row[k] === undefined ? null : row[k])));
}

function keyOf(def: TableDef, row: Row): string {
  return def.pk.map((k) => String(row[k])).join("|");
}

export async function loadTables(
  db: AnyDb,
  names: Iterable<TableName>,
  forWrite = false
): Promise<Partial<DatabaseState>> {
  const state: Partial<DatabaseState> = {};
  const jobs: Array<Promise<void>> = [];
  for (const name of new Set(names)) {
    if (name === "site_settings") {
      jobs.push(
        db
          .select()
          .from(s.site_settings)
          .where(eq(s.site_settings.id, "general"))
          .then((rows) => {
            state.site_settings = (rows[0]?.data ?? {}) as DatabaseState["site_settings"];
          })
      );
      continue;
    }
    const def = TABLES[name];
    if (forWrite && def.appendOnly) {
      (state as Record<string, unknown>)[name] = [];
      continue;
    }
    const q = db.select().from(def.table as never).$dynamic();
    const ordered = def.order ? q.orderBy(...def.order(def.table)) : q;
    jobs.push(
      (ordered as unknown as Promise<Row[]>).then((rows) => {
        (state as Record<string, unknown>)[name] = rows.map((r) => fromDb(def.table, r));
      })
    );
  }
  // A transaction uses one connection, so run its queries one after another.
  if (forWrite) {
    for (const j of jobs) await j;
  } else {
    await Promise.all(jobs);
  }
  return state;
}

/**
 * Writes the difference between `before` and `after` for the given tables.
 * Must run inside the same transaction that loaded `before`.
 */
export async function persistDiff(
  db: AnyDb,
  names: Iterable<TableName>,
  before: Partial<DatabaseState>,
  after: Partial<DatabaseState>
): Promise<void> {
  const touched = new Set(names);

  if (touched.has("site_settings") && after.site_settings) {
    if (JSON.stringify(before.site_settings ?? null) !== JSON.stringify(after.site_settings)) {
      await db
        .insert(s.site_settings)
        .values({ id: "general", data: after.site_settings, updated_at: new Date() })
        .onConflictDoUpdate({
          target: s.site_settings.id,
          set: { data: after.site_settings, updated_at: new Date() },
        });
    }
  }

  const deletes: Array<{ def: TableDef; rows: Row[] }> = [];

  for (const name of TABLE_ORDER) {
    if (!touched.has(name)) continue;
    const def = TABLES[name];
    const prev = ((before as Record<string, unknown>)[name] ?? []) as Row[];
    const next = ((after as Record<string, unknown>)[name] ?? []) as Row[];

    const prevMap = new Map(prev.map((r) => [keyOf(def, r), comparable(def.table, r)]));
    const nextKeys = new Set<string>();
    const changed: Row[] = [];
    for (const r of next) {
      const k = keyOf(def, r);
      nextKeys.add(k);
      if (prevMap.get(k) !== comparable(def.table, r)) changed.push(toDb(def.table, r));
    }

    if (changed.length > 0) {
      const columns = getTableColumns(def.table) as Record<string, PgColumn>;
      const target = def.pk.map((k) => columns[k]);
      const set: Record<string, SQL> = {};
      for (const k of Object.keys(columns)) {
        if (!def.pk.includes(k)) set[k] = sql.raw(`excluded."${columns[k].name}"`);
      }
      for (let i = 0; i < changed.length; i += 500) {
        const chunk = changed.slice(i, i + 500);
        const ins = db.insert(def.table).values(chunk as never);
        if (def.appendOnly || Object.keys(set).length === 0) {
          await ins.onConflictDoNothing();
        } else {
          await ins.onConflictDoUpdate({ target, set });
        }
      }
    }

    if (!def.appendOnly) {
      const removed = prev.filter((r) => !nextKeys.has(keyOf(def, r)));
      if (removed.length > 0) deletes.push({ def, rows: removed });
    }
  }

  // Children before parents.
  for (const { def, rows } of deletes.reverse()) {
    const columns = getTableColumns(def.table) as Record<string, PgColumn>;
    if (def.pk.length === 1) {
      const c = columns[def.pk[0]];
      await db.delete(def.table).where(inArray(c, rows.map((r) => r[def.pk[0]] as string)));
    } else {
      for (const r of rows) {
        await db
          .delete(def.table)
          .where(and(...def.pk.map((k) => eq(columns[k], r[k] as string))));
      }
    }
  }
}

/** Inserts every row of a full DatabaseState, skipping rows that already exist. */
export async function insertMissing(db: AnyDb, state: DatabaseState): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  await db
    .insert(s.site_settings)
    .values({ id: "general", data: state.site_settings })
    .onConflictDoNothing();
  for (const name of TABLE_ORDER) {
    const def = TABLES[name];
    const rows = ((state as unknown as Record<string, Row[]>)[name] ?? []).map((r) =>
      toDb(def.table, r)
    );
    let inserted = 0;
    for (let i = 0; i < rows.length; i += 500) {
      const res = await db
        .insert(def.table)
        .values(rows.slice(i, i + 500) as never)
        .onConflictDoNothing()
        .returning();
      inserted += (res as unknown[]).length;
    }
    counts[name] = inserted;
  }
  return counts;
}
