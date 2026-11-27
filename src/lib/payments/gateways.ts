import "server-only";
import crypto from "node:crypto";
import type { OrderWithDetails, PaymentMethod } from "@/types/domain";

/**
 * Official Bangladeshi Payment Gateway Integration Layer
 * Supports: Cash on Delivery (COD), bKash Tokenized Checkout, Nagad Merchant PGW, SSLCommerz v4.
 *
 * STRICT POLICY:
 * - Never invent credentials.
 * - Never simulate or fake a PAID transaction when credentials are missing.
 */

export interface GatewayInitResult {
  status: "COD_CONFIRMED" | "REDIRECT_REQUIRED" | "GATEWAY_NOT_CONFIGURED" | "GATEWAY_ERROR";
  redirectUrl?: string;
  providerPaymentId?: string;
  message_bn: string;
}

export function getPaymentGatewayReadiness(): Record<
  PaymentMethod,
  { configured: boolean; mode: "LIVE" | "SANDBOX" | "OFFLINE" | "UNCONFIGURED"; note_bn: string }
> {
  const bkashReady = Boolean(
    process.env.BKASH_BASE_URL &&
      process.env.BKASH_APP_KEY &&
      process.env.BKASH_APP_SECRET &&
      process.env.BKASH_USERNAME &&
      process.env.BKASH_PASSWORD
  );
  const nagadReady = Boolean(
    process.env.NAGAD_BASE_URL &&
      process.env.NAGAD_MERCHANT_ID &&
      process.env.NAGAD_PUBLIC_KEY &&
      process.env.NAGAD_PRIVATE_KEY
  );
  const sslReady = Boolean(
    process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWD
  );

  return {
    CASH_ON_DELIVERY: {
      configured: true,
      mode: "OFFLINE",
      note_bn: "পণ্য হাতে পেয়ে নগদে মূল্য পরিশোধ করুন",
    },
    BKASH: {
      configured: bkashReady,
      mode: bkashReady
        ? process.env.BKASH_BASE_URL?.includes("sandbox")
          ? "SANDBOX"
          : "LIVE"
        : "UNCONFIGURED",
      note_bn: bkashReady
        ? "অফিসিয়াল বিকাশ পেমেন্ট গেটওয়ে সক্রিয়"
        : "বিকাশ মার্চেন্ট API কী (.env) সংযুক্ত করা হলে অনলাইন পেমেন্ট চালু হবে",
    },
    NAGAD: {
      configured: nagadReady,
      mode: nagadReady
        ? process.env.NAGAD_BASE_URL?.includes("sandbox")
          ? "SANDBOX"
          : "LIVE"
        : "UNCONFIGURED",
      note_bn: nagadReady
        ? "অফিসিয়াল নগদ পেমেন্ট গেটওয়ে সক্রিয়"
        : "নগদ মার্চেন্ট PGW কী (.env) সংযুক্ত করা হলে অনলাইন পেমেন্ট চালু হবে",
    },
    SSLCOMMERZ: {
      configured: sslReady,
      mode: sslReady
        ? process.env.SSLCOMMERZ_IS_LIVE === "true"
          ? "LIVE"
          : "SANDBOX"
        : "UNCONFIGURED",
      note_bn: sslReady
        ? "কার্ড, মোবাইল ব্যাংকিং ও নেট ব্যাংকিং (SSLCommerz)"
        : "SSLCommerz Store ID ও Password (.env) সংযুক্ত করা হলে কার্ড পেমেন্ট চালু হবে",
    },
  };
}

function getBaseSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

/* ============================================================================
 * 1. bKash Tokenized Checkout v1.2.0-beta Official Flow
 * ========================================================================== */
async function getBkashIdToken(): Promise<string> {
  const baseUrl = process.env.BKASH_BASE_URL!;
  const res = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username: process.env.BKASH_USERNAME!,
      password: process.env.BKASH_PASSWORD!,
    },
    body: JSON.stringify({
      app_key: process.env.BKASH_APP_KEY!,
      app_secret: process.env.BKASH_APP_SECRET!,
    }),
    cache: "no-store",
  });
  const data = (await res.json()) as { id_token?: string; statusMessage?: string };
  if (!res.ok || !data.id_token) {
    throw new Error(data.statusMessage || "bKash token grant failed");
  }
  return data.id_token;
}

