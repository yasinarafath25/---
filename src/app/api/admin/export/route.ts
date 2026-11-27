import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { DEMO_BLOCK_MESSAGE, isDemoEmail } from "@/lib/demo";
import { roleHasPermission } from "@/lib/services/ecommerce-engine";
import { Repository } from "@/lib/repositories/store";
import {
  ORDER_STATUS_BN,
  PAYMENT_METHOD_BN,
  PAYMENT_STATUS_BN,
} from "@/lib/labels";
import type { OrderStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  // Neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function toCsv(header: string[], rows: unknown[][]): string {
  const lines = [header, ...rows].map((r) => r.map(csvCell).join(","));
  // BOM so Excel opens Bangla text as UTF-8
  return "﻿" + lines.join("\r\n");
}

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session?.adminRole) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  // Exports contain customer data — never for the public demo account.
  if (isDemoEmail(session.profile.email)) {
    return NextResponse.json({ ok: false, message: DEMO_BLOCK_MESSAGE }, { status: 403 });
  }
  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "orders";
  const stamp = new Date().toISOString().slice(0, 10);

  let csv: string;
  let filename: string;

  if (type === "orders" || type === "customers") {
    if (!roleHasPermission(session.adminRole, "orders:write")) {
      return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
    }
  } else if (type === "newsletter") {
    if (!roleHasPermission(session.adminRole, "content:write")) {
      return NextResponse.json({ ok: false, message: "Forbidden" }, { status: 403 });
    }
  } else {
    return NextResponse.json({ ok: false, message: "Unknown export" }, { status: 400 });
  }

  if (type === "orders") {
    const status = (url.searchParams.get("status") || "ALL") as OrderStatus | "ALL";
    const orders = (await Repository.getOrders({
      status,
      search: url.searchParams.get("q") ?? undefined,
    }));
    csv = toCsv(
      [
        "অর্ডার নম্বর",
        "তারিখ",
        "গ্রাহক",
        "মোবাইল",
        "ঠিকানা",
        "জোন",
        "ডেলিভারি তারিখ",
        "সময়",
        "পণ্যসমূহ",
        "সাবটোটাল",
        "ছাড়",
        "ডেলিভারি চার্জ",
        "মোট",
        "পেমেন্ট মাধ্যম",
        "পেমেন্ট স্ট্যাটাস",
        "অর্ডার স্ট্যাটাস",
      ],
      orders.map((o) => [
        o.order_number,
        o.created_at.slice(0, 16).replace("T", " "),
        o.customer_name,
        o.customer_phone,
        `${o.delivery_address}, ${o.area}, ${o.upazila}, ${o.district}`,
        o.delivery_zone_name,
        o.delivery_date,
        o.delivery_time_slot,
        o.items
          .map(
            (i) =>
              `${i.product_name_bn_snapshot}${i.variant_label_snapshot ? ` (${i.variant_label_snapshot})` : ""} x${i.quantity}`
          )
          .join("; "),
        o.subtotal,
        o.discount_amount,
        o.delivery_charge,
        o.total_amount,
        PAYMENT_METHOD_BN[o.payment_method],
        PAYMENT_STATUS_BN[o.payment_status],
        ORDER_STATUS_BN[o.order_status],
      ])
    );
    filename = `orders-${stamp}.csv`;
  } else if (type === "customers") {
    const customers = (await Repository.getCustomersAdmin());
    csv = toCsv(
      ["নাম", "মোবাইল", "ইমেইল", "মোট অর্ডার", "মোট ক্রয়", "নিবন্ধন", "অবস্থা"],
      customers.map((c) => [
        c.profile.full_name,
        c.profile.phone,
        c.profile.email,
        c.orders_count,
        c.total_spent,
        c.profile.created_at.slice(0, 10),
        c.profile.is_active ? "সক্রিয়" : "স্থগিত",
      ])
    );
    filename = `customers-${stamp}.csv`;
  } else {
    csv = toCsv(
      ["ইমেইল", "তারিখ"],
      (await Repository.getNewsletterSubscribers()).map((s) => [
        s.email,
        s.created_at.slice(0, 10),
      ])
    );
    filename = `newsletter-${stamp}.csv`;
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
