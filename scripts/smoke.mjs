// Route smoke test against a running server (same idea as FreshMart).
//   BASE_URL=https://your-domain npm run smoke     (default http://localhost:3000)
const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

const checks = [
  ["/api/health", 200, (b) => b.includes('"db":"ok"')],
  ["/", 200],
  ["/shop", 200],
  ["/category/winter-pitha", 200],
  ["/product/khejur-gurer-bhapa-pitha", 200],
  ["/cart", 200],
  ["/checkout", 200],
  ["/track-order", 200],
  ["/about", 200],
  ["/contact", 200],
  ["/policies/privacy-policy", 200],
  ["/account/login", 200],
  ["/admin/login", 200],
  ["/sitemap.xml", 200],
  ["/robots.txt", 200],
  ["/admin", 307],
  ["/api/admin/export?type=orders", 401],
  ["/this-page-does-not-exist", 404],
];

let failed = 0;
for (const [path, expected, bodyCheck] of checks) {
  const started = Date.now();
  try {
    const res = await fetch(base + path, { redirect: "manual" });
    const body = bodyCheck ? await res.text() : "";
    const ok = res.status === expected && (!bodyCheck || bodyCheck(body));
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${res.status} ${path} (${Date.now() - started} ms)${ok ? "" : ` — expected ${expected}`}`);
  } catch (e) {
    failed++;
    console.log(`✗ ERR ${path} — ${e instanceof Error ? e.message : e}`);
  }
}
console.log(failed ? `\n${failed} check(s) failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
