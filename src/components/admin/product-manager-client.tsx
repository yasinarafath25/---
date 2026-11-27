"use client";

import { useState, useTransition } from "react";
import { Trash2, Edit3, Upload, Plus, Search } from "lucide-react";
import {
  deleteProductAction,
  upsertProductAction,
} from "@/actions/admin-actions";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import type { Category, ProductWithDetails } from "@/types/domain";
import { OCCASIONS, OCCASION_KEYS, SEASONS, SEASON_KEYS } from "@/lib/seasons";

export function ProductManagerClient({
  products,
  categories,
}: {
  products: ProductWithDetails[];
  categories: Category[];
}) {
  const [editing, setEditing] = useState<ProductWithDetails | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("/images/products/bhapa-pitha.jpg");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<"ALL" | "LOW" | "INACTIVE">("ALL");

  const AVAILABILITY_BN: Record<string, string> = {
    YEAR_ROUND: "সারা বছর",
    SEASONAL: "মৌসুমী",
    PRE_ORDER_ONLY: "শুধু প্রি-অর্ডার",
    UNAVAILABLE: "অনুপলব্ধ",
  };

  const visibleProducts = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (
      q &&
      !p.name_bn.toLowerCase().includes(q) &&
      !p.name_en.toLowerCase().includes(q) &&
      !p.sku.toLowerCase().includes(q)
    )
      return false;
    if (catFilter !== "ALL" && p.category_id !== catFilter) return false;
    if (
      stockFilter === "LOW" &&
      !(p.inventory.track_inventory && p.inventory.stock_qty <= p.inventory.low_stock_threshold)
    )
      return false;
    if (stockFilter === "INACTIVE" && p.is_active) return false;
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setImageUrl("/images/products/bhapa-pitha.jpg");
    setFormOpen(true);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEdit = (p: ProductWithDetails) => {
    setEditing(p);
    setImageUrl(p.images[0]?.url || "/images/products/bhapa-pitha.jpg");
    setFormOpen(true);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        message?: string;
      };
      if (data.ok && data.url) {
        setImageUrl(data.url);
      } else {
        setFeedback({
          ok: false,
          text: data.message || "ছবি আপলোড ব্যর্থ হয়েছে",
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const payload = {
      id: editing?.id,
      category_id: String(fd.get("category_id") ?? ""),
      slug: String(fd.get("slug") ?? ""),
      sku: String(fd.get("sku") ?? ""),
      name_bn: String(fd.get("name_bn") ?? ""),
      name_en: String(fd.get("name_en") ?? ""),
      short_description_bn: String(fd.get("short_description_bn") ?? ""),
      description_bn: String(fd.get("description_bn") ?? ""),
      story_bn: String(fd.get("story_bn") ?? ""),
      base_price: Number(fd.get("base_price") ?? 0),
      discount_price: fd.get("discount_price")
        ? Number(fd.get("discount_price"))
        : null,
      unit_label: String(fd.get("unit_label") ?? "৬ পিস বক্স"),
      weight_grams: Number(fd.get("weight_grams") ?? 500),
      min_order_qty: Number(fd.get("min_order_qty") ?? 1),
      max_order_qty: Number(fd.get("max_order_qty") ?? 20),
      prep_time_hours: Number(fd.get("prep_time_hours") ?? 4),
      advance_notice_hours: Number(fd.get("advance_notice_hours") ?? 0),
      ingredients_bn: String(fd.get("ingredients_bn") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      allergens: String(fd.get("allergens") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      shelf_life_text: String(fd.get("shelf_life_text") ?? ""),
      storage_instructions: String(fd.get("storage_instructions") ?? ""),
      is_customizable_cake: fd.get("is_customizable_cake") === "on",
      available_flavors: String(fd.get("available_flavors") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      tags: String(fd.get("tags") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      seasons: fd.getAll("seasons").map(String),
      occasions: fd.getAll("occasions").map(String),
      is_featured: fd.get("is_featured") === "on",
      is_bestseller: fd.get("is_bestseller") === "on",
      is_active: fd.get("is_active") === "on",
      image_url: imageUrl,
      is_placeholder_image: imageUrl.startsWith("/images/products/"),
      stock_qty: Number(fd.get("stock_qty") ?? 10),
      low_stock_threshold: Number(fd.get("low_stock_threshold") ?? 5),
      availability_mode: String(fd.get("availability_mode") ?? "YEAR_ROUND"),
      available_from: String(fd.get("available_from") ?? "") || null,
      available_until: String(fd.get("available_until") ?? "") || null,
      preorder_enabled: fd.get("preorder_enabled") === "on",
      preorder_release_date:
        String(fd.get("preorder_release_date") ?? "") || null,
      preorder_note_bn: String(fd.get("preorder_note_bn") ?? "") || null,
    };

    startTransition(async () => {
      const res = await upsertProductAction(payload);
      setFeedback({ ok: res.ok, text: res.message });
      if (res.ok) {
        setFormOpen(false);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#29251F]">
            পণ্য, স্টক ও মৌসুমী প্রাপ্যতা ব্যবস্থাপনা
          </h1>
          <p className="text-sm text-[#777064]">
            মোট পণ্য: {toBengaliDigits(products.length)}টি
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> নতুন পিঠা বা কেক যোগ করুন
        </Button>
      </div>

      {feedback && (
        <Alert variant={feedback.ok ? "success" : "destructive"}>
          {feedback.text}
        </Alert>
      )}

      {formOpen && (
        <form
          key={editing?.id || "new-product"}
          onSubmit={handleSubmit}
          className="rounded-lg border border-[#245C45]/40 bg-white p-6 sm:p-8 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[#E9DFD0] pb-3">
            <h2 className="text-xl font-bold text-[#245C45]">
              {editing ? `সম্পাদনা: ${editing.name_bn}` : "নতুন পণ্য তৈরি করুন"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              বন্ধ করুন
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>বাংলা নাম *</Label>
              <Input
                name="name_bn"
                defaultValue={editing?.name_bn || ""}
                required
              />
            </div>
            <div>
              <Label>ইংরেজি নাম *</Label>
              <Input
                name="name_en"
                defaultValue={editing?.name_en || ""}
                required
              />
            </div>
            <div>
              <Label>ক্যাটাগরি *</Label>
              <select
                name="category_id"
                defaultValue={editing?.category_id || categories[0]?.id}
                className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_bn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <Label>URL Slug *</Label>
              <Input
                name="slug"
                defaultValue={editing?.slug || ""}
                placeholder="khejur-bhapa-pitha"
                required
              />
            </div>
            <div>
              <Label>SKU কোড *</Label>
              <Input
                name="sku"
                defaultValue={editing?.sku || `GP-${Date.now().toString().slice(-4)}`}
                required
              />
            </div>
            <div>
              <Label>মূল্য (৳) *</Label>
              <Input
                name="base_price"
                type="number"
                min={1}
                defaultValue={editing?.base_price ?? 320}
                required
              />
            </div>
            <div>
              <Label>ছাড়কৃত মূল্য (৳, ঐচ্ছিক)</Label>
              <Input
                name="discount_price"
                type="number"
                min={0}
                defaultValue={editing?.discount_price ?? ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <Label>ইউনিট লেবেল *</Label>
              <Input
                name="unit_label"
                defaultValue={editing?.unit_label || "৬ পিস বক্স"}
                required
              />
            </div>
            <div>
              <Label>ওজন (গ্রাম)</Label>
              <Input
                name="weight_grams"
                type="number"
                defaultValue={editing?.weight_grams ?? 500}
              />
            </div>
            <div>
              <Label>বর্তমান স্টক *</Label>
              <Input
                name="stock_qty"
                type="number"
                min={0}
                defaultValue={editing?.inventory.stock_qty ?? 15}
                required
              />
            </div>
            <div>
              <Label>প্রস্তুতি সময় (ঘণ্টা)</Label>
              <Input
                name="prep_time_hours"
                type="number"
                min={0}
                defaultValue={editing?.prep_time_hours ?? 4}
              />
            </div>
          </div>

          {/* Image Upload & URL */}
          <div className="rounded-lg bg-[#FFF8ED] border border-[#E9DFD0] p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-8">
              <Label>পণ্যের ছবির পাথ বা URL</Label>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="inline-flex w-full h-11 items-center justify-center gap-2 rounded-md border border-[#245C45] bg-white text-xs font-bold text-[#245C45] cursor-pointer hover:bg-[#EAF5EF]">
                <Upload className="h-4 w-4" />
                {uploading ? "আপলোড হচ্ছে..." : "কম্পিউটার থেকে ছবি আপলোড"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <Label>সংক্ষিপ্ত বিবরণ (কার্ডে প্রদর্শিত) *</Label>
            <Input
              name="short_description_bn"
              defaultValue={editing?.short_description_bn || ""}
              required
            />
          </div>

          <div>
            <Label>বিস্তারিত বিবরণ *</Label>
            <Textarea
              name="description_bn"
              defaultValue={editing?.description_bn || ""}
              required
            />
          </div>

          <div>
            <Label>পিঠার গল্প (ঐচ্ছিক)</Label>
            <Textarea
              name="story_bn"
              rows={6}
              maxLength={5000}
              defaultValue={editing?.story_bn || ""}
              placeholder="এই পিঠার পেছনের গল্প — কোন অঞ্চলের, কোন উৎসবে বানানো হয়, নানি-দাদির হাতের কোন স্মৃতি… ফাঁকা রাখলে পণ্যের পাতায় গল্পের অংশ দেখাবে না।"
            />
            <p className="mt-1 text-xs text-[#777064]">নতুন অনুচ্ছেদের জন্য একটি ফাঁকা লাইন রাখুন।</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>উপকরণসমূহ (কমা দিয়ে আলাদা করুন)</Label>
              <Input
                name="ingredients_bn"
                defaultValue={editing?.ingredients_bn.join(", ") || ""}
                placeholder="আতপ চাল, খেজুর গুড়, নারিকেল"
              />
            </div>
            <div>
              <Label>অ্যালার্জেনসমূহ (কমা দিয়ে আলাদা করুন)</Label>
              <Input
                name="allergens"
                defaultValue={editing?.allergens.join(", ") || ""}
                placeholder="দুধ (Dairy), নারিকেল"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>মেয়াদ (Shelf Life)</Label>
              <Input
                name="shelf_life_text"
                defaultValue={editing?.shelf_life_text || "ফ্রিজে ২ দিন"}
              />
            </div>
            <div>
              <Label>সংরক্ষণ নির্দেশনা</Label>
              <Input
                name="storage_instructions"
                defaultValue={
                  editing?.storage_instructions || "এয়ারটাইট বক্সে ফ্রিজে রাখুন"
                }
              />
            </div>
            <div>
              <Label>ট্যাগসমূহ (কমা দিয়ে)</Label>
              <Input
                name="tags"
                defaultValue={editing?.tags.join(", ") || "ঘরে তৈরি"}
              />
            </div>
          </div>

          {/* Bengali seasons & occasions — drive the season-first ordering on the storefront */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E9DFD0]">
            <fieldset>
              <legend className="text-sm font-bold text-[#29251F] mb-1">
                কোন ঋতুর পিঠা? <span className="font-normal text-xs text-[#777064]">(কোনোটি না বাছলে “সারা বছর”)</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {SEASON_KEYS.map((k) => (
                  <label key={k} className="inline-flex items-center gap-1.5 rounded-md border border-[#E9DFD0] px-2.5 py-2 hover:bg-[#FFF8ED]">
                    <input
                      type="checkbox"
                      name="seasons"
                      value={k}
                      defaultChecked={editing?.seasons?.includes(k) ?? false}
                    />
                    <span className="font-semibold">{SEASONS[k].name_bn}</span>
                    <span className="text-[#777064] hidden sm:inline">({SEASONS[k].months_bn})</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-bold text-[#29251F] mb-1">কোন উৎসব / অনুষ্ঠানের জন্য?</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {OCCASION_KEYS.map((k) => (
                  <label key={k} className="inline-flex items-center gap-1.5 rounded-md border border-[#E9DFD0] px-2.5 py-2 hover:bg-[#FFF8ED]">
                    <input
                      type="checkbox"
                      name="occasions"
                      value={k}
                      defaultChecked={editing?.occasions?.includes(k) ?? false}
                    />
                    <span className="font-semibold">{OCCASIONS[k].name_bn}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Seasonal Availability & Pre-order */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E9DFD0]">
            <div>
              <Label>প্রাপ্যতার ধরন</Label>
              <select
                name="availability_mode"
                defaultValue={editing?.availability.mode || "YEAR_ROUND"}
                className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
              >
                <option value="YEAR_ROUND">সারা বছর (YEAR_ROUND)</option>
                <option value="SEASONAL">মৌসুমী (SEASONAL)</option>
                <option value="PRE_ORDER_ONLY">শুধু প্রি-অর্ডার (PRE_ORDER_ONLY)</option>
                <option value="UNAVAILABLE">সাময়িক বন্ধ (UNAVAILABLE)</option>
              </select>
            </div>
            <div>
              <Label>মৌসুম শুরু</Label>
              <Input
                type="date"
                name="available_from"
                defaultValue={editing?.availability.available_from || ""}
              />
            </div>
            <div>
              <Label>মৌসুম শেষ</Label>
              <Input
                type="date"
                name="available_until"
                defaultValue={editing?.availability.available_until || ""}
              />
            </div>
            <div>
              <Label>প্রি-অর্ডার ডেলিভারি শুরু</Label>
              <Input
                type="date"
                name="preorder_release_date"
                defaultValue={editing?.availability.preorder_release_date || ""}
              />
            </div>
          </div>

          {/* Cake Flavors & Checkboxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <Label>কাস্টম কেকের ফ্লেভারসমূহ (কেক হলে কমা দিয়ে লিখুন)</Label>
              <Input
                name="available_flavors"
                defaultValue={editing?.available_flavors.join(", ") || ""}
                placeholder="Chocolate Fudge, Classic Vanilla, Red Velvet"
              />
            </div>
            <div className="flex flex-wrap gap-4 pb-2 text-xs font-bold">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={editing ? editing.is_active : true}
                />
                সক্রিয় (Active)
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="is_featured"
                  defaultChecked={editing?.is_featured ?? true}
                />
                ফিচার্ড
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="is_bestseller"
                  defaultChecked={editing?.is_bestseller ?? false}
                />
                বেস্টসেলার
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="is_customizable_cake"
                  defaultChecked={editing?.is_customizable_cake ?? false}
                />
                কাস্টমাইজেবল কেক
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="preorder_enabled"
                  defaultChecked={editing?.availability.preorder_enabled ?? false}
                />
                প্রি-অর্ডার চালু
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              বাতিল
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "সংরক্ষণ হচ্ছে..." : "পণ্য সংরক্ষণ করুন"}
            </Button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777064]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="পণ্যের নাম বা SKU খুঁজুন..."
            className="pl-9"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="ক্যাটাগরি ফিল্টার"
          className="h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm font-semibold"
        >
          <option value="ALL">সব ক্যাটাগরি</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_bn}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as "ALL" | "LOW" | "INACTIVE")}
          aria-label="স্টক ফিল্টার"
          className="h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm font-semibold"
        >
          <option value="ALL">সব পণ্য</option>
          <option value="LOW">কম স্টক</option>
          <option value="INACTIVE">নিষ্ক্রিয় পণ্য</option>
        </select>
        <span className="text-xs text-[#777064] px-1">
          {toBengaliDigits(visibleProducts.length)}টি দেখানো হচ্ছে
        </span>
      </div>

      {/* Product Table */}
      <div className="rounded-lg border border-[#E9DFD0] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#E9DFD0] bg-[#FFF8ED] text-[#777064]">
              <th className="p-4">পণ্যের নাম</th>
              <th className="p-4">ক্যাটাগরি</th>
              <th className="p-4">মূল্য</th>
              <th className="p-4">স্টক</th>
              <th className="p-4">প্রাপ্যতা</th>
              <th className="p-4 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9DFD0]">
            {visibleProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777064]">
                  এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি।
                </td>
              </tr>
            )}
            {visibleProducts.map((p) => (
              <tr key={p.id} className={p.is_active ? "" : "opacity-60"}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]?.url}
                      alt=""
                      className="h-11 w-11 rounded-md object-cover bg-[#F5ECDC] shrink-0"
                    />
                    <div>
                      <span className="font-bold text-[#29251F] block">
                        {p.name_bn}
                      </span>
                      <span className="text-xs text-[#777064] font-en">{p.sku}</span>
                      {!p.is_active && (
                        <Badge variant="muted" className="ml-1.5">
                          নিষ্ক্রিয়
                        </Badge>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="block">{p.category.name_bn}</span>
                  <span className="flex flex-wrap gap-1 mt-1">
                    {(p.seasons ?? []).length === 0 ? (
                      <span className="text-[10px] text-[#777064]">সারা বছর</span>
                    ) : (
                      (p.seasons ?? []).map((k) => (
                        <span key={k} className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-[#EAF5EF] text-[#1F6E4A]">
                          {SEASONS[k as keyof typeof SEASONS]?.name_bn ?? k}
                        </span>
                      ))
                    )}
                  </span>
                </td>
                <td className="p-4 font-bold text-[#245C45]">
                  {formatBDT(p.effective_price)}
                </td>
                <td className="p-4">
                  <Badge
                    variant={
                      p.inventory.stock_qty <= p.inventory.low_stock_threshold
                        ? "danger"
                        : "success"
                    }
                  >
                    {toBengaliDigits(p.inventory.stock_qty)}টি
                  </Badge>
                </td>
                <td className="p-4">
                  <Badge variant="outline">{AVAILABILITY_BN[p.availability.mode] ?? p.availability.mode}</Badge>
                </td>
                <td className="p-4 text-right space-x-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9DFD0] hover:border-[#245C45]"
                    aria-label="সম্পাদনা"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`"${p.name_bn}" মুছে ফেলতে চান?`)) {
                        startTransition(async () => {
                          await deleteProductAction(p.id);
                        });
                      }
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A63228] hover:bg-[#FCECEB]"
                    aria-label="মুছুন"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
