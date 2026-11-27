"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  createUserSessionCookie,
  requireAdminSession,
  demoBlocked,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { Repository } from "@/lib/repositories/store";
import { adminProductInputSchema, loginSchema } from "@/lib/validations/schemas";
import { isSeasonKey } from "@/lib/seasons";
import type { OrderStatus, PaymentStatus } from "@/types/domain";

export async function adminLoginAction(formData: FormData) {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimit({
    key: `admin-login:${ip}`,
    limit: 8,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return {
      ok: false,
      message: `অতিরিক্ত চেষ্টার কারণে ${rl.retryAfterSec} সেকেন্ড অপেক্ষা করুন।`,
    };
  }

  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: "ইমেইল ও পাসওয়ার্ড প্রদান করুন" };
  }

  const auth = (await Repository.authenticateUser(
    parsed.data.identifier,
    parsed.data.password
  ));
  if (!auth || !auth.adminRole) {
    return {
      ok: false,
      message: "অ্যাডমিন অনুমোদন পাওয়া যায়নি অথবা লগইন তথ্য ভুল",
    };
  }

  await createUserSessionCookie(auth.profile.id);
  revalidatePath("/admin");
  return { ok: true, role: auth.adminRole };
}

export async function upsertProductAction(raw: Record<string, unknown>) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("catalog:write");
  const parsed = adminProductInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "পণ্যের তথ্যগুলো যাচাই করুন",
    };
  }

  try {
    const saved = (await Repository.upsertProduct(parsed.data, {
      userId: admin.profile.id,
      role: admin.adminRole,
    }));
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/product/${saved.slug}`);
    revalidatePath("/admin/products");
    return { ok: true, product: saved, message: "পণ্য সফলভাবে সংরক্ষিত হয়েছে" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "পণ্য সংরক্ষণ ব্যর্থ",
    };
  }
}

export async function deleteProductAction(productId: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("catalog:write");
  (await Repository.deleteProduct(productId, {
    userId: admin.profile.id,
    role: admin.adminRole,
  }));
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { ok: true, message: "পণ্য মুছে ফেলা হয়েছে" };
}

export async function upsertCategoryAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("catalog:write");
  const id = String(formData.get("id") ?? "").trim() || undefined;
  const name_bn = String(formData.get("name_bn") ?? "").trim();
  const name_en = String(formData.get("name_en") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim() || undefined;
  const description_bn = String(formData.get("description_bn") ?? "").trim();
  const image_url =
    String(formData.get("image_url") ?? "").trim() ||
    "/images/products/bhapa-pitha.jpg";
  const is_active = formData.get("is_active") !== "false";

  if (!name_bn || !name_en) {
    return { ok: false, message: "বাংলা ও ইংরেজি নাম আবশ্যক" };
  }

  try {
    (await Repository.upsertCategory(
      { id, name_bn, name_en, slug, description_bn, image_url, is_active },
      { userId: admin.profile.id, role: admin.adminRole }
    ));
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে",
    };
  }
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { ok: true, message: "ক্যাটাগরি সংরক্ষিত হয়েছে" };
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  nextStatus: OrderStatus;
  paymentStatus?: PaymentStatus;
  note?: string;
}) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("orders:write");
  try {
    (await Repository.updateOrderStatus({
      ...params,
      actor: { userId: admin.profile.id, role: admin.adminRole },
    }));
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${params.orderId}`);
    revalidatePath("/account");
    return { ok: true, message: "অর্ডার স্ট্যাটাস আপডেট হয়েছে" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "স্ট্যাটাস আপডেট ব্যর্থ",
    };
  }
}

export async function upsertSeasonalCollectionAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("content:write");
  const id = String(formData.get("id") ?? "").trim() || undefined;
  const title_bn = String(formData.get("title_bn") ?? "").trim();
  const title_en = String(formData.get("title_en") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim() || undefined;
  const subtitle_bn = String(formData.get("subtitle_bn") ?? "").trim();
  const description_bn = String(formData.get("description_bn") ?? "").trim();
  const badge_text =
    String(formData.get("badge_text") ?? "").trim() || "মৌসুমী আয়োজন";
  const starts_at = String(formData.get("starts_at") ?? "").trim() || null;
  const ends_at = String(formData.get("ends_at") ?? "").trim() || null;
  const is_active = formData.get("is_active") === "on";
  const is_featured_home = formData.get("is_featured_home") === "on";
  const product_ids = formData.getAll("product_ids").map(String);
  const banner_url = String(formData.get("banner_url") ?? "").trim() || undefined;

  if (!title_bn || !title_en) {
    return { ok: false, message: "কালেকশনের বাংলা ও ইংরেজি নাম দিন" };
  }

  try {
    (await Repository.upsertSeasonalCollection(
      {
        id,
        title_bn,
        title_en,
        slug,
        subtitle_bn,
        description_bn,
        badge_text,
        starts_at,
        ends_at,
        is_active,
        is_featured_home,
        product_ids,
        ...(banner_url ? { banner_url } : {}),
      },
      { userId: admin.profile.id, role: admin.adminRole }
    ));
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে",
    };
  }
  revalidatePath("/");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/admin/collections");
  return { ok: true, message: "মৌসুমী কালেকশন সংরক্ষিত হয়েছে" };
}

