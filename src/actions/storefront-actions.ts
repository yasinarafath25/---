"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import {
  clearUserSessionCookie,
  createUserSessionCookie,
  requireCustomerSession,
  demoBlocked,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { Repository } from "@/lib/repositories/store";
import {
  contactMessageSchema,
  customerAddressSchema,
  loginSchema,
  passwordChangeSchema,
  registerCustomerSchema,
  reviewSubmissionSchema,
} from "@/lib/validations/schemas";

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
}

export async function registerCustomerAction(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit({
    key: `register:${ip}`,
    limit: 8,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return {
      ok: false,
      message: `অনুগ্রহ করে ${rl.retryAfterSec} সেকেন্ড পর পুনরায় চেষ্টা করুন।`,
    };
  }

  const parsed = registerCustomerSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "সঠিক তথ্য প্রদান করুন",
    };
  }

  try {
    const profile = (await Repository.registerCustomer(parsed.data));
    await createUserSessionCookie(profile.id);
    revalidatePath("/account");
    return { ok: true, message: "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "রেজিস্ট্রেশন ব্যর্থ হয়েছে",
    };
  }
}

export async function loginCustomerAction(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit({
    key: `login:${ip}`,
    limit: 12,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return {
      ok: false,
      message: `অতিরিক্ত চেষ্টার কারণে ${rl.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
    };
  }

  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "লগইন তথ্য দিন",
    };
  }

  const auth = (await Repository.authenticateUser(
    parsed.data.identifier,
    parsed.data.password
  ));
  if (!auth) {
    return {
      ok: false,
      message: "ইমেইল/মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়",
    };
  }

  await createUserSessionCookie(auth.profile.id);
  revalidatePath("/");
  return {
    ok: true,
    isAdmin: Boolean(auth.adminRole),
    message: "সফলভাবে লগইন হয়েছে",
  };
}

export async function logoutAction() {
  await clearUserSessionCookie();
  revalidatePath("/");
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const session = await requireCustomerSession();
  const full_name = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (full_name.length < 2) {
    return { ok: false, message: "অনুগ্রহ করে পূর্ণ নাম লিখুন" };
  }

  try {
    (await Repository.updateProfile(session.profile.id, { full_name, phone }));
    revalidatePath("/account");
    return { ok: true, message: "প্রোফাইল তথ্য আপডেট করা হয়েছে" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "আপডেট ব্যর্থ হয়েছে",
    };
  }
}

export async function changePasswordAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const session = await requireCustomerSession();
  const parsed = passwordChangeSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "সঠিক পাসওয়ার্ড দিন",
    };
  }

  try {
    (await Repository.changePassword(
      session.profile.id,
      parsed.data.current_password,
      parsed.data.new_password
    ));
    return { ok: true, message: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "পাসওয়ার্ড পরিবর্তন ব্যর্থ",
    };
  }
}

export async function addCustomerAddressAction(formData: FormData) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const session = await requireCustomerSession();
  const parsed = customerAddressSchema.safeParse({
    label: formData.get("label") || "বাসা",
    recipient_name: formData.get("recipient_name"),
    phone: formData.get("phone"),
    district: formData.get("district"),
    upazila: formData.get("upazila"),
    area: formData.get("area"),
    street_address: formData.get("street_address"),
    zone_id: formData.get("zone_id") || null,
    is_default: formData.get("is_default") === "on",
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "ঠিকানার তথ্যগুলো সঠিকভাবে দিন",
    };
  }

  (await Repository.addCustomerAddress(session.profile.id, {
    ...parsed.data,
    zone_id: parsed.data.zone_id ?? null,
  }));
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true, message: "নতুন ঠিকানা সংরক্ষিত হয়েছে" };
}

export async function deleteCustomerAddressAction(addressId: string) {
  const demo = await demoBlocked();
  if (demo) return demo;
  const session = await requireCustomerSession();
  (await Repository.deleteCustomerAddress(session.profile.id, addressId));
  revalidatePath("/account");
  return { ok: true };
}

export async function submitReviewAction(formData: FormData) {
  const session = await requireCustomerSession();
  const parsed = reviewSubmissionSchema.safeParse({
    product_id: formData.get("product_id"),
    order_id: formData.get("order_id"),
    rating: Number(formData.get("rating")),
    comment: formData.get("comment"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "রিভিউ তথ্য সঠিক নয়",
    };
  }

  try {
    const rev = (await Repository.submitCustomerReview({
      userId: session.profile.id,
      reviewerName: session.profile.full_name,
      productId: parsed.data.product_id,
      orderId: parsed.data.order_id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    }));
    revalidatePath("/");
    revalidatePath("/account");
    return {
      ok: true,
      message: rev.is_approved
        ? "আপনার যাচাইকৃত রিভিউ প্রকাশিত হয়েছে! ধন্যবাদ।"
        : "আপনার রিভিউ জমা হয়েছে; ডেলিভারি ও যাচাই শেষে প্রকাশিত হবে।",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "রিভিউ জমা দেওয়া যায়নি",
    };
  }
}

export async function submitContactMessageAction(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit({
    key: `contact:${ip}`,
    limit: 6,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return {
      ok: false,
      message: `অনুগ্রহ করে ${rl.retryAfterSec} সেকেন্ড পর আবার বার্তা পাঠান।`,
    };
  }

  const parsed = contactMessageSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "সঠিক তথ্য দিয়ে চেষ্টা করুন",
    };
  }

  (await Repository.submitContactMessage(parsed.data));
  revalidatePath("/admin/content");
  return {
    ok: true,
    message:
      "আপনার বার্তা আমাদের কাছে পৌঁছেছে। খুব শীঘ্রই আমরা ফোনে বা ইমেইলে যোগাযোগ করব।",
  };
}

export async function subscribeNewsletterAction(formData: FormData) {
  const ip = await getClientIp();
  const rl = await checkRateLimit({
    key: `newsletter:${ip}`,
    limit: 10,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return { ok: false, message: "অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন" };
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { ok: false, message: "অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন" };
  }
  (await Repository.subscribeNewsletter(email));
  return {
    ok: true,
    message: "মৌসুমী পিঠার আপডেট তালিকায় যুক্ত হওয়ার জন্য ধন্যবাদ!",
  };
}