export async function initiateBkashPayment(
  order: OrderWithDetails
): Promise<GatewayInitResult> {
  const readiness = getPaymentGatewayReadiness().BKASH;
  if (!readiness.configured) {
    return {
      status: "GATEWAY_NOT_CONFIGURED",
      message_bn:
        "বিকাশ পেমেন্ট গেটওয়ের API ক্রেডেনশিয়াল এখনও সার্ভার পরিবেশে (.env) যুক্ত করা হয়নি। অর্ডারটি 'UNPAID' হিসেবে সংরক্ষিত হয়েছে; অনুগ্রহ করে ক্যাশ অন ডেলিভারি নির্বাচন করুন অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।",
    };
  }

  try {
    const idToken = await getBkashIdToken();
    const baseUrl = process.env.BKASH_BASE_URL!;
    const callbackURL = `${getBaseSiteUrl()}/api/payments/bkash/callback?orderId=${encodeURIComponent(
      order.id
    )}`;

    const res = await fetch(`${baseUrl}/tokenized/checkout/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: idToken,
        "X-APP-Key": process.env.BKASH_APP_KEY!,
      },
      body: JSON.stringify({
        mode: "0011",
        payerReference: order.customer_phone,
        callbackURL,
        amount: order.total_amount.toFixed(2),
        currency: "BDT",
        intent: "sale",
        merchantInvoiceNumber: order.order_number,
      }),
      cache: "no-store",
    });

    const data = (await res.json()) as {
      bkashURL?: string;
      paymentID?: string;
      statusMessage?: string;
    };

    if (!res.ok || !data.bkashURL || !data.paymentID) {
      return {
        status: "GATEWAY_ERROR",
        message_bn: data.statusMessage || "বিকাশ সেশন তৈরি করতে সমস্যা হয়েছে",
      };
    }

    return {
      status: "REDIRECT_REQUIRED",
      redirectUrl: data.bkashURL,
      providerPaymentId: data.paymentID,
      message_bn: "বিকাশ পেমেন্ট পেজে নিয়ে যাওয়া হচ্ছে...",
    };
  } catch (err) {
    return {
      status: "GATEWAY_ERROR",
      message_bn:
        err instanceof Error ? err.message : "বিকাশ গেটওয়ে সংযোগে ত্রুটি",
    };
  }
}

export async function verifyBkashCallback(
  paymentID: string,
  expectedAmount: number
): Promise<{
  verified: boolean;
  trxID?: string;
  reason?: string;
}> {
  const readiness = getPaymentGatewayReadiness().BKASH;
  if (!readiness.configured) {
    return { verified: false, reason: "BKASH_NOT_CONFIGURED" };
  }

  const idToken = await getBkashIdToken();
  const baseUrl = process.env.BKASH_BASE_URL!;

  const res = await fetch(`${baseUrl}/tokenized/checkout/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: idToken,
      "X-APP-Key": process.env.BKASH_APP_KEY!,
    },
    body: JSON.stringify({ paymentID }),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    transactionStatus?: string;
    trxID?: string;
    amount?: string;
    currency?: string;
    statusMessage?: string;
  };

  const paidAmount = Number(data.amount ?? 0);
  if (
    data.transactionStatus === "Completed" &&
    data.trxID &&
    data.currency === "BDT" &&
    Math.abs(paidAmount - expectedAmount) < 0.01
  ) {
    return { verified: true, trxID: data.trxID };
  }

  return {
    verified: false,
    reason: data.statusMessage || "bKash transaction was not completed",
  };
}

/* ============================================================================
 * 2. SSLCommerz Official v4 Session & Validation API
 * ========================================================================== */
function getSslBaseUrl(): string {
  return process.env.SSLCOMMERZ_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";
}

