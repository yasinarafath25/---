import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Repository } from "@/lib/repositories/store";
import { ProductCard } from "@/components/storefront/product-card";
import { KanthaStitchRule } from "@/components/brand/bengali-motifs";
import { Badge } from "@/components/ui/badge";
import { formatDateBn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = (await Repository.getCollectionBySlug(slug));
  if (!data) return { title: "মৌসুমী কালেকশন" };
  return {
    title: data.collection.title_bn,
    description: data.collection.description_bn || data.collection.subtitle_bn,
  };
}

export default async function SeasonalCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = (await Repository.getCollectionBySlug(slug));
  if (!data) notFound();

  const { collection, products } = data;
  const allCollections = (await Repository.getSeasonalCollections());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Editorial Asymmetric Seasonal Campaign Banner */}
      <div className="overflow-hidden rounded-lg bg-[#245C45] text-white border border-[#1B4735]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-7 sm:p-11 flex flex-col justify-center space-y-4">
            <Badge variant="secondary" className="w-fit">
              {collection.badge_text}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              {collection.title_bn}
            </h1>
            <p className="text-base text-[#FFF8ED]/90 leading-relaxed">
              {collection.description_bn || collection.subtitle_bn}
            </p>
            {(collection.starts_at || collection.ends_at) && (
              <p className="text-xs font-semibold text-[#D6A64F] pt-1">
                সময়কাল:{" "}
                {collection.starts_at
                  ? formatDateBn(collection.starts_at)
                  : "চলমান"}{" "}
                —{" "}
                {collection.ends_at
                  ? formatDateBn(collection.ends_at)
                  : "মৌসুম শেষ পর্যন্ত"}
              </p>
            )}
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[300px] bg-[#183E2E]">
            {collection.banner_url && (
              <Image
                src={collection.banner_url}
                alt={collection.title_bn}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            )}
          </div>
        </div>
        <div className="bg-[#1C4A37] py-1 border-t border-[#D6A64F]/30">
          <KanthaStitchRule variant="dark" />
        </div>
      </div>

      {/* Other Seasonal Campaigns Switcher */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-[#E9DFD0]">
        {allCollections.map((col) => (
          <Link
            key={col.id}
            href={`/collections/${col.slug}`}
            className={`px-4 py-2 rounded-md text-xs font-bold border transition-colors ${
              col.slug === collection.slug
                ? "bg-[#B65F3D] text-white border-[#B65F3D]"
                : "bg-white text-[#29251F] border-[#D9CCB8] hover:border-[#B65F3D]"
            }`}
          >
            {col.title_bn}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-12 text-center">
          <p className="font-semibold text-[#29251F]">
            এই মৌসুমী আয়োজনে শীঘ্রই নতুন পদ যুক্ত হচ্ছে।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
