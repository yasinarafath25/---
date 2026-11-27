import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const BASE = process.env.QA_BASE_URL || "http://localhost:3088";
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SHOT_DIR =
  process.env.QA_SHOT_DIR ||
  "C:\\Users\\user\\.gemini\\antigravity\\brain\\7b81e3ed-e105-408d-ac3c-59b7651e87e7\\scratch\\qa-shots";

fs.mkdirSync(SHOT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
];

async function inspectPage(page, urlPath, label, shotName, fullPage = false) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const onConsole = (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  };
  const onPageError = (err) => pageErrors.push(err.message);
  const onResponse = (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  };

  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  page.on("response", onResponse);

  await page.goto(`${BASE}${urlPath}`, { waitUntil: "networkidle" });
  // Scroll gently across the full document so lazy-loaded next/image assets trigger & decode
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) {
      img.scrollIntoView({ behavior: "instant", block: "center" });
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts?.ready;
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map(
        (img) =>
          img.complete ||
          new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
            setTimeout(resolve, 2500);
          })
      )
    );
  });
  await page.waitForTimeout(200);

  const metrics = await page.evaluate(() => {
    const overflowPx =
      document.documentElement.scrollWidth - window.innerWidth;
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImgs = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src"));

    const navLinks = Array.from(document.querySelectorAll("header nav a"));
    const wrappedNavLinks = navLinks
      .filter((a) => a.getBoundingClientRect().height > 46)
      .map((a) => a.textContent?.trim());

    const loadedFonts = Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family);

    return {
      overflowPx,
      totalImgs: imgs.length,
      brokenImgs,
      wrappedNavLinks,
      loadedFonts: [...new Set(loadedFonts)],
      title: document.title,
    };
  });

  if (shotName) {
    await page.screenshot({
      path: path.join(SHOT_DIR, `${shotName}.png`),
      fullPage,
    });
  }

  page.off("console", onConsole);
  page.off("pageerror", onPageError);
  page.off("response", onResponse);

  return {
    label,
    urlPath,
    ...metrics,
    consoleErrors,
    pageErrors,
    failedRequests,
  };
}

