import "server-only";
import type { OrderWithDetails } from "@/types/domain";
import { formatBDT } from "@/lib/utils";
import { PAYMENT_METHOD_BN } from "@/lib/labels";

/**
 * Telegram alerts for the kitchen team (same as FreshMart).
 *   TELEGRAM_BOT_TOKEN — from @BotFather
 *   TELEGRAM_CHAT_ID   — chat / group id (comma-separate several)
 * Failures are logged and never block checkout.
 */
function config() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatIds = (process.env.TELEGRAM_CHAT_ID ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  return { token, chatIds };
}

export function telegramStatus() {
  const { token, chatIds } = config();
  return { ready: !!token && chatIds.length > 0 };
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function sendTelegram(html: string): Promise<{ ok: boolean; error?: string }> {
  const { token, chatIds } = config();
  if (!token || chatIds.length === 0) return { ok: false, error: "Telegram is not configured" };
  const base = process.env.TELEGRAM_API_BASE ?? "https://api.telegram.org";
  const results = await Promise.all(
    chatIds.map(async (chat_id) => {
      try {
        const res = await fetch(`${base}/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id,
            text: html,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
          signal: AbortSignal.timeout(8000),
        });
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
        return res.ok && json.ok ? { ok: true } : { ok: false, error: json.description ?? `HTTP ${res.status}` };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "Network error" };
      }
    })
  );
  const failed = results.find((r) => !r.ok);
  if (failed) {
    console.error("[telegram] send failed:", failed.error);
    return { ok: false, error: failed.error };
  }
  return { ok: true };
}

/** 🛒 New order alert with items, totals, address and a link to the admin page. */
export async function notifyNewOrder(order: OrderWithDetails): Promise<void> {
  if (!telegramStatus().ready) return;
  try {
    const appUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const link = `${appUrl}/admin/orders/${order.id}`;
    const isLocal = /^https?:\/\/(localhost|127\.|10\.|192\.168\.)/i.test(link);
    const items = order.items
      .map(
        (i) =>
          `• ${esc(i.product_name_bn_snapshot)}${i.variant_label_snapshot ? ` (${esc(i.variant_label_snapshot)})` : ""} × ${i.quantity} = ${esc(formatBDT(i.line_total))}${
            i.customization_snapshot?.message_on_cake
              ? `\n   🎂 “${esc(i.customization_snapshot.message_on_cake)}”`
              : ""
          }`
      )
      .join("\n");
    const lines = [
      `🛒 <b>নতুন অর্ডার ${esc(order.order_number)}</b>`,
      "",
      `👤 ${esc(order.customer_name)} · ${esc(order.customer_phone)}`,
      `📍 ${esc([order.delivery_address, order.area, order.upazila, order.district].join(", "))}`,
      `🚚 ${esc(order.delivery_zone_name)} · ${esc(order.delivery_date)} · ${esc(order.delivery_time_slot)}`,
      "",
      items,
      "",
      order.discount_amount
        ? `ছাড়${order.coupon_code_snapshot ? ` (${esc(order.coupon_code_snapshot)})` : ""}: −${esc(formatBDT(order.discount_amount))}`
        : "",
      `ডেলিভারি: ${esc(formatBDT(order.delivery_charge))}`,
      `<b>মোট: ${esc(formatBDT(order.total_amount))}</b> · ${esc(PAYMENT_METHOD_BN[order.payment_method])}`,
      order.delivery_instructions ? `📝 ${esc(order.delivery_instructions)}` : "",
      "",
      isLocal ? `👉 ${esc(link)}` : `👉 <a href="${esc(link)}">অ্যাডমিনে খুলুন</a>`,
    ];
    await sendTelegram(lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n").trim());
  } catch (e) {
    console.error("[telegram] notifyNewOrder failed", e);
  }
}
