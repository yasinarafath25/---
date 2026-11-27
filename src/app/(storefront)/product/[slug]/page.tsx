import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { ProductPurchasePanel } from "@/components/storefront/product-purchase-panel";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { formatDateBn, toBengaliDigits } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = (await Repository.getProductBySlug(slug));
  if (!product) return { title: "পণ্য পাওয়া যায়নি" };

  return {
    title: product.seo_title || `${product.name_bn} (${product.name_en})`,
    description: product.seo_description || product.short_description_bn,
    openGraph: {
      title: product.name_bn,
      description: product.short_description_bn,
      images: [product.images[0]?.url || "/images/products/bhapa-pitha.jpg"],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = (await Repository.getProductBySlug(slug));
  if (!product) notFound();

  const zones = (await Repository.getDeliveryZones());
  const reviews = (await Repository.getApprovedReviews(product.id));
  const related = (await Repository.queryProducts({
    categorySlug: product.category.slug,
    pageSize: 4,
  })).items.filter((p) => p.id !== product.id);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name_bn,
    alternateName: product.name_en,
    description: product.description_bn,
    sku: product.sku,
    image: product.images.map((i) => `${siteUrl}${i.url}`),
    category: product.category.name_en,
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: product.effective_price,
      availability: product.is_orderable_now
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteUrl}/product/${product.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "হোম", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category.name_bn,
        item: `${siteUrl}/category/${product.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name_bn,
        item: `${siteUrl}/product/${product.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#777064]"
      >
        <Link href="/" className="hover:text-[#245C45]">
          হোম
        </Link>
        <span>/</span>
        <Link
          href={`/category/${product.category.slug}`}
          className="hover:text-[#245C45]"
        >
          {product.category.name_bn}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#29251F]">{product.name_bn}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Primary Food Photography + Clean Editorial Spec Bar */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-4/3 rounded-lg overflow-hidden border border-[#E9DFD0] bg-[#F5ECDC]">
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt_bn}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              {product.is_orderable_now ? (
                <Badge variant="success">স্টকে উপলব্ধ</Badge>
              ) : (
                <Badge variant="danger">
                  {product.orderability_reason_bn || "স্টক নেই"}
                </Badge>
              )}
              {product.images[0].is_placeholder && (
                <span className="rounded-sm bg-[#29251F]/85 px-2.5 py-0.5 text-xs font-medium text-[#FFF8ED]">
                  নমুনা ডেমো ছবি (প্রতিস্থাপনযোগ্য)
                </span>
              )}
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-4/3 rounded-md overflow-hidden border border-[#E9DFD0] bg-white"
                >
                  <Image
                    src={img.url}
                    alt={img.alt_bn}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Clean Typographic Kitchen Preparation Strip (Zero Decorative Icons) */}
          <div className="rounded-lg border border-[#E9DFD0] bg-white p-5 grid grid-cols-2 divide-x divide-[#E9DFD0] text-xs sm:text-sm">
            <div className="pr-4">
              <span className="font-bold block text-[#245C45] mb-0.5">
                তাজা প্রস্তুতির সময়
              </span>
              <span className="text-[#777064]">
                অর্ডারের পর আনুমানিক {toBengaliDigits(product.prep_time_hours)} ঘণ্টা
              </span>
            </div>
            <div className="pl-4">
              <span className="font-bold block text-[#B65F3D] mb-0.5">
                সংরক্ষণ মেয়াদ
              </span>
              <span className="text-[#777064]">{product.shelf_life_text}</span>
            </div>
          </div>
        </div>

        {/* Right: Product Dossier & Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#B65F3D]">
                {product.category.name_bn}
              </span>
              <span className="text-[#D9CCB8]">|</span>
              <span className="text-[#777064]">SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#29251F]">
              {product.name_bn}
            </h1>
            <p className="text-sm font-medium text-[#777064]">{product.name_en}</p>
          </div>

          <p className="text-base text-[#29251F] leading-relaxed">
            {product.description_bn}
          </p>

          {product.story_bn?.trim() && (
            <a href="#story" className="inline-block text-sm font-semibold text-[#B65F3D] underline-offset-4 hover:underline">
              এই পিঠার গল্প পড়ুন ↓
            </a>
          )}

          <ProductPurchasePanel product={product} />

          {/* Clean Artisanal Food Metadata Dossier */}
          <div className="space-y-3 pt-5 border-t border-[#E9DFD0]">
            <div className="rounded-lg border border-[#E9DFD0] bg-white p-4 space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#245C45]">
                ব্যবহৃত উপকরণ (Ingredients)
              </h2>
              <p className="text-sm text-[#29251F]">
                {product.ingredients_bn.length > 0
                  ? product.ingredients_bn.join(" • ")
                  : "ঘরোয়া প্রাকৃতিক উপকরণ"}
              </p>
            </div>

            <div className="rounded-lg border border-[#EDD097] bg-[#FDF3E1]/70 p-4 space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#8A4F10]">
                অ্যালার্জেন সতর্কতা (Allergens)
              </h2>
              <p className="text-sm text-[#29251F]">
                {product.allergens.length > 0
                  ? product.allergens.join(", ")
                  : "কোনো প্রধান অ্যালার্জেন তালিকাভুক্ত নয়; তবে পারিবারিক রান্নাঘরে দুধ, বাদাম ও গমের ব্যবহার রয়েছে।"}
              </p>
            </div>

            <div className="rounded-lg border border-[#E9DFD0] bg-white p-4 space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#245C45]">
                সংরক্ষণ ও পরিবেশন নির্দেশনা
              </h2>
              <p className="text-sm text-[#777064]">
                {product.storage_instructions}
              </p>
            </div>

            <div className="rounded-lg border border-[#E9DFD0] bg-white p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#245C45]">
                ডেলিভারি জোন ও চার্জ তথ্য
              </h2>
              <ul className="text-xs text-[#777064] space-y-1">
                {zones.slice(0, 3).map((z) => (
                  <li key={z.id}>
                    • <strong className="text-[#29251F]">{z.name_bn}:</strong> ৳
                    {toBengaliDigits(z.charge.base_charge)} ({z.estimated_hours})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* The story behind this pitha — written by the admin */}
      {product.story_bn?.trim() && (
        <section
          id="story"
          className="relative overflow-hidden rounded-lg border border-[#E9DFD0] bg-[#FFF8ED] p-6 sm:p-10"
        >
          <p className="text-xs font-bold tracking-widest text-[#B65F3D]">পিঠার গল্প</p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#245C45]">
            {product.name_bn}-এর পেছনের গল্প
          </h2>
          <div className="mt-5 max-w-3xl space-y-4 text-base leading-loose text-[#3B352C]">
            {product.story_bn
              .trim()
              .split(/\n\s*\n/)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para.trim()}
                </p>
              ))}
          </div>
        </section>
      )}

      {/* Verified Customer Reviews */}
      <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E9DFD0]">
          <div>
            <h2 className="text-xl font-bold text-[#29251F]">
              গ্রাহকদের যাচাইকৃত রিভিউ ({toBengaliDigits(reviews.length)})
            </h2>
            <p className="text-xs text-[#777064]">
              শুধুমাত্র ডেলিভারি প্রাপ্ত প্রকৃত ক্রেতাদের রিভিউ এখানে প্রদর্শিত হয়।
            </p>
          </div>
          <Link
            href="/account"
            className="text-sm font-bold text-[#245C45] hover:underline"
          >
            অর্ডার শেষে রিভিউ লিখুন →
          </Link>
        </div>

        {reviews.length === 0 ? (
          <p className="text-sm text-[#777064] py-3">
            এই পদটির জন্য এখনও কোনো যাচাইকৃত রিভিউ জমা পড়েনি।
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-md border border-[#E9DFD0] bg-[#FFF8ED]/50 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#D6A64F]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-[#D6A64F]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#777064]">
                    {formatDateBn(r.created_at)}
                  </span>
                </div>
                <p className="text-sm text-[#29251F]">{r.comment}</p>
                <p className="text-xs font-bold text-[#245C45]">
                  — {r.reviewer_name} (যাচাইকৃত ক্রেতা)
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#29251F]">
            একই ক্যাটাগরির আরও ঘরোয়া পদ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.slice(0, 3).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
