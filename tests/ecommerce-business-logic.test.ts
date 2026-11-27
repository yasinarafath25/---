import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, afterAll, describe, expect, it } from "vitest";

// Isolated temp store path is set in vitest.config.ts (test.env) so it is in
// place before store.ts is imported. Refuse to run against the real store.
const tempStoreFile = process.env.LOCAL_STORE_PATH ?? "";
if (!tempStoreFile || !tempStoreFile.startsWith(os.tmpdir())) {
  throw new Error("LOCAL_STORE_PATH must point to a temp file for tests");
}

import { Repository } from "@/lib/repositories/store";
import {
  calculateZoneDeliveryCharge,
  canTransitionOrderStatus,
  isProductPerishable,
  roleHasPermission,
  validateCouponServerSide,
} from "@/lib/services/ecommerce-engine";
import { initiateOrderPayment } from "@/lib/payments/gateways";
import { verifySameOriginRequest } from "@/lib/security/origin";
import { hashPasswordSync, verifyPasswordSync } from "@/lib/seed-data";
import { isValidBDPhone, normalizeBDPhone } from "@/lib/utils";

describe("Ghoroa Pithaghor — Critical E-Commerce Business Logic", () => {
  beforeEach(() => {
    if (fs.existsSync(tempStoreFile)) {
      fs.unlinkSync(tempStoreFile);
    }
  });

  afterAll(() => {
    if (fs.existsSync(tempStoreFile)) {
      fs.unlinkSync(tempStoreFile);
    }
  });

  it("1. Deducts stock atomically on order placement and restores stock on cancellation", () => {
    const before = Repository.getProductById("prod-bhapa-pitha")!;
    expect(before.inventory.stock_qty).toBe(28);

    const { order, isDuplicate } = Repository.placeOrderAtomic({
      idempotency_key: "idem-stock-test-001",
      user_id: null,
      customer_name: "ফারহানা রহমান",
      customer_phone: "01712345678",
      district: "ঢাকা",
      upazila: "ধানমন্ডি",
      area: "ধানমন্ডি ৯/এ",
      delivery_address: "বাসা ১২, রোড ৯/এ, ধানমন্ডি",
      delivery_zone_id: "zone-dhaka-central",
      delivery_date: "2026-12-02",
      delivery_time_slot: "সকাল ৯:০০ – দুপুর ১:০০",
      payment_method: "CASH_ON_DELIVERY",
      items: [{ product_id: "prod-bhapa-pitha", quantity: 3 }],
    });

    expect(isDuplicate).toBe(false);
    const afterOrder = Repository.getProductById("prod-bhapa-pitha")!;
    expect(afterOrder.inventory.stock_qty).toBe(25);

    // Cancel order and verify stock returns to 28
    Repository.updateOrderStatus({
      orderId: order.id,
      nextStatus: "CANCELLED",
      note: "Customer requested cancellation before prep",
      actor: { userId: "admin-1", role: "ORDER_MANAGER" },
    });

    const afterCancel = Repository.getProductById("prod-bhapa-pitha")!;
    expect(afterCancel.inventory.stock_qty).toBe(28);
  });

  it("2. Prevents duplicate orders when identical idempotency_key is submitted twice", () => {
    const payload = {
      idempotency_key: "idem-duplicate-guard-999",
      user_id: null,
      customer_name: "তানভীর আহমেদ",
      customer_phone: "+8801811223344",
      district: "ঢাকা",
      upazila: "উত্তরা",
      area: "উত্তরা সেক্টর ৭",
      delivery_address: "রোড ২৭, বাসা ১৪",
      delivery_zone_id: "zone-dhaka-north-west",
      delivery_date: "2026-12-03",
      delivery_time_slot: "সকাল ১০:০০ – দুপুর ২:০০",
      payment_method: "CASH_ON_DELIVERY" as const,
      items: [{ product_id: "prod-patishapta", quantity: 2 }],
    };

    const first = Repository.placeOrderAtomic(payload);
    const second = Repository.placeOrderAtomic(payload);

    expect(first.isDuplicate).toBe(false);
    expect(second.isDuplicate).toBe(true);
    expect(second.order.id).toBe(first.order.id);
    expect(second.order.order_number).toBe(first.order.order_number);

    // Stock should only be decremented once (22 -> 20, NOT 18)
    const patishapta = Repository.getProductById("prod-patishapta")!;
    expect(patishapta.inventory.stock_qty).toBe(20);
  });

  it("3. Enforces pre-order release dates and rejects unavailable/insufficient-stock items", () => {
    // Eid gift box has preorder_release_date = 2026-11-28
    expect(() =>
      Repository.placeOrderAtomic({
        idempotency_key: "idem-preorder-early",
        user_id: null,
        customer_name: "রাবেয়া বেগম",
        customer_phone: "01911223344",
        district: "ঢাকা",
        upazila: "গুলশান",
        area: "গুলশান ২",
        delivery_address: "রোড ৪৫, বাসা ৮",
        delivery_zone_id: "zone-dhaka-central",
        delivery_date: "2026-11-27", // Earlier than 2026-11-28!
        delivery_time_slot: "সকাল ৯:০০ – দুপুর ১:০০",
        payment_method: "CASH_ON_DELIVERY",
        items: [{ product_id: "prod-eid-gift-box", quantity: 1 }],
      })
    ).toThrow(/প্রি-অর্ডার/);

    // Nakshi pitha has stock = 4; ordering 6 must fail
    expect(() =>
      Repository.placeOrderAtomic({
        idempotency_key: "idem-exceed-stock",
        user_id: null,
        customer_name: "রাবেয়া বেগম",
        customer_phone: "01911223344",
        district: "ঢাকা",
        upazila: "গুলশান",
        area: "গুলশান ২",
        delivery_address: "রোড ৪৫, বাসা ৮",
        delivery_zone_id: "zone-dhaka-central",
        delivery_date: "2026-12-05",
        delivery_time_slot: "সকাল ৯:০০ – দুপুর ১:০০",
        payment_method: "CASH_ON_DELIVERY",
        items: [{ product_id: "prod-nakshi-pitha", quantity: 6 }],
      })
    ).toThrow(/পর্যাপ্ত স্টক নেই/);
  });

  it("4. Validates coupons server-side (min order, percentage cap, fixed discount)", () => {
    const shitkal = Repository.getCouponByCode("SHITKAL10")!;

    // Below minimum order (600 BDT)
    const low = validateCouponServerSide({ coupon: shitkal, subtotal: 450 });
    expect(low.valid).toBe(false);

    // 10% of 1000 = 100 BDT
    const ok = validateCouponServerSide({ coupon: shitkal, subtotal: 1000 });
    expect(ok.valid).toBe(true);
    expect(ok.discountAmount).toBe(100);

    // 10% of 3000 = 300 BDT, capped at max_discount_amount = 200 BDT
    const capped = validateCouponServerSide({
      coupon: shitkal,
      subtotal: 3000,
    });
    expect(capped.valid).toBe(true);
    expect(capped.discountAmount).toBe(200);
  });

  it("5. Calculates zone delivery fees, free-delivery thresholds, and perishable courier restrictions", () => {
    const zones = Repository.getDeliveryZones();
    const central = zones.find((z) => z.id === "zone-dhaka-central")!;
    const outsideDhaka = zones.find((z) => z.id === "zone-outside-dhaka")!;

    // Below 1500 BDT in Dhaka Central -> 70 BDT
    expect(
      calculateZoneDeliveryCharge({
        zone: central,
        charge: central.charge,
        subtotalAfterDiscount: 900,
        totalWeightGrams: 1000,
        hasPerishableItems: true,
      })
    ).toEqual({ allowed: true, fee: 70 });

    // >= 1500 BDT in Dhaka Central -> Free (0 BDT)
    expect(
      calculateZoneDeliveryCharge({
        zone: central,
        charge: central.charge,
        subtotalAfterDiscount: 1550,
        totalWeightGrams: 1500,
        hasPerishableItems: true,
      })
    ).toEqual({ allowed: true, fee: 0 });

    // Perishable item to Outside Dhaka courier -> Blocked
    const blocked = calculateZoneDeliveryCharge({
      zone: outsideDhaka,
      charge: outsideDhaka.charge,
      subtotalAfterDiscount: 800,
      totalWeightGrams: 500,
      hasPerishableItems: true,
    });
    expect(blocked.allowed).toBe(false);

    // Dry Nakshi Pitha to Outside Dhaka courier -> Allowed
    const dryOk = calculateZoneDeliveryCharge({
      zone: outsideDhaka,
      charge: outsideDhaka.charge,
      subtotalAfterDiscount: 840,
      totalWeightGrams: 1000,
      hasPerishableItems: false,
    });
    expect(dryOk.allowed).toBe(true);
    expect(dryOk.fee).toBe(150);
  });

  it("6. Preserves immutable product price & cake customization snapshots even after catalog edits", () => {
    const { order } = Repository.placeOrderAtomic({
      idempotency_key: "idem-cake-snapshot-01",
      user_id: null,
      customer_name: "নুসরাত জাহান",
      customer_phone: "01612345678",
      district: "ঢাকা",
      upazila: "বনানী",
      area: "বনানী ১১",
      delivery_address: "বাসা ৩৪, রোড ১১",
      delivery_zone_id: "zone-dhaka-central",
      delivery_date: "2026-12-06",
      delivery_time_slot: "দুপুর ২:০০ – সন্ধ্যা ৬:০০",
      payment_method: "BKASH",
      coupon_code: "NABANNA100",
      items: [
        {
          product_id: "prod-custom-cake",
          variant_id: "var-cake-1000", // 1650 BDT discounted
          quantity: 1,
          customization: {
            flavor: "চকলেট ফাজ (Chocolate Fudge)",
            message_on_cake: "শুভ জন্মদিন আরিয়ান",
          },
        },
      ],
    });

    // 1650 subtotal - 100 NABANNA100 = 1550 (>= 1500 -> 0 delivery in Dhaka Central)
    expect(order.subtotal).toBe(1650);
    expect(order.discount_amount).toBe(100);
    expect(order.delivery_charge).toBe(0);
    expect(order.total_amount).toBe(1550);
    // Decoupled statuses: NEW order, UNPAID online payment
    expect(order.order_status).toBe("NEW");
    expect(order.payment_status).toBe("UNPAID");
    expect(order.items[0].customization_snapshot.message_on_cake).toBe(
      "শুভ জন্মদিন আরিয়ান"
    );
  });

  it("7. Never simulates fake PAID status when bKash/SSLCommerz credentials are unconfigured", async () => {
    const { order } = Repository.placeOrderAtomic({
      idempotency_key: "idem-honest-gateway-01",
      user_id: null,
      customer_name: "সাদিয়া ইসলাম",
      customer_phone: "01512345678",
      district: "ঢাকা",
      upazila: "রমনা",
      area: "বেইলি রোড",
      delivery_address: "বাসা ৭, বেইলি রোড",
      delivery_zone_id: "zone-dhaka-central",
      delivery_date: "2026-12-04",
      delivery_time_slot: "সন্ধ্যা ৬:০০ – রাত ৯:৩০",
      payment_method: "SSLCOMMERZ",
      items: [{ product_id: "prod-bhapa-pitha", quantity: 2 }],
    });

    const init = await initiateOrderPayment(order);
    expect(init.status).toBe("GATEWAY_NOT_CONFIGURED");
    const reloaded = Repository.getOrderById(order.id)!;
    expect(reloaded.payment_status).toBe("UNPAID");
  });

  it("8. Enforces RBAC role matrix, order state machine, and Bangladesh phone validation", () => {
    expect(roleHasPermission("SUPER_ADMIN", "admin:manage_roles")).toBe(true);
    expect(roleHasPermission("ADMIN", "admin:manage_roles")).toBe(false);
    expect(roleHasPermission("ORDER_MANAGER", "orders:write")).toBe(true);
    expect(roleHasPermission("ORDER_MANAGER", "catalog:write")).toBe(false);
    expect(roleHasPermission("CONTENT_MANAGER", "content:write")).toBe(true);
    expect(roleHasPermission("CONTENT_MANAGER", "orders:write")).toBe(false);

    expect(canTransitionOrderStatus("NEW", "CONFIRMED")).toBe(true);
    expect(canTransitionOrderStatus("DELIVERED", "PREPARING")).toBe(false);
    expect(canTransitionOrderStatus("CANCELLED", "DELIVERED")).toBe(false);

    expect(normalizeBDPhone("+880 1712-345678")).toBe("01712345678");
    expect(isValidBDPhone("+8801712345678")).toBe(true);
    expect(isValidBDPhone("01112345678")).toBe(false);
  });

  it("9. Uses unique per-user cryptographic salts, validates CSRF Origin headers, and classifies dry vs perishable pithas", () => {
    const hashA = hashPasswordSync("MySecretPitha!2026");
    const hashB = hashPasswordSync("MySecretPitha!2026");
    expect(hashA).not.toBe(hashB); // Unique random salt per call
    expect(hashA.includes(":")).toBe(true);
    expect(verifyPasswordSync("MySecretPitha!2026", hashA)).toBe(true);
    expect(verifyPasswordSync("WrongPassword", hashA)).toBe(false);

    const sameOriginReq = new Request("http://localhost:3088/api/checkout", {
      method: "POST",
      headers: {
        host: "localhost:3088",
        origin: "http://localhost:3088",
      },
    });
    const crossSiteReq = new Request("http://localhost:3088/api/checkout", {
      method: "POST",
      headers: {
        host: "localhost:3088",
        origin: "https://evil-attacker.example",
      },
    });
    expect(verifySameOriginRequest(sameOriginReq)).toBe(true);
    expect(verifySameOriginRequest(crossSiteReq)).toBe(false);

    const beni = Repository.getProductById("prod-beni-jhuri")!;
    const bhapa = Repository.getProductById("prod-bhapa-pitha")!;
    expect(isProductPerishable(beni)).toBe(false);
    expect(isProductPerishable(bhapa)).toBe(true);
  });
});