export async function initiateSslCommerzPayment(
  order: OrderWithDetails
): Promise<GatewayInitResult> {
  const readiness = getPaymentGatewayReadiness().SSLCOMMERZ;
  if (!readiness.configured) {
    return {
      status: "GATEWAY_NOT_CONFIGURED",
      message_bn:
        "SSLCommerz ক্রেডেনশিয়াল (.env) এখনও সংযুক্ত করা হয়নি। অর্ডারটি সংরক্ষিত হয়েছে; ক্যাশ অন ডেলিভারি ব্যবহার করতে পারেন।",
    };
  }

  const siteUrl = getBaseSiteUrl();
  const formData = new URLSearchParams({
    store_id: process.env.SSLCOMMERZ_STORE_ID!,
    store_passwd: process.env.SSLCOMMERZ_STORE_PASSWD!,
    total_amount: order.total_amount.toFixed(2),
    currency: "BDT",
    tran_id: order.order_number,
    success_url: `${siteUrl}/api/payments/sslcommerz/callback?status=success&orderId=${encodeURIComponent(order.id)}`,
    fail_url: `${siteUrl}/api/payments/sslcommerz/callback?status=fail&orderId=${encodeURIComponent(order.id)}`,
    cancel_url: `${siteUrl}/api/payments/sslcommerz/callback?status=cancel&orderId=${encodeURIComponent(order.id)}`,
    ipn_url: `${siteUrl}/api/payments/sslcommerz/ipn`,
    shipping_method: "Courier",
    product_name: order.items.map((i) => i.product_name_en_snapshot).join(", ").slice(0, 240),
    product_category: "Homemade Food",
    product_profile: "general",
    cus_name: order.customer_name,
    cus_email: order.customer_email || "customer@ghoroapithaghor.bd",
    cus_add1: order.delivery_address,
    cus_city: order.district,
    cus_country: "Bangladesh",
    cus_phone: order.customer_phone,
    ship_name: order.customer_name,
    ship_add1: order.delivery_address,
    ship_city: order.district,
    ship_postcode: "1200",
    ship_country: "Bangladesh",
  });

  try {
    const res = await fetch(`${getSslBaseUrl()}/gwprocess/v4/api.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
      cache: "no-store",
    });

    const data = (await res.json()) as {
      status?: string;
      GatewayPageURL?: string;
      sessionkey?: string;
      failedreason?: string;
    };

    if (data.status === "SUCCESS" && data.GatewayPageURL) {
      return {
        status: "REDIRECT_REQUIRED",
        redirectUrl: data.GatewayPageURL,
        providerPaymentId: data.sessionkey,
        message_bn: "SSLCommerz নিরাপদ পেমেন্ট গেটওয়েতে নিয়ে যাওয়া হচ্ছে...",
      };
    }

    return {
      status: "GATEWAY_ERROR",
      message_bn: data.failedreason || "SSLCommerz সেশন তৈরি ব্যর্থ হয়েছে",
    };
  } catch (err) {
    return {
      status: "GATEWAY_ERROR",
      message_bn:
        err instanceof Error ? err.message : "SSLCommerz সংযোগে সমস্যা হয়েছে",
    };
  }
}

export async function verifySslCommerzValId(
  valId: string,
  expectedOrderNumber: string,
  expectedAmount: number
): Promise<{ verified: boolean; bankTranId?: string; reason?: string }> {
  const readiness = getPaymentGatewayReadiness().SSLCOMMERZ;
  if (!readiness.configured) {
    return { verified: false, reason: "SSLCOMMERZ_NOT_CONFIGURED" };
  }

  const url = new URL(`${getSslBaseUrl()}/validator/api/validationserverAPI.php`);
  url.searchParams.set("val_id", valId);
  url.searchParams.set("store_id", process.env.SSLCOMMERZ_STORE_ID!);
  url.searchParams.set("store_passwd", process.env.SSLCOMMERZ_STORE_PASSWD!);
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString(), { cache: "no-store" });
  const data = (await res.json()) as {
    status?: string;
    tran_id?: string;
    amount?: string;
    currency_type?: string;
    bank_tran_id?: string;
  };

  const validStatus = data.status === "VALID" || data.status === "VALIDATED";
  const amountMatches = Math.abs(Number(data.amount ?? 0) - expectedAmount) < 0.01;
  const orderMatches = data.tran_id === expectedOrderNumber;

  if (validStatus && amountMatches && orderMatches) {
    return { verified: true, bankTranId: data.bank_tran_id };
  }

  return {
    verified: false,
    reason: "SSLCommerz server validation mismatch",
  };
}

/* ============================================================================
 * 3. Nagad Official Merchant PGW Flow
 * ========================================================================== */
export async function initiateNagadPayment(
  order: OrderWithDetails
): Promise<GatewayInitResult> {
  const readiness = getPaymentGatewayReadiness().NAGAD;
  if (!readiness.configured) {
    return {
      status: "GATEWAY_NOT_CONFIGURED",
      message_bn:
        "নগদ মার্চেন্ট PGW ক্রেডেনশিয়াল (.env) এখনও সংযুক্ত করা হয়নি। অর্ডারটি সংরক্ষিত হয়েছে; ক্যাশ অন ডেলিভারি নির্বাচন করতে পারেন।",
    };
  }

  try {
    const merchantId = process.env.NAGAD_MERCHANT_ID!;
    const baseUrl = process.env.NAGAD_BASE_URL!.replace(/\/$/, "");
    const dateTime = new Date()
      .toISOString()
      .replace(/[-:TZ.]/g, "")
      .slice(0, 14);
    const challenge = crypto.randomBytes(20).toString("hex");

    const sensitiveInit = JSON.stringify({
      merchantId,
      datetime: dateTime,
      orderId: order.order_number,
      challenge,
    });

    const encryptedData = crypto
      .publicEncrypt(
        {
          key: process.env.NAGAD_PUBLIC_KEY!,
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(sensitiveInit)
      )
      .toString("base64");

    const signature = crypto
      .createSign("SHA256")
      .update(sensitiveInit)
      .sign(process.env.NAGAD_PRIVATE_KEY!, "base64");

    const res = await fetch(
      `${baseUrl}/check-out/initialize/${merchantId}/${order.order_number}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-KM-Api-Version": "v-0.2.0",
          "X-KM-IP-V4": "127.0.0.1",
          "X-KM-Client-Type": "PC_WEB",
        },
        body: JSON.stringify({
          dateTime,
          sensitiveData: encryptedData,
          signature,
        }),
        cache: "no-store",
      }
    );

    const data = (await res.json()) as {
      callBackUrl?: string;
      paymentReferenceId?: string;
      message?: string;
    };

    if (!res.ok || !data.callBackUrl) {
      return {
        status: "GATEWAY_ERROR",
        message_bn: data.message || "নগদ পেমেন্ট সেশন তৈরি ব্যর্থ হয়েছে",
      };
    }

    return {
      status: "REDIRECT_REQUIRED",
      redirectUrl: data.callBackUrl,
      providerPaymentId: data.paymentReferenceId,
      message_bn: "নগদ পেমেন্ট গেটওয়েতে নিয়ে যাওয়া হচ্ছে...",
    };
  } catch (err) {
    return {
      status: "GATEWAY_ERROR",
      message_bn: err instanceof Error ? err.message : "নগদ সংযোগে ত্রুটি",
    };
  }
}

