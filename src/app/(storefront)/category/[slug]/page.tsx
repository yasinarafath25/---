import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Repository } from "@/lib/repositories/store";
import { ProductCard } from "@/components/storefront/product-card";
import { KanthaStitchRule } from "@/components/brand/bengali-motifs";
import { Badge } from "@/components/ui/badge";
import { toBengaliDigits } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await Repository.getCategoryBySlug(slug));
  if (!cat) return { title: "ক্যাটাগরি পাওয়া যায়নি" };
  return {
    title: cat.seo_title || `${cat.name_bn} (${cat.name_en})`,
    description: cat.seo_description || cat.description_bn,
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; availability?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = (await Repository.getCategoryBySlug(slug));
  if (!category) notFound();

  const allCategories = (await Repository.getCategories());
  const sort = (
    ["featured", "price_asc", "price_desc", "newest"].includes(sp.sort || "")
      ? sp.sort
      : "featured"
  ) as "featured" | "price_asc" | "price_desc" | "newest";

  const availability = (
    ["all", "in_stock", "preorder", "seasonal"].includes(sp.availability || "")
      ? sp.availability
      : "all"
  ) as "all" | "in_stock" | "preorder" | "seasonal";

  const products = (await Repository.queryProducts({
    categorySlug: category.slug,
    sort,
    availability,
    pageSize: 24,
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "হোম", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "সব পিঠা",
        item: `${siteUrl}/shop`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name_bn,
        item: `${siteUrl}/category/${category.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Asymmetric Split Editorial Category Banner (Zero Synthetic Gradient Wash) */}
      <div className="overflow-hidden rounded-lg border border-[#1B4735] bg-[#245C45] text-[#FFF8ED]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-3 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs text-[#D6A64F] font-semibold">
              <Link href="/" className="hover:underline">
                হোম
              </Link>
              <span>/</span>
              <Link href="/shop" className="hover:underline">
                সব পিঠা
              </Link>
              <span>/</span>
              <span className="text-white">{category.name_bn}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                {category.name_bn}
              </h1>
              <Badge variant="accent" className="bg-[#D6A64F] text-[#29251F]">
                {toBengaliDigits(products.total)}টি পদ
              </Badge>
            </div>

            <p className="text-sm sm:text-base text-[#FFF8ED]/90 max-w-2xl leading-relaxed">
              {category.description_bn}
            </p>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[240px] bg-[#183E2E]">
            {category.banner_url && (
              <Image
                src={category.banner_url}
                alt={category.name_bn}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            )}
          </div>
        </div>
        <div className="bg-[#1C4A37] py-1 border-t border-[#D6A64F]/30">
          <KanthaStitchRule variant="dark" />
        </div>
      </div>

      {/* Category Switcher + Inline Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E9DFD0]">
        <div className="flex flex-wrap gap-2">
          {allCategories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`px-3.5 py-2 rounded-md text-xs font-bold border transition-colors ${
                c.slug === category.slug
                  ? "bg-[#245C45] text-white border-[#245C45]"
                  : "bg-white text-[#29251F] border-[#D9CCB8] hover:border-[#245C45]"
              }`}
            >
              {c.name_bn}
            </Link>
          ))}
        </div>

        <form
          action={`/category/${category.slug}`}
          method="GET"
          className="flex flex-wrap items-center gap-2"
        >
          <select
            name="availability"
            defaultValue={availability}
            aria-label="প্রাপ্যতা ফিল্টার"
            className="h-10 rounded-md border border-[#D9CCB8] bg-white px-3 text-xs font-semibold"
          >
            <option value="all">সকল প্রাপ্যতা</option>
            <option value="in_stock">স্টকে আছে</option>
            <option value="preorder">প্রি-অর্ডার</option>
          </select>
          <select
            name="sort"
            defaultValue={sort}
            aria-label="সাজানোর ক্রম"
            className="h-10 rounded-md border border-[#D9CCB8] bg-white px-3 text-xs font-semibold"
          >
            <option value="featured">জনপ্রিয় ক্রম</option>
            <option value="price_asc">কম থেকে বেশি দাম</option>
            <option value="price_desc">বেশি থেকে কম দাম</option>
          </select>
          <button
            type="submit"
            className="h-10 px-4 rounded-md bg-[#B65F3D] text-white text-xs font-bold hover:bg-[#994C2E]"
          >
            প্রয়োগ
          </button>
        </form>
      </div>

      {products.items.length === 0 ? (
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-12 text-center">
          <p className="font-bold text-[#29251F]">
            এই ক্যাটাগরিতে বর্তমানে কোনো সক্রিয় পণ্য নেই।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