export async function toggleSeasonalCollectionAction(
  collectionId: string,
  nextActive: boolean
) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("content:write");
  const existing = (await Repository.getSeasonalCollections(true)).find(
    (c) => c.id === collectionId
  );
  if (!existing) return { ok: false, message: "কালেকশন পাওয়া যায়নি" };
  (await Repository.upsertSeasonalCollection(
    {
      id: existing.id,
      title_bn: existing.title_bn,
      title_en: existing.title_en,
      slug: existing.slug,
      is_active: nextActive,
    },
    { userId: admin.profile.id, role: admin.adminRole }
  ));
  revalidatePath("/");
  revalidatePath(`/collections/${existing.slug}`);
  revalidatePath("/admin/collections");
  return { ok: true };
}

export async function upsertCouponAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("catalog:write");
  const id = String(formData.get("id") ?? "").trim() || undefined;
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const title_bn = String(formData.get("title_bn") ?? "").trim();
  const discount_type =
    formData.get("discount_type") === "FIXED" ? "FIXED" : "PERCENTAGE";
  const discount_value = Number(formData.get("discount_value") ?? 0);
  const min_order_amount = Number(formData.get("min_order_amount") ?? 0);
  const maxRaw = String(formData.get("max_discount_amount") ?? "").trim();
  const max_discount_amount = maxRaw ? Number(maxRaw) : null;
  const limitRaw = String(formData.get("usage_limit") ?? "").trim();
  const usage_limit = limitRaw ? Number(limitRaw) : null;
  const expires_at = String(formData.get("expires_at") ?? "").trim() || null;
  const is_active = formData.get("is_active") === "on";

  if (!code || !title_bn || discount_value <= 0) {
    return { ok: false, message: "কুপন কোড, বিবরণ ও ছাড়ের পরিমাণ সঠিকভাবে দিন" };
  }

  try {
    (await Repository.upsertCoupon(
      {
        id,
        code,
        title_bn,
        discount_type,
        discount_value,
        min_order_amount,
        max_discount_amount,
        usage_limit,
        starts_at: null,
        expires_at,
        is_active,
      },
      { userId: admin.profile.id, role: admin.adminRole }
    ));
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে",
    };
  }
  revalidatePath("/admin/promotions");
  return { ok: true, message: "কুপন সংরক্ষিত হয়েছে" };
}

export async function upsertDeliveryZoneAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("catalog:write");
  const id = String(formData.get("id") ?? "").trim() || undefined;
  const name_bn = String(formData.get("name_bn") ?? "").trim();
  const name_en = String(formData.get("name_en") ?? "").trim();
  const district = String(formData.get("district") ?? "").trim();
  const upazila = String(formData.get("upazila") ?? "").trim();
  const areas = String(formData.get("areas") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const estimated_hours =
    String(formData.get("estimated_hours") ?? "").trim() || "৪–৮ ঘণ্টা";
  const base_charge = Number(formData.get("base_charge") ?? 80);
  const freeRaw = String(formData.get("free_delivery_min_order") ?? "").trim();
  const free_delivery_min_order = freeRaw ? Number(freeRaw) : null;
  const allow_cod = formData.get("allow_cod") === "on";
  const allow_perishable = formData.get("allow_perishable") === "on";
  const is_active = formData.get("is_active") === "on";

  if (!name_bn || !district) {
    return { ok: false, message: "জোনের নাম ও জেলা আবশ্যক" };
  }

  try {
    (await Repository.upsertDeliveryZone(
      {
        id,
        name_bn,
        name_en: name_en || name_bn,
        district,
        upazila: upazila || district,
        areas,
        estimated_hours,
        allow_cod,
        allow_perishable,
        is_active,
        base_charge,
        free_delivery_min_order,
      },
      { userId: admin.profile.id, role: admin.adminRole }
    ));
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে",
    };
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/admin/delivery");
  return { ok: true, message: "ডেলিভারি জোন আপডেট হয়েছে" };
}

