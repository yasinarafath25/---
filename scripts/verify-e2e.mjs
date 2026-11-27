import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const PORT = 3145;
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(maxWaitMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await fetch(`${BASE}/robots.txt`);
      if (res.ok) return;
    } catch {
      // keep polling locally until server listens
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Next.js server did not start within timeout");
}

async function runE2E() {
  const proc = spawn(
    process.execPath,
    ["./node_modules/next/dist/bin/next", "start", "-p", String(PORT)],
    { stdio: "pipe", env: { ...process.env, NODE_ENV: "production" } }
  );

  try {
    await waitForServer();

    // 1. Homepage check
    const homeRes = await fetch(`${BASE}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes("বাংলার পিঠা, ঘরের ভালোবাসায়"), "Hero Bengali headline present");
    assert.ok(homeHtml.includes("শীতকালীন পিঠা"), "Winter category rendered");

    // 2. Shop search & filter check
    const shopRes = await fetch(`${BASE}/shop?category=winter-pitha&sort=price_asc`);
    assert.equal(shopRes.status, 200);
    const shopHtml = await shopRes.text();
    assert.ok(shopHtml.includes("খেজুর গুড়ের ভাপা পিঠা"), "Bhapa Pitha listed in filtered shop");

    // 3. Product detail & JSON-LD check
    const pdpRes = await fetch(`${BASE}/product/customized-homemade-celebration-cake`);
    assert.equal(pdpRes.status, 200);
    const pdpHtml = await pdpRes.text();
    assert.ok(pdpHtml.includes("application/ld+json"), "Product JSON-LD present");
    assert.ok(pdpHtml.includes("চকলেট ফাজ"), "Cake flavors rendered");

    // 4. Sitemap & Robots check
    const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text();
    assert.ok(sitemapXml.includes("/product/khejur-gurer-bhapa-pitha"), "Sitemap indexes products");
    const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
    assert.ok(robotsTxt.includes("Disallow: /admin"), "Robots disallows /admin");

    // 5. Unauthenticated /admin guard check
    const adminRes = await fetch(`${BASE}/admin`, { redirect: "manual" });
    assert.ok(
      [307, 308].includes(adminRes.status) &&
        (adminRes.headers.get("location") || "").includes("/admin/login"),
      "Admin route redirects unauthorized visitors to /admin/login"
    );

    // 6. Server-side coupon validation API check
    const cpnRes = await fetch(`${BASE}/api/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "SHITKAL10", subtotal: 1000 }),
    });
    assert.equal(cpnRes.status, 200);
    const cpnJson = await cpnRes.json();
    assert.equal(cpnJson.valid, true);
    assert.equal(cpnJson.discountAmount, 100);

    // 7. Full E2E Checkout + Order Success + Order Tracking check
    const checkoutRes = await fetch(`${BASE}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotency_key: "e2e-live-verify-key-001",
        customer_name: "আরিফুল ইসলাম",
        customer_phone: "01715998877",
        district: "ঢাকা",
        upazila: "ধানমন্ডি",
        area: "ধানমন্ডি ১৫",
        delivery_address: "বাসা ২২, রোড ৮/এ, ধানমন্ডি",
        delivery_zone_id: "zone-dhaka-central",
        delivery_date: "2026-12-10",
        delivery_time_slot: "সকাল ৯:০০ – দুপুর ১:০০",
        payment_method: "CASH_ON_DELIVERY",
        coupon_code: "SHITKAL10",
        items: [{ product_id: "prod-bhapa-pitha", quantity: 3 }],
      }),
    });
    assert.equal(checkoutRes.status, 200);
    const coJson = await checkoutRes.json();
    assert.equal(coJson.ok, true);
    assert.ok(coJson.orderNumber.startsWith("GP-"));

    const trackRes = await fetch(
      `${BASE}/track-order?order=${encodeURIComponent(coJson.orderNumber)}&phone=01715998877`
    );
    assert.equal(trackRes.status, 200);
    const trackHtml = await trackRes.text();
    assert.ok(trackHtml.includes(coJson.orderNumber), "Track order page finds newly created order");

    console.log("ALL 7 LIVE E2E HTTP CHECKS PASSED SUCCESSFULLY!");
  } finally {
    proc.kill();
  }
}

runE2E().catch((err) => {
  console.error("E2E FAILURE:", err);
  process.exit(1);
});
