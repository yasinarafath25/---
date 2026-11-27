import { z } from "zod";
import { isValidBDPhone, normalizeBDPhone } from "@/lib/utils";

export const bdPhoneSchema = z
  .string()
  .min(11, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX)")
  .transform((v) => normalizeBDPhone(v))
  .refine((v) => isValidBDPhone(v), {
    message: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (013–019 দিয়ে শুরু ১১ সংখ্যা)",
  });

export const cakeCustomizationSchema = z
  .object({
    weight: z.string().max(40).optional(),
    flavor: z.string().max(80).optional(),
    message_on_cake: z
      .string()
      .max(60, "কেকের ওপরের বার্তা সর্বোচ্চ ৬০ অক্ষরের হতে পারবে")
      .optional(),
    delivery_date: z.string().optional(),
    instructions: z.string().max(300).optional(),
  })
  .optional()
  .default({});

export const checkoutItemInputSchema = z.object({
  product_id: z.string().min(1),
  variant_id: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(50),
  customization: cakeCustomizationSchema,
});

export const checkoutSubmissionSchema = z.object({
  idempotency_key: z.string().min(8).max(120),
  customer_name: z
    .string()
    .trim()
    .min(2, "অনুগ্রহ করে পূর্ণ নাম লিখুন")
    .max(100),
  customer_phone: bdPhoneSchema,
  customer_email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল ঠিকানা দিন")
    .optional()
    .or(z.literal("")),
  district: z.string().trim().min(2, "জেলা নির্বাচন করুন"),
  upazila: z.string().trim().min(2, "উপজেলা / থানা লিখুন"),
  area: z.string().trim().min(2, "এলাকা লিখুন"),
  delivery_address: z
    .string()
    .trim()
    .min(8, "বাসা/রোড নম্বরসহ বিস্তারিত ডেলিভারি ঠিকানা লিখুন")
    .max(400),
  delivery_zone_id: z.string().min(1, "ডেলিভারি জোন নির্বাচন করুন"),
  delivery_instructions: z.string().max(300).optional().or(z.literal("")),
  delivery_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "ডেলিভারির তারিখ নির্বাচন করুন"),
  delivery_time_slot: z.string().min(2, "ডেলিভারির সময়সীমা নির্বাচন করুন"),
  payment_method: z.enum([
    "CASH_ON_DELIVERY",
    "BKASH",
    "NAGAD",
    "SSLCOMMERZ",
  ]),
  coupon_code: z.string().trim().max(40).optional().or(z.literal("")),
  items: z
    .array(checkoutItemInputSchema)
    .min(1, "আপনার কার্ট খালি রয়েছে"),
});

export const registerCustomerSchema = z.object({
  full_name: z.string().trim().min(2, "পূর্ণ নাম লিখুন").max(100),
  phone: bdPhoneSchema,
  email: z.string().trim().email("সঠিক ইমেইল লিখুন").toLowerCase(),
  password: z
    .string()
    .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    .max(100),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "ইমেইল অথবা মোবাইল নম্বর লিখুন"),
  password: z.string().min(1, "পাসওয়ার্ড লিখুন"),
});

export const passwordChangeSchema = z.object({
  current_password: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
  new_password: z.string().min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে"),
});

export const customerAddressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("বাসা"),
  recipient_name: z.string().trim().min(2, "প্রাপকের নাম লিখুন"),
  phone: bdPhoneSchema,
  district: z.string().trim().min(2, "জেলা লিখুন"),
  upazila: z.string().trim().min(2, "উপজেলা/থানা লিখুন"),
  area: z.string().trim().min(2, "এলাকা লিখুন"),
  street_address: z.string().trim().min(6, "বিস্তারিত ঠিকানা লিখুন"),
  zone_id: z.string().nullable().optional(),
  is_default: z.boolean().optional().default(false),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "আপনার নাম লিখুন").max(100),
  phone: bdPhoneSchema,
  email: z.string().trim().email("সঠিক ইমেইল দিন").optional().or(z.literal("")),
  subject: z.string().trim().min(3, "বিষয় লিখুন").max(140),
  message: z.string().trim().min(10, "আপনার বার্তা বিস্তারিত লিখুন").max(1500),
});

export const reviewSubmissionSchema = z.object({
  product_id: z.string().min(1),
  order_id: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(6, "অনুগ্রহ করে অন্তত কয়েকটি শব্দে আপনার অভিজ্ঞতা লিখুন")
    .max(800),
});

export const adminProductInputSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().min(1),
  slug: z.string().trim().min(2),
  sku: z.string().trim().min(2),
  name_bn: z.string().trim().min(2),
  name_en: z.string().trim().min(2),
  short_description_bn: z.string().trim().min(4),
  description_bn: z.string().trim().min(10),
  description_en: z.string().optional().default(""),
  story_bn: z.string().trim().max(5000).optional().default(""),
  base_price: z.coerce.number().min(1),
  discount_price: z.coerce.number().nullable().optional(),
  unit_label: z.string().trim().min(1),
  weight_grams: z.coerce.number().int().positive().nullable().optional(),
  min_order_qty: z.coerce.number().int().min(1).default(1),
  max_order_qty: z.coerce.number().int().min(1).default(20),
  prep_time_hours: z.coerce.number().int().min(0).default(4),
  advance_notice_hours: z.coerce.number().int().min(0).default(0),
  ingredients_bn: z.array(z.string()).default([]),
  allergens: z.array(z.string()).default([]),
  shelf_life_text: z.string().default(""),
  storage_instructions: z.string().default(""),
  is_customizable_cake: z.boolean().default(false),
  available_flavors: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  seasons: z
    .array(z.enum(["grishma", "borsha", "shorot", "hemonto", "sheet", "boshonto"]))
    .optional(),
  occasions: z
    .array(z.enum(["eid", "wedding", "boishakh", "nabanna", "poush_sankranti", "birthday", "family_event"]))
    .optional(),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_active: z.boolean().default(true),
  image_url: z.string().min(1).default("/images/products/bhapa-pitha.svg"),
  is_placeholder_image: z.boolean().default(false),
  stock_qty: z.coerce.number().int().min(0).default(10),
  low_stock_threshold: z.coerce.number().int().min(0).default(5),
  availability_mode: z
    .enum(["YEAR_ROUND", "SEASONAL", "PRE_ORDER_ONLY", "UNAVAILABLE"])
    .default("YEAR_ROUND"),
  available_from: z.string().nullable().optional(),
  available_until: z.string().nullable().optional(),
  preorder_enabled: z.boolean().default(false),
  preorder_release_date: z.string().nullable().optional(),
  preorder_note_bn: z.string().nullable().optional(),
});
