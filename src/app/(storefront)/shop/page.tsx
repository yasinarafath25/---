import type { Metadata } from "next";
import {
  OCCASIONS,
  OCCASION_KEYS,
  SEASONS,
  SEASON_KEYS,
  isOccasionKey,
  isSeasonKey,
} from "@/lib/seasons";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { ProductCard } from "@/components/storefront/product-card";
import { ShopFilterShell } from "@/components/storefront/shop-filter-shell";
import { Button } from "@/components/ui/button";
import { toBengaliDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "সব পিঠা ও ঘরে তৈরি কেক",
  description:
    "ভাপা পিঠা, ক্ষীরসা পাটিসাপটা, দুধ চিতই, নকশি পিঠা, ঈদ গিফট বক্স ও কাস্টম হোমমেড কেক ফিল্টার করে অর্ডার করুন।",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    collection?: string;
    season?: string;
    occasion?: string;
    minPrice?: string;
    maxPrice?: string;
    availability?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const seasonFilter = isSeasonKey(sp.season) ? sp.season : undefined;
  const occasionFilter = isOccasionKey(sp.occasion) ? sp.occasion : undefined;
  const categories = (await Repository.getCategories());
  const collections = (await Repository.getSeasonalCollections());

  const currentAvailability = (
    ["all", "in_stock", "preorder", "seasonal"].includes(sp.availability || "")
      ? sp.availability
      : "all"
  ) as "all" | "in_stock" | "preorder" | "seasonal";

  const currentSort = (
    ["featured", "price_asc", "price_desc", "newest"].includes(sp.sort || "")
      ? sp.sort
      : "featured"
  ) as "featured" | "price_asc" | "price_desc" | "newest";

  const currentPage = Math.max(1, Number(sp.page || "1") || 1);

  const result = (await Repository.queryProducts({
    search: sp.q,
    categorySlug: sp.category || undefined,
    collectionSlug: sp.collection || undefined,
    season: seasonFilter,
    occasion: occasionFilter,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    availability: currentAvailability,
    sort: currentSort,
    page: currentPage,
    pageSize: 6,
  }));

  const buildPageHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (sp.category) params.set("category", sp.category);
    if (sp.collection) params.set("collection", sp.collection);
    if (seasonFilter) params.set("season", seasonFilter);
    if (occasionFilter) params.set("occasion", occasionFilter);
    if (sp.minPrice) params.set("minPrice", sp.minPrice);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
    if (currentAvailability !== "all")
      params.set("availability", currentAvailability);
    if (currentSort !== "featured") params.set("sort", currentSort);
    params.set("page", String(nextPage));
    return `/shop?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="rounded-lg bg-[#245C45] text-[#FFF8ED] p-6 sm:p-10 mb-6 border border-[#1B4735]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#D6A64F] mb-1">
          ঘরোয়া পিঠাঘর মেনু
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold text-white">
          সব পিঠা, উৎসব ডালা ও ঘরে তৈরি কেক
        </h1>
        <p className="text-sm sm:text-base text-[#FFF8ED]/85 mt-2 max-w-2xl">
          পছন্দের ক্যাটাগরি, মৌসুমী আয়োজন, মূল্যসীমা অথবা প্রাপ্যতা অনুযায়ী বেছে নিন আপনার প্রিয় ঘরোয়া স্বাদ।
        </p>
        <p className="mt-3 inline-block rounded-sm border border-[#D6A64F]/40 bg-[#1B4735] px-3 py-1 text-[11px] font-medium text-[#F6D58E]">
          দ্রষ্টব্য: প্রদর্শিত প্রাথমিক ক্যাটালগ ও নমুনা ছবি ডেমো হিসেবে যুক্ত—অ্যাডমিন প্যানেল থেকে নিজস্ব ছবি ও মূল্য হালনাগাদযোগ্য।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar (Collapsed on mobile so products appear immediately; expanded on desktop) */}
        <aside className="lg:col-span-3">
          <ShopFilterShell
            hasActiveFilters={Boolean(
              sp.q ||
                sp.category ||
                sp.collection ||
                seasonFilter ||
                occasionFilter ||
                sp.minPrice ||
                sp.maxPrice ||
                currentAvailability !== "all"
            )}
          >
            <form action="/shop" method="GET" className="mt-5 space-y-5">
              {/* Search Keyword */}
              <div>
                <label
                  htmlFor="shop-q"
                  className="block text-xs font-bold text-[#29251F] mb-1.5"
                >
                  নাম বা উপকরণ খুঁজুন
                </label>
                <input
                  id="shop-q"
                  type="search"
                  name="q"
                  defaultValue={sp.q || ""}
                  placeholder="যেমন: ভাপা, ক্ষীরসা, কেক..."
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-[#FFF8ED]/60 px-3 text-sm"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label
                  htmlFor="shop-cat"
                  className="block text-xs font-bold text-[#29251F] mb-1.5"
                >
                  ক্যাটাগরি
                </label>
                <select
                  id="shop-cat"
                  name="category"
                  defaultValue={sp.category || ""}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="">সব ক্যাটাগরি</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name_bn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Seasonal Collection Filter */}
              <div>
                <label
                  htmlFor="shop-col"
                  className="block text-xs font-bold text-[#29251F] mb-1.5"
                >
                  মৌসুমী আয়োজন
                </label>
                <select
                  id="shop-col"
                  name="collection"
                  defaultValue={sp.collection || ""}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="">সব মৌসুম</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.title_bn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bengali season (ঋতু) Filter */}
              <div>
                <label htmlFor="shop-season" className="block text-xs font-bold text-[#29251F] mb-1.5">
                  ঋতু
                </label>
                <select
                  id="shop-season"
                  name="season"
                  defaultValue={seasonFilter || ""}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="">সব ঋতু</option>
                  {SEASON_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {SEASONS[k].name_bn} ({SEASONS[k].months_bn})
                    </option>
                  ))}
                </select>
              </div>

              {/* Occasion Filter */}
              <div>
                <label htmlFor="shop-occasion" className="block text-xs font-bold text-[#29251F] mb-1.5">
                  উৎসব ও অনুষ্ঠান
                </label>
                <select
                  id="shop-occasion"
                  name="occasion"
                  defaultValue={occasionFilter || ""}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="">সব অনুষ্ঠান</option>
                  {OCCASION_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {OCCASIONS[k].name_bn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability Filter */}
              <div>
                <label
                  htmlFor="shop-avail"
                  className="block text-xs font-bold text-[#29251F] mb-1.5"
                >
                  প্রাপ্যতা
                </label>
                <select
                  id="shop-avail"
                  name="availability"
                  defaultValue={currentAvailability}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="all">সকল পণ্য</option>
                  <option value="in_stock">আজই অর্ডারযোগ্য (স্টকে আছে)</option>
                  <option value="seasonal">শীতকালীন স্পেশাল</option>
                  <option value="preorder">প্রি-অর্ডার আইটেম</option>
                </select>
              </div>

              {/* Price Range */}
              <div>
                <span className="block text-xs font-bold text-[#29251F] mb-1.5">
                  মূল্যসীমা (৳)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    min={0}
                    defaultValue={sp.minPrice || ""}
                    placeholder="সর্বনিম্ন"
                    aria-label="সর্বনিম্ন মূল্য"
                    className="h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    min={0}
                    defaultValue={sp.maxPrice || ""}
                    placeholder="সর্বোচ্চ"
                    aria-label="সর্বোচ্চ মূল্য"
                    className="h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label
                  htmlFor="shop-sort"
                  className="block text-xs font-bold text-[#29251F] mb-1.5"
                >
                  সাজানোর ক্রম
                </label>
                <select
                  id="shop-sort"
                  name="sort"
                  defaultValue={currentSort}
                  className="w-full h-10 rounded-xl border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="featured">জনপ্রিয় ও নির্বাচিত</option>
                  <option value="price_asc">মূল্য: কম থেকে বেশি</option>
                  <option value="price_desc">মূল্য: বেশি থেকে কম</option>
                  <option value="newest">নতুন সংযোজন</option>
                </select>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Button type="submit" className="w-full">
                  ফিল্টার প্রয়োগ করুন
                </Button>
                <Link href="/shop">
                  <Button variant="ghost" size="sm" className="w-full">
                    <RotateCcw className="h-3.5 w-3.5" />
                    সব ফিল্টার মুছুন
                  </Button>
                </Link>
              </div>
            </form>
          </ShopFilterShell>
        </aside>

        {/* Product Grid & Pagination */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E9DFD0] bg-white px-4 py-3 text-sm">
            <span className="font-semibold text-[#29251F]">
              মোট {toBengaliDigits(result.total)}টি পদ পাওয়া গেছে
            </span>
            <span className="text-xs text-[#777064]">
              পৃষ্ঠা {toBengaliDigits(result.page)} /{" "}
              {toBengaliDigits(result.totalPages)}
            </span>
          </div>

          {result.items.length === 0 ? (
            <div className="rounded-2xl border border-[#E9DFD0] bg-white p-12 text-center space-y-3">
              <h2 className="text-xl font-bold text-[#29251F]">
                এই ফিল্টারে কোনো পিঠা বা কেক পাওয়া যায়নি
              </h2>
              <p className="text-sm text-[#777064]">
                অন্য কোনো নাম বা ক্যাটাগরি নির্বাচন করে আবার দেখুন।
              </p>
              <Link href="/shop">
                <Button variant="outline">সব পণ্য দেখুন</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {result.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {result.totalPages > 1 && (
            <nav
              aria-label="পৃষ্ঠা নেভিগেশন"
              className="flex items-center justify-center gap-2 pt-4"
            >
              {Array.from({ length: result.totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                const active = pNum === result.page;
                return (
                  <Link
                    key={pNum}
                    href={buildPageHref(pNum)}
                    className={`h-10 min-w-10 px-3 rounded-xl inline-flex items-center justify-center text-sm font-bold border transition-colors ${
                      active
                        ? "bg-[#245C45] text-white border-[#245C45]"
                        : "bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#245C45]"
                    }`}
                  >
                    {toBengaliDigits(pNum)}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