async function run() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const report = { visual: [], journeys: [] };

  try {
    // =========================================================================
    // PART 1: VISUAL & RESPONSIVE AUDIT ACROSS DESKTOP, TABLET, AND MOBILE
    // =========================================================================
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      const routesToCheck =
        vp.name === "desktop"
          ? [
              ["/", "home-desktop", true],
              ["/shop", "shop-desktop", false],
              ["/category/winter-pitha", "category-desktop", false],
              ["/collections/winter-pitha-festival", "collection-desktop", false],
              ["/product/khejur-gurer-bhapa-pitha", "pdp-pitha-desktop", false],
              ["/product/customized-homemade-celebration-cake", "pdp-cake-desktop", false],
              ["/cart", "cart-desktop", false],
              ["/checkout", "checkout-desktop", false],
              ["/account/login", "login-desktop", false],
              ["/account/register", "register-desktop", false],
              ["/about", "about-desktop", false],
              ["/contact", "contact-desktop", false],
            ]
          : vp.name === "tablet"
          ? [
              ["/", "home-tablet", false],
              ["/shop", "shop-tablet", false],
              ["/product/khejur-gurer-bhapa-pitha", "pdp-tablet", false],
              ["/checkout", "checkout-tablet", false],
            ]
          : [
              ["/", "home-mobile", true],
              ["/shop", "shop-mobile", false],
              ["/category/winter-pitha", "category-mobile", false],
              ["/collections/winter-pitha-festival", "collection-mobile", false],
              ["/product/khejur-gurer-bhapa-pitha", "pdp-pitha-mobile", false],
              ["/product/customized-homemade-celebration-cake", "pdp-cake-mobile", false],
              ["/account/login", "login-mobile", false],
              ["/about", "about-mobile", false],
              ["/contact", "contact-mobile", false],
            ];

      for (const [route, shot, fullPage] of routesToCheck) {
        const res = await inspectPage(
          page,
          route,
          `${vp.name}:${route}`,
          shot,
          Boolean(fullPage)
        );
        report.visual.push(res);
      }

      // Check Mobile Drawer Open/Close on Mobile Viewport
      if (vp.name === "mobile") {
        await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "মেনু খুলুন" }).click();
        await page.waitForTimeout(250);
        await page.screenshot({
          path: path.join(SHOT_DIR, "mobile-drawer-open.png"),
        });
        await page.getByRole("button", { name: "মেনু বন্ধ করুন" }).click();
      }

      await context.close();
    }

    // =========================================================================
    // PART 2: ALL 13 COMPLETE FUNCTIONAL USER JOURNEYS IN REAL CHROME
    // =========================================================================
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await ctx.newPage();

    // Journey 1 & 2: Browse & Search for a Pitha
    await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
    await page.fill("#shop-q", "ভাপা");
    await page.getByRole("button", { name: "ফিল্টার প্রয়োগ করুন" }).click();
    await page.waitForLoadState("networkidle");
    assert.ok(
      await page.getByText("খেজুর গুড়ের ভাপা পিঠা").first().isVisible(),
      "Journey 1-2: Bhapa Pitha found via search"
    );
    report.journeys.push({ step: "1-2. Browse & Search Pitha", status: "PASS" });

    // Journey 3: Add products to cart (Bhapa Pitha + Custom Cake!)
    await page.goto(`${BASE}/product/khejur-gurer-bhapa-pitha`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: /কার্টে যোগ করুন/ }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: "কার্ট বন্ধ করুন" }).click();

    await page.goto(`${BASE}/product/customized-homemade-celebration-cake`, {
      waitUntil: "networkidle",
    });
    await page.fill("#cake-msg", "শুভ জন্মদিন বাবা");
    await page.getByRole("button", { name: /কার্টে যোগ করুন/ }).first().click();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(SHOT_DIR, "cart-drawer-filled.png"),
    });
    report.journeys.push({
      step: "3. Add Bhapa Pitha & Customized Cake to Cart",
      status: "PASS",
    });

    // Journey 4 & 5: Go to /cart, update quantity, apply coupon SHITKAL10
    await page.getByRole("link", { name: "কার্ট দেখুন" }).click();
    await page.waitForURL("**/cart");
    await page.waitForLoadState("networkidle");
    // Increase quantity of first item (Bhapa Pitha) from 1 -> 2
    await page.getByRole("button", { name: "পরিমাণ বাড়ান" }).first().click();
    await page.waitForTimeout(200);
    await page.fill("#cart-coupon", "SHITKAL10");
    await page.getByRole("button", { name: "প্রয়োগ" }).click();
    await page.waitForTimeout(500);
    assert.ok(
      await page.getByText(/SHITKAL10/).first().isVisible(),
      "Journey 5: Coupon SHITKAL10 applied"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "cart-filled-coupon.png") });
    report.journeys.push({
      step: "4-5. Update Cart Quantity & Apply Server-Validated Coupon",
      status: "PASS",
    });

    // Journey 6, 7 & 8: Enter delivery info, place COD order, view confirmation
    await page.getByRole("link", { name: /চেকআউট পাতায় যান/ }).click();
    await page.waitForURL("**/checkout");
    await page.waitForLoadState("networkidle");
    await page.fill("#co-name", "সাদমান সাকিব");
    await page.fill("#co-phone", "01719887766");
    await page.fill("#co-email", "sadman@example.com");
    await page.fill("#co-area", "ধানমন্ডি ৭/এ");
    await page.fill("#co-addr", "বাসা ১৮, রোড ৭/এ, ধানমন্ডি, ঢাকা");
    await page.fill("#co-inst", "পৌঁছে কল করবেন");
    await page.screenshot({ path: path.join(SHOT_DIR, "checkout-filled.png") });

    await page.getByRole("button", { name: /অর্ডার নিশ্চিত করুন/ }).click();
    await page.waitForURL("**/order-success/**");
    await page.waitForLoadState("networkidle");
    const successUrl = page.url();
    const orderNumber = decodeURIComponent(
      successUrl.split("/order-success/")[1].split("?")[0]
    );
    assert.ok(orderNumber.startsWith("GP-"), "Order number generated");
    assert.ok(
      await page.getByText("সাদমান সাকিব").isVisible(),
      "Signed receipt cookie allows buyer to view confirmation"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "order-success.png") });
    report.journeys.push({
      step: `6-8. Checkout COD Order & Confirmation (${orderNumber})`,
      status: "PASS",
    });

    // Security check in real browser: Fresh Incognito visitor CANNOT view customer PII on /order-success
    const anonCtx = await browser.newContext();
    const anonPage = await anonCtx.newPage();
    await anonPage.goto(`${BASE}/order-success/${orderNumber}`, {
      waitUntil: "networkidle",
    });
    assert.ok(
      await anonPage.getByText("গ্রাহকের গোপনীয়তা সুরক্ষিত").isVisible(),
      "Security Check: Unauthenticated third-party blocked from viewing order PII"
    );
    assert.equal(
      await anonPage.getByText("সাদমান সাকিব").count(),
      0,
      "Customer PII must not appear to unauthorized visitors"
    );
    await anonCtx.close();
    report.journeys.push({
      step: "Security Check: Third-Party PII Shield on /order-success",
      status: "PASS",
    });

    // Journey 9: Track Order
    await page.goto(`${BASE}/track-order`, { waitUntil: "networkidle" });
    await page.fill("#trk-order", orderNumber);
    await page.fill("#trk-phone", "01719887766");
    await page.getByRole("button", { name: "খুঁজুন", exact: true }).click();
    await page.waitForLoadState("networkidle");
    assert.ok(
      await page.getByText(orderNumber).first().isVisible(),
      "Journey 9: Order tracked publicly with phone verification"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "track-order.png") });
    report.journeys.push({ step: "9. Public Order Tracking", status: "PASS" });

    // Customer Registration & Dashboard check
    await page.goto(`${BASE}/account/register`, { waitUntil: "networkidle" });
    await page.fill("#reg-name", "মাহমুদা খাতুন");
    await page.fill("#reg-phone", "01819223344");
    await page.fill("#reg-email", "mahmuda@example.com");
    await page.fill("#reg-pw", "SecurePass2026!");
    await page.getByRole("button", { name: "রেজিস্ট্রেশন সম্পন্ন করুন" }).click();
    await page.waitForURL("**/account");
    await page.waitForLoadState("networkidle");
    assert.ok(await page.getByText("স্বাগতম, মাহমুদা খাতুন").isVisible());
    await page.screenshot({ path: path.join(SHOT_DIR, "customer-dashboard.png") });
    await page.getByRole("button", { name: /লগআউট/ }).click();
    await page.waitForURL(`${BASE}/`);
    report.journeys.push({
      step: "Customer Registration, Dashboard & Logout",
      status: "PASS",
    });

    // Journey 10: Log in as Admin
    await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
    await page.fill("#adm-id", "admin@ghoroapithaghor.bd");
    await page.fill("#adm-pw", "ChangeMeInProduction!2026");
    await page.getByRole("button", { name: /অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করুন/ }).click();
    await page.waitForURL("**/admin");
    await page.waitForLoadState("networkidle");
    assert.ok(await page.getByText("অ্যাডমিন ড্যাশবোর্ড ওভারভিউ").isVisible());
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-overview.png") });

    // Also inspect Admin on Mobile viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-mobile.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    report.journeys.push({ step: "10. Admin Login & Overview KPIs", status: "PASS" });

    // Journey 11: Update Order Status & Open Printable Invoice
    await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-orders.png") });
    const statusSelect = page.getByLabel("অর্ডার স্ট্যাটাস").first();
    await statusSelect.selectOption("CONFIRMED");
    await page.getByRole("button", { name: "আপডেট" }).first().click();
    await page.waitForTimeout(500);
    assert.ok(
      await page.getByText("অর্ডার স্ট্যাটাস আপডেট হয়েছে").first().isVisible(),
      "Journey 11: Order status transitioned to CONFIRMED"
    );
    await page.getByRole("link", { name: /ইনভয়েস প্রিন্ট/ }).first().click();
    await page.waitForURL("**/invoice");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-invoice.png") });
    report.journeys.push({
      step: "11. Admin Order Status Update & Printable Invoice",
      status: "PASS",
    });

    // Journey 12: Manage Products
    await page.goto(`${BASE}/admin/products`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /নতুন পিঠা বা কেক যোগ করুন/ }).click();
    await page.fill('input[name="name_bn"]', "গোকুল পিঠা স্পেশাল");
    await page.fill('input[name="name_en"]', "Gokul Pitha Special");
    await page.fill('input[name="slug"]', "gokul-pitha-special");
    await page.fill('input[name="short_description_bn"]', "খেজুর গুড়ের শিরায় ভেজানো নারিকেল পুরের গোকুল পিঠা।");
    await page.fill('textarea[name="description_bn"]', "গ্রামবাংলার ঐতিহ্যবাহী গোকুল পিঠা ঘরের রান্নাঘরে তৈরি।");
    await page.getByRole("button", { name: "পণ্য সংরক্ষণ করুন" }).click();
    await page.waitForTimeout(600);
    assert.ok(
      await page.getByText("গোকুল পিঠা স্পেশাল").first().isVisible(),
      "Journey 12: Created product visible in table"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-products.png") });
    report.journeys.push({
      step: "12. Admin Product Management (Create & Persist)",
      status: "PASS",
    });

    // Journey 13: Manage Seasonal Collections
    await page.goto(`${BASE}/admin/collections`, { waitUntil: "networkidle" });
    await page.fill('input[name="title_bn"]', "পৌষ সংক্রান্তি পিঠা মেলা");
    await page.fill('input[name="title_en"]', "Poush Sankranti Fair");
    await page.fill('textarea[name="description_bn"]', "পৌষ সংক্রান্তি উপলক্ষে বিশেষ ঘরোয়া পিঠা আয়োজন।");
    await page.getByRole("button", { name: "ক্যাম্পেইন সংরক্ষণ করুন" }).click();
    await page.waitForTimeout(600);
    assert.ok(
      await page.getByText("পৌষ সংক্রান্তি পিঠা মেলা").first().isVisible(),
      "Journey 13: Seasonal campaign created"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-collections.png") });
    report.journeys.push({
      step: "13. Admin Seasonal Collection Management",
      status: "PASS",
    });

    // Check Admin Settings & Audit Logs
    await page.goto(`${BASE}/admin/settings`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SHOT_DIR, "admin-settings.png") });

    await ctx.close();
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify(report, null, 2));

  // Fail script if any visual audit has console errors, broken images, or overflow > 1px
  const failures = report.visual.filter(
    (r) =>
      r.overflowPx > 1 ||
      r.brokenImgs.length > 0 ||
      r.consoleErrors.length > 0 ||
      r.pageErrors.length > 0 ||
      r.failedRequests.length > 0
  );
  if (failures.length > 0) {
    console.error("VISUAL / CONSOLE ISSUES DETECTED:", JSON.stringify(failures, null, 2));
    process.exit(2);
  }
}

run().catch((err) => {
  console.error("BROWSER QA ERROR:", err);
  process.exit(1);
});
