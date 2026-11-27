/**
 * Public read-only demo admin (for showing the project on a portfolio).
 *
 * Set NEXT_PUBLIC_DEMO_ADMIN_EMAIL + NEXT_PUBLIC_DEMO_ADMIN_PASSWORD on Render.
 * The seed creates/refreshes that account with every admin page visible, the
 * admin login page shows the credentials, and every write is refused for it.
 * Both values are public on purpose — never reuse a real password here.
 */
export const DEMO_ADMIN_EMAIL = (process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL ?? "").trim().toLowerCase();
export const DEMO_ADMIN_PASSWORD = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "";

export const DEMO_BLOCK_MESSAGE =
  "ডেমো মোড: এখানে সব কিছু দেখা যাবে, কিন্তু কোনো পরিবর্তন সংরক্ষণ হবে না।";

export function isDemoEmail(email: string | null | undefined): boolean {
  return Boolean(DEMO_ADMIN_EMAIL) && (email ?? "").trim().toLowerCase() === DEMO_ADMIN_EMAIL;
}