export async function verifyNagadPayment(
  paymentRefId: string,
  expectedOrderNumber: string,
  expectedAmount: number
): Promise<{ verified: boolean; trxId?: string; reason?: string }> {
  const readiness = getPaymentGatewayReadiness().NAGAD;
  if (!readiness.configured) {
    return { verified: false, reason: "NAGAD_NOT_CONFIGURED" };
  }

  const baseUrl = process.env.NAGAD_BASE_URL!.replace(/\/$/, "");
  const res = await fetch(`${baseUrl}/verify/payment/${encodeURIComponent(paymentRefId)}`, {
    cache: "no-store",
  });
  const data = (await res.json()) as {
    status?: string;
    orderId?: string;
    amount?: string;
    issuerPaymentRefNo?: string;
  };

  if (
    data.status === "Success" &&
    data.orderId === expectedOrderNumber &&
    Math.abs(Number(data.amount ?? 0) - expectedAmount) < 0.01
  ) {
    return { verified: true, trxId: data.issuerPaymentRefNo };
  }

  return { verified: false, reason: "Nagad payment verification failed" };
}

export async function initiateOrderPayment(
  order: OrderWithDetails
): Promise<GatewayInitResult> {
  switch (order.payment_method) {
    case "CASH_ON_DELIVERY":
      return {
        status: "COD_CONFIRMED",
        message_bn: "ক্যাশ অন ডেলিভারিতে আপনার অর্ডার নিশ্চিত হয়েছে।",
      };
    case "BKASH":
      return initiateBkashPayment(order);
    case "NAGAD":
      return initiateNagadPayment(order);
    case "SSLCOMMERZ":
      return initiateSslCommerzPayment(order);
  }
}