export async function upsertBannerAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("content:write");
  const id = String(formData.get("id") ?? "").trim() || undefined;
  const placement =
    (formData.get("placement") as "HERO" | "PROMO" | "GALLERY") || "HERO";
  const eyebrow_bn = String(formData.get("eyebrow_bn") ?? "").trim();
  const title_bn = String(formData.get("title_bn") ?? "").trim();
  const subtitle_bn = String(formData.get("subtitle_bn") ?? "").trim();
  const cta_label_bn =
    String(formData.get("cta_label_bn") ?? "").trim() || "দেখুন";
  const cta_href = String(formData.get("cta_href") ?? "").trim() || "/shop";
  const image_url =
    String(formData.get("image_url") ?? "").trim() ||
    "/images/hero-bengali-kitchen.jpg";
  const is_active = formData.get("is_active") === "on";

  if (!title_bn) {
    return { ok: false, message: "ব্যানারের শিরোনাম দিন" };
  }

  try {
    (await Repository.upsertBanner(
      {
        id,
        placement,
        eyebrow_bn,
        title_bn,
        subtitle_bn,
        cta_label_bn,
        cta_href,
        image_url,
        is_active,
        sort_order: Number(formData.get("sort_order") ?? 1) || 1,
      },
      { userId: admin.profile.id, role: admin.adminRole }
    ));
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে",
    };
  }
  revalidatePath("/");
  revalidatePath("/admin/content");
  return { ok: true, message: "ব্যানার আপডেট হয়েছে" };
}

export async function moderateReviewAction(reviewId: string, approve: boolean) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("content:write");
  (await Repository.moderateReview(reviewId, approve, {
    userId: admin.profile.id,
    role: admin.adminRole,
  }));
  revalidatePath("/");
  revalidatePath("/admin/content");
  return { ok: true };
}

export async function resolveContactMessageAction(messageId: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("content:write");
  (await Repository.resolveContactMessage(messageId, {
    userId: admin.profile.id,
    role: admin.adminRole,
  }));
  revalidatePath("/admin/content");
  return { ok: true };
}

export async function updateSiteSettingsAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const admin = await requireAdminSession("settings:write");
  (await Repository.updateSiteSettings(
    {
      business_name_bn: String(formData.get("business_name_bn") ?? "").trim(),
      business_name_en: String(formData.get("business_name_en") ?? "").trim(),
      tagline_bn: String(formData.get("tagline_bn") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      whatsapp: String(formData.get("whatsapp") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      address_bn: String(formData.get("address_bn") ?? "").trim(),
      business_hours_bn: String(formData.get("business_hours_bn") ?? "").trim(),
      facebook_url: String(formData.get("facebook_url") ?? "").trim(),
      instagram_url: String(formData.get("instagram_url") ?? "").trim(),
      announcement_bn: String(formData.get("announcement_bn") ?? "").trim(),
      announcement_active: formData.get("announcement_active") === "on",
      season_override: isSeasonKey(formData.get("season_override"))
        ? String(formData.get("season_override"))
        : null,
      default_prep_hours: Number(formData.get("default_prep_hours") ?? 4),
      enable_cod: formData.get("enable_cod") === "on",
      enable_bkash: formData.get("enable_bkash") === "on",
      enable_nagad: formData.get("enable_nagad") === "on",
      enable_sslcommerz: formData.get("enable_sslcommerz") === "on",
      seo_default_title: String(formData.get("seo_default_title") ?? "").trim(),
      seo_default_description: String(
        formData.get("seo_default_description") ?? ""
      ).trim(),
    },
    { userId: admin.profile.id, role: admin.adminRole }
  ));
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/seasons");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/checkout");
  revalidatePath("/admin/settings");
  return { ok: true, message: "সাইট সেটিংস সফলভাবে সংরক্ষিত হয়েছে" };
}

/* ------------------------------------------------------------------ */
/* Extended admin actions: delete / toggle / staff / customers / notes */
/* ------------------------------------------------------------------ */

type ActionResult = { ok: boolean; message: string };

async function runAdmin(
  permission: string,
  paths: string[],
  successMessage: string,
  fn: (actor: { userId: string; role: string }) => unknown | Promise<unknown>
): Promise<ActionResult> {
  const admin = await requireAdminSession(permission);
  try {
    await fn({ userId: admin.profile.id, role: admin.adminRole });
    for (const p of paths) revalidatePath(p);
    return { ok: true, message: successMessage };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "কার্যক্রম ব্যর্থ হয়েছে",
    };
  }
}

export async function deleteCategoryAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/", "/shop", "/admin/categories"], "ক্যাটাগরি মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteCategory(id, a))
  );
}

export async function toggleCategoryAction(id: string, active: boolean) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/", "/shop", "/admin/categories"], active ? "ক্যাটাগরি সক্রিয় করা হয়েছে" : "ক্যাটাগরি নিষ্ক্রিয় করা হয়েছে", async (a) =>
    (await Repository.setCategoryActive(id, active, a))
  );
}

export async function deleteCollectionAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("content:write", ["/", "/admin/collections"], "কালেকশন মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteSeasonalCollection(id, a))
  );
}

export async function deleteCouponAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/admin/promotions"], "কুপন মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteCoupon(id, a))
  );
}

export async function toggleCouponAction(id: string, active: boolean) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/admin/promotions"], active ? "কুপন সক্রিয় করা হয়েছে" : "কুপন নিষ্ক্রিয় করা হয়েছে", async (a) =>
    (await Repository.setCouponActive(id, active, a))
  );
}

export async function deleteDeliveryZoneAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/cart", "/checkout", "/admin/delivery"], "ডেলিভারি জোন মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteDeliveryZone(id, a))
  );
}

export async function toggleDeliveryZoneAction(id: string, active: boolean) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("catalog:write", ["/cart", "/checkout", "/admin/delivery"], active ? "জোন সক্রিয় করা হয়েছে" : "জোন নিষ্ক্রিয় করা হয়েছে", async (a) =>
    (await Repository.setDeliveryZoneActive(id, active, a))
  );
}

export async function deleteBannerAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("content:write", ["/", "/admin/content"], "ব্যানার মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteBanner(id, a))
  );
}

export async function deleteReviewAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("content:write", ["/", "/admin/content"], "রিভিউ মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteReview(id, a))
  );
}

export async function deleteContactMessageAction(id: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("content:write", ["/admin/content"], "বার্তা মুছে ফেলা হয়েছে", async (a) =>
    (await Repository.deleteContactMessage(id, a))
  );
}

export async function updateOrderNoteAction(orderId: string, note: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("orders:write", ["/admin/orders", `/admin/orders/${orderId}`], "অভ্যন্তরীণ নোট সংরক্ষিত হয়েছে", async (a) =>
    (await Repository.updateOrderAdminNote(orderId, note.slice(0, 1000), a))
  );
}

export async function toggleCustomerActiveAction(userId: string, active: boolean) {
  const demo = await demoBlocked();
  if (demo) return demo;
  return runAdmin("orders:write", ["/admin/customers", `/admin/customers/${userId}`], active ? "গ্রাহক অ্যাকাউন্ট সক্রিয় করা হয়েছে" : "গ্রাহক অ্যাকাউন্ট স্থগিত করা হয়েছে", async (a) =>
    (await Repository.setCustomerActive(userId, active, a))
  );
}

const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER", "CONTENT_MANAGER"] as const;
type StaffRole = (typeof STAFF_ROLES)[number];
function parseRole(v: unknown): StaffRole | null {
  return STAFF_ROLES.includes(v as StaffRole) ? (v as StaffRole) : null;
}

export async function createStaffAction(formData: FormData): Promise<ActionResult> {
  const demo = await demoBlocked();
  if (demo) return demo;
  const full_name = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = parseRole(formData.get("role"));
  if (!full_name || !email.includes("@") || !phone || !role) {
    return { ok: false, message: "নাম, ইমেইল, মোবাইল ও ভূমিকা সঠিকভাবে দিন" };
  }
  if (password.length < 10) {
    return { ok: false, message: "পাসওয়ার্ড কমপক্ষে ১০ অক্ষরের হতে হবে" };
  }
  return runAdmin("admin:manage_roles", ["/admin/staff"], "নতুন স্টাফ যুক্ত হয়েছে", async (a) =>
    (await Repository.createStaffUser({ full_name, email, phone, password, role }, a))
  );
}

export async function updateStaffAction(
  adminId: string,
  patch: { role?: string; is_active?: boolean }
): Promise<ActionResult> {
  const demo = await demoBlocked();
  if (demo) return demo;
  const role = patch.role ? parseRole(patch.role) : undefined;
  if (patch.role && !role) return { ok: false, message: "অবৈধ ভূমিকা" };
  return runAdmin("admin:manage_roles", ["/admin/staff"], "স্টাফ তথ্য আপডেট হয়েছে", async (a) =>
    (await Repository.updateStaffUser(adminId, { role: role ?? undefined, is_active: patch.is_active }, a))
  );
}
