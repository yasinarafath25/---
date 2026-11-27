import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { ProductCard } from "@/components/storefront/product-card";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { OccasionShelves, SeasonShelves } from "@/components/storefront/seasonal-shelves";
import { SEASONS, getCurrentSeason, seasonOrder } from "@/lib/seasons";
import {
  AlpanaSectionDivider,
  KanthaStitchRule,
  TerracottaCornerMotif,
} from "@/components/brand/bengali-motifs";
import { Button } from "@/components/ui/button";
import { formatBDT, formatDateBn } from "@/lib/utils";

export default async function HomePage() {
  const settings = (await Repository.getSiteSettings());
  const heroBanners = (await Repository.getBanners("HERO"));
  const galleryBanners = (await Repository.getBanners("GALLERY"));
  const categories = (await Repository.getCategories());
  const collections = (await Repository.getSeasonalCollections());
  const winterCampaign =
    collections.find((c) => c.slug === "winter-pitha-festival") ??
    collections[0];
  const secondaryCampaigns = collections
    .filter((c) => c.id !== winterCampaign?.id)
    .slice(0, 3);

  const bestsellers = (await Repository.queryProducts({
    bestsellerOnly: true,
    pageSize: 6,
  })).items;
  const winterProducts = (await Repository.queryProducts({
    collectionSlug: "winter-pitha-festival",
    pageSize: 4,
  })).items;
  const packageProducts = (await Repository.queryProducts({
    categorySlug: "special-packages",
    pageSize: 2,
  })).items;
  const eidPackages = (await Repository.queryProducts({
    categorySlug: "eid-special",
    pageSize: 2,
  })).items;
  const festivalPackages = (await Repository.queryProducts({
    categorySlug: "festival-specials",
    pageSize: 2,
  })).items;
  // ঋতু অনুযায়ী সাজানো: current season → next → … (all six), then occasions.
  const currentSeason = getCurrentSeason(new Date(), settings.season_override);
  const seasonRotation = seasonOrder(currentSeason);
  const allProducts = (await Repository.queryProducts({ pageSize: 500 })).items;

  const verifiedReviews = (await Repository.getApprovedReviews()).slice(0, 6);

  const hero = heroBanners[0] ?? {
    eyebrow_bn: "শীতকালীন বিশেষ আয়োজন • শতভাগ ঘরোয়া",
    title_bn: "বাংলার পিঠা, ঘরের ভালোবাসায়",
    subtitle_bn:
      "গ্রামবাংলার ঐতিহ্যবাহী পিঠা ও ঘরে তৈরি কেক, এখন আপনার দোরগোড়ায়।",
    cta_label_bn: "পিঠা অর্ডার করুন",
    cta_href: "/shop",
    secondary_cta_label_bn: "আমাদের গল্প জানুন",
    secondary_cta_href: "/about",
    image_url: "/images/hero-bengali-kitchen.jpg",
  };

  const specialBoxes = [
    ...packageProducts,
    ...eidPackages,
    ...festivalPackages,
  ].slice(0, 3);
  const flagshipBox = specialBoxes[0];
  const secondaryBoxes = specialBoxes.slice(1, 3);

  const [leadGallery, ...restGallery] = galleryBanners;

  return (
    <div className="space-y-20 md:space-y-24 pb-4">
      {/* 1. HERO — Asymmetric Architectural Editorial Split with Nakshi Kantha Hem */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="overflow-hidden rounded-lg border border-[#1B4735] bg-[#245C45] text-[#FFF8ED]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Editorial Typography Column */}
            <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#D6A64F] border-b border-[#D6A64F]/35 pb-3 inline-block">
                  {hero.eyebrow_bn}
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-[1.22]">
                  {hero.title_bn}
                </h1>

                <p className="text-base text-[#FFF8ED]/90 leading-relaxed">
                  {hero.subtitle_bn}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link href={hero.cta_href || "/shop"}>
                    <Button variant="accent" size="lg" className="font-bold">
                      {hero.cta_label_bn || "পিঠা অর্ডার করুন"}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={hero.secondary_cta_href || "/about"}>
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-[#FFF8ED]/40 bg-transparent text-[#FFF8ED] hover:bg-[#1B4735] hover:border-[#D6A64F] hover:text-white"
                    >
                      {hero.secondary_cta_label_bn || "আমাদের গল্প জানুন"}
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="pt-5 border-t border-white/15 grid grid-cols-3 gap-4 text-xs text-[#E9DFD0]">
                <div>
                  <span className="block font-bold text-[#D6A64F]">খাঁটি উপকরণ</span>
                  <span>নতুন চাল ও খেজুর গুড়</span>
                </div>
                <div>
                  <span className="block font-bold text-[#D6A64F]">তাজা প্রস্তুতি</span>
                  <span>অর্ডার পাওয়ার পর তৈরি</span>
                </div>
                <div>
                  <span className="block font-bold text-[#D6A64F]">যত্নশীল প্যাক</span>
                  <span>হোম ডেলিভারি ব্যবস্থা</span>
                </div>
              </div>
            </div>

            {/* Hero Primary Food Photograph (7 cols — unobstructed natural lighting) */}
            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[400px] lg:min-h-[500px] bg-[#183E2E]">
              <Image
                src={hero.image_url}
                alt={hero.title_bn}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
              <span className="absolute bottom-3 right-3 rounded-sm bg-[#29251F]/85 px-2.5 py-1 text-[11px] font-medium text-[#FFF8ED]">
                নমুনা ডেমো ছবি • অ্যাডমিন থেকে পরিবর্তনযোগ্য
              </span>
            </div>
          </div>

          <div className="bg-[#1C4A37] py-1 border-t border-[#D6A64F]/30">
            <KanthaStitchRule variant="dark" />
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES — Unboxed Heritage Plated Index with Handcrafted Alpana Divider */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-11 space-y-3">
          <AlpanaSectionDivider tone="terracotta" />
          <h2 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
            আমাদের ঘরোয়া পিঠা ও কেকের সম্ভার
          </h2>
          <p className="text-sm sm:text-base text-[#777064]">
            শীতের সকালের ভাপা পিঠা থেকে জন্মদিনের প্রিজারভেটিভমুক্ত কেক—প্রতিটি পদ তৈরি হয় ঘরের মমতায়।
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-x-5 gap-y-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group last:col-span-2 sm:last:col-span-1 flex flex-col items-center text-center"
            >
              <div className="relative h-28 w-28 sm:h-30 sm:w-30 rounded-full overflow-hidden bg-[#F5ECDC] border-2 border-[#E9DFD0] p-1 group-hover:border-[#B65F3D] transition-colors">
                <div className="relative h-full w-full rounded-full overflow-hidden">
                  <Image
                    src={cat.image_url}
                    alt={cat.name_bn}
                    fill
                    sizes="128px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#29251F] group-hover:text-[#245C45]">
                {cat.name_bn}
              </h3>
              <span className="text-[11px] text-[#777064] mt-0.5">
                {cat.name_en}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2b. SEASON-FIRST SHELVES — six Bengali seasons starting with the current one */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" aria-labelledby="season-shelves-title">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-1">
              ষড়ঋতুর পিঠা • এখন {SEASONS[currentSeason].name_bn}কাল
            </p>
            <h2 id="season-shelves-title" className="text-2xl sm:text-3xl font-bold text-[#29251F]">
              ঋতু অনুযায়ী পিঠা
            </h2>
            <p className="text-sm text-[#777064] mt-1">
              চলতি ঋতুর পিঠা সবার আগে, তারপর পরের ঋতুগুলো একে একে।
            </p>
          </div>
          <Link href="/seasons">
            <Button variant="outline">
              ছয় ঋতুর পিঠার পঞ্জিকা
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <SeasonShelves order={seasonRotation} products={allProducts} layout="row" limitPerSeason={20} />
      </section>

      {/* 2c. OCCASIONS — Eid, wedding, Boishakh … one after another */}
      <section className="bg-[#F5ECDC] border-y border-[#E9DFD0] py-14 md:py-16" aria-labelledby="occasion-shelves-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-1">
                উৎসব ও অনুষ্ঠান
              </p>
              <h2 id="occasion-shelves-title" className="text-2xl sm:text-3xl font-bold text-[#29251F]">
                ঈদ, বিয়ে ও অনুষ্ঠানের পিঠা
              </h2>
            </div>
            <Link href="/occasions">
              <Button variant="outline">
                সব অনুষ্ঠান দেখুন
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <OccasionShelves products={allProducts} layout="row" limitPerOccasion={8} />
        </div>
      </section>

      {/* 3. SEASONAL COLLECTION — Asymmetric Magazine Feature Spread */}
      <section className="bg-[#F5ECDC] border-y border-[#E9DFD0] py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {winterCampaign && (
            <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#D9CCB8] bg-white rounded-lg overflow-hidden">
              <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] bg-[#1D4B38]">
                <Image
                  src={
                    winterCampaign.banner_url ||
                    "/images/banners/seasonal-winter.jpg"
                  }
                  alt={winterCampaign.title_bn}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </div>

              <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between bg-[#245C45] text-[#FFF8ED] space-y-6">
                <div className="space-y-3">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#D6A64F]">
                    {winterCampaign.badge_text}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">
                    {winterCampaign.title_bn}
                  </h2>
                  <p className="text-sm text-[#FFF8ED]/90 leading-relaxed">
                    {winterCampaign.description_bn || winterCampaign.subtitle_bn}
                  </p>
                  <div className="pt-2">
                    <Link href={`/collections/${winterCampaign.slug}`}>
                      <Button variant="accent">
                        শীতকালীন কালেকশন দেখুন
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Secondary Seasonal Links — Editorial text index */}
                <div className="pt-5 border-t border-white/15 space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#D6A64F] font-semibold">
                    অন্যান্য মৌসুমী আয়োজন
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                    {secondaryCampaigns.map((col) => (
                      <Link
                        key={col.id}
                        href={`/collections/${col.slug}`}
                        className="font-semibold text-[#FFF8ED] underline decoration-[#D6A64F]/60 underline-offset-4 hover:text-[#D6A64F]"
                      >
                        {col.title_bn}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {winterProducts.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
                    চলমান মৌসুমী মেনু
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#29251F]">
                    শীতের তাজা পিঠা সম্ভার
                  </h3>
                </div>
                <Link
                  href="/collections/winter-pitha-festival"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
                >
                  সব মৌসুমী পিঠা দেখুন <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {winterProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. BESTSELLING PRODUCTS — Clean Structured 3-Column Shop Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-8 border-b border-[#E9DFD0]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-1">
              গ্রাহকদের পছন্দের শীর্ষে
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
              জনপ্রিয় ঘরোয়া পিঠা ও কেক
            </h2>
          </div>
          <Link href="/shop">
            <Button variant="outline">
              সম্পূর্ণ মেনু দেখুন
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. OUR HOMEMADE STORY — Full-Width Print Editorial Band with Kantha Borders */}
      <section className="bg-[#F5ECDC]/80">
        <KanthaStitchRule variant="light" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-2.5">
              <div className="relative aspect-4/3 rounded-lg overflow-hidden border border-[#D9CCB8] bg-[#E9DFD0]">
                <Image
                  src="/images/story-clay-stove.jpg"
                  alt="বাংলার গ্রামীণ মাটির চুলা ও ঘরোয়া রান্নাঘর"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <p className="text-xs text-[#777064]">
                আবহমান বাংলার মাটির চুলা, বাঁশের কুলা ও কাঁসার বাসনের ঐতিহ্য থেকে অনুপ্রাণিত (নমুনা চিত্র)।
              </p>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-2">
                  আমাদের ঘরোয়া রান্নাঘরের গল্প
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#29251F] leading-snug">
                  {settings.story_headline_bn}
                </h2>
              </div>

              <p className="text-base text-[#29251F]/90 leading-relaxed">
                {settings.story_excerpt_bn}
              </p>

              <ol className="space-y-3.5 pt-2 border-t border-[#D9CCB8]">
                <li className="flex items-baseline gap-3 text-sm">
                  <span className="font-bold text-[#B65F3D] shrink-0">০১</span>
                  <span className="text-[#29251F]">
                    বাণিজ্যিক কারখানা নয়—নিজস্ব পারিবারিক রান্নাঘরে পরিচ্ছন্ন পরিবেশে প্রতিটি ব্যাচ প্রস্তুত।
                  </span>
                </li>
                <li className="flex items-baseline gap-3 text-sm">
                  <span className="font-bold text-[#B65F3D] shrink-0">০২</span>
                  <span className="text-[#29251F]">
                    কৃত্রিম রঙ, প্রিজারভেটিভ বা স্যাকারিনমুক্ত খাঁটি খেজুর গুড় ও তরল গরুর দুধের ব্যবহার।
                  </span>
                </li>
                <li className="flex items-baseline gap-3 text-sm">
                  <span className="font-bold text-[#B65F3D] shrink-0">০৩</span>
                  <span className="text-[#29251F]">
                    প্রতিটি পদের উপকরণ, অ্যালার্জেন সতর্কতা ও সংরক্ষণ মেয়াদ স্পষ্টভাবে উল্লেখিত।
                  </span>
                </li>
              </ol>

              <div className="pt-2">
                <Link href="/about">
                  <Button variant="secondary">
                    আমাদের গল্প বিস্তারিত পড়ুন
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <KanthaStitchRule variant="light" />
      </section>

      {/* 6. SPECIAL PACKAGES — Asymmetric 1 + 2 Gift Showcase Composition */}
      {flagshipBox && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-8 border-b border-[#E9DFD0]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-1">
                প্রিয়জনকে উপহার ও পারিবারিক আড্ডা
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
                ফ্যামিলি পিঠা বক্স ও উৎসব ডালা
              </h2>
            </div>
            <Link
              href="/category/special-packages"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
            >
              সব প্যাকেজ দেখুন <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Flagship Feature Box */}
            <article className="lg:col-span-6 rounded-lg border border-[#E9DFD0] bg-white overflow-hidden flex flex-col justify-between">
              <Link
                href={`/product/${flagshipBox.slug}`}
                className="relative aspect-16/10 block bg-[#F5ECDC]"
              >
                <Image
                  src={flagshipBox.images[0].url}
                  alt={flagshipBox.name_bn}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute bottom-2.5 right-2.5 rounded-sm bg-[#29251F]/85 px-2 py-0.5 text-[10px] text-[#FFF8ED]">
                  নমুনা ডেমো ছবি
                </span>
              </Link>
              <div className="p-6 space-y-3">
                <span className="text-xs font-bold text-[#B65F3D]">
                  {flagshipBox.unit_label}
                </span>
                <h3 className="text-2xl font-bold text-[#29251F]">
                  <Link
                    href={`/product/${flagshipBox.slug}`}
                    className="hover:text-[#245C45]"
                  >
                    {flagshipBox.name_bn}
                  </Link>
                </h3>
                <p className="text-sm text-[#777064] leading-relaxed">
                  {flagshipBox.short_description_bn}
                </p>
                <div className="pt-3 border-t border-[#E9DFD0] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-2xl font-bold text-[#245C45]">
                      {formatBDT(flagshipBox.effective_price)}
                    </span>
                    {flagshipBox.effective_price < flagshipBox.base_price && (
                      <span className="ml-2 text-xs text-[#777064] line-through">
                        {formatBDT(flagshipBox.base_price)}
                      </span>
                    )}
                  </div>
                  <Link href={`/product/${flagshipBox.slug}`}>
                    <Button>
                      প্যাকেজ দেখুন <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </article>

            {/* Right Stacked Horizontal Feature Rows */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              {secondaryBoxes.map((pkg) => (
                <article
                  key={pkg.id}
                  className="flex-1 rounded-lg border border-[#E9DFD0] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <Link
                    href={`/product/${pkg.slug}`}
                    className="sm:col-span-5 relative min-h-[200px] bg-[#F5ECDC]"
                  >
                    <Image
                      src={pkg.images[0].url}
                      alt={pkg.name_bn}
                      fill
                      sizes="(max-width: 640px) 100vw, 220px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-[#B65F3D]">
                        {pkg.category.name_bn} • {pkg.unit_label}
                      </span>
                      <h3 className="text-lg font-bold text-[#29251F]">
                        <Link
                          href={`/product/${pkg.slug}`}
                          className="hover:text-[#245C45]"
                        >
                          {pkg.name_bn}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#777064] line-clamp-2">
                        {pkg.short_description_bn}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E9DFD0] flex items-center justify-between gap-2">
                      <span className="text-xl font-bold text-[#245C45]">
                        {formatBDT(pkg.effective_price)}
                      </span>
                      <Link href={`/product/${pkg.slug}`}>
                        <Button variant="outline" size="sm">
                          বিস্তারিত দেখুন
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. WHY CHOOSE US — Minimal Typographic Manifesto on Deep Bengali Green (Zero Icon Clutter) */}
      <section className="bg-[#245C45] text-[#FFF8ED] py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D6A64F] mb-2">
              কেন ঘরোয়া পিঠাঘর
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              ঘরের আন্তরিকতা ও স্বচ্ছ মানের চারটি ভিত্তি
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#D6A64F]/30 divide-y md:divide-y-0 lg:divide-x divide-[#D6A64F]/25">
            {[
              {
                num: "০১",
                title: "ঘরে তৈরি",
                desc: "পরিবারের সদস্যদের তত্ত্বাবধানে ঘরোয়া রান্নাঘরে সম্পূর্ণ স্বাস্থ্যসম্মতভাবে প্রতিটি পদ তৈরি করা হয়।",
              },
              {
                num: "০২",
                title: "অর্ডার অনুযায়ী প্রস্তুত",
                desc: "আগে থেকে বানিয়ে রাখা বাসি খাবার নয়; আপনার অর্ডার নিশ্চিত হওয়ার পর তাজা ব্যাচে প্রস্তুত করা হয়।",
              },
              {
                num: "০৩",
                title: "ঐতিহ্যবাহী রেসিপি",
                desc: "নানি-দাদির হাতের চিরচেনা মাপ ও পদ্ধতিতে ঢেঁকিছাঁটা আতপ চাল, খেজুর গুড় ও ঘন ক্ষীরসার ব্যবহার।",
              },
              {
                num: "০৪",
                title: "যত্নসহকারে প্যাকেজিং",
                desc: "ফুড-গ্রেড বক্সে আলাদা কম্পার্টমেন্টে সাজিয়ে পাঠানো হয় যেন পিঠা ও কেক অক্ষত ও সতেজ পৌঁছায়।",
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="py-6 lg:py-8 lg:px-6 first:lg:pl-0 last:lg:pr-0 space-y-3"
              >
                <span className="block text-3xl font-bold text-[#D6A64F] leading-none">
                  {pillar.num}
                </span>
                <h3 className="text-lg font-bold text-white">{pillar.title}</h3>
                <p className="text-sm text-[#FFF8ED]/85 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. VERIFIED CUSTOMER REVIEWS — Terracotta Framed Editorial Quote Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <AlpanaSectionDivider tone="terracotta" />
          <h2 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
            যাচাইকৃত গ্রাহক মতামত
          </h2>
        </div>

        {verifiedReviews.length === 0 ? (
          <div className="relative rounded-lg border border-[#E9DFD0] bg-white p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-3">
            <TerracottaCornerMotif className="absolute top-3 left-3 w-6 h-6" />
            <TerracottaCornerMotif className="absolute bottom-3 right-3 w-6 h-6 rotate-180" />
            <p className="text-base sm:text-lg font-bold text-[#29251F]">
              আমরা কোনো কাল্পনিক বা সাজানো রিভিউ প্রদর্শন করি না।
            </p>
            <p className="text-sm text-[#777064] leading-relaxed">
              অর্ডার ডেলিভারি সম্পন্ন হওয়ার পর গ্রাহকরা তাঁদের অ্যাকাউন্ট থেকে যে প্রকৃত অভিজ্ঞতা জানান, শুধুমাত্র সেগুলোই এখানে প্রকাশিত হয়।
            </p>
            <div className="pt-2">
              <Link href="/account">
                <Button variant="outline" size="sm">
                  আপনার অর্ডারের মতামত জানান
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {verifiedReviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-0.5 text-[#D6A64F]"
                    aria-label={`${rev.rating} স্টার`}
                  >
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#D6A64F]" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-[#1F6E4A]">
                    যাচাইকৃত ক্রেতা
                  </span>
                </div>
                <p className="text-sm text-[#29251F] leading-relaxed">
                  “{rev.comment}”
                </p>
                <footer className="pt-3 border-t border-[#E9DFD0] flex items-center justify-between text-xs text-[#777064]">
                  <span className="font-bold text-[#29251F]">
                    {rev.reviewer_name}
                  </span>
                  <span>{formatDateBn(rev.created_at)}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* 9. KITCHEN VISUAL JOURNAL (Gallery) — Asymmetric Mosaic with Unobstructed Photography */}
      {leadGallery && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 mb-8 border-b border-[#E9DFD0]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D] mb-1">
                আমাদের রান্নাঘরের ঝলক
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
                ফেসবুক ও ইনস্টাগ্রাম গ্যালারি
              </h2>
            </div>
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
            >
              আমাদের পেজে যুক্ত হোন <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Lead Photo */}
            <Link
              href={leadGallery.cta_href || "/shop"}
              className="lg:col-span-6 group rounded-lg overflow-hidden border border-[#E9DFD0] bg-white flex flex-col"
            >
              <div className="relative flex-1 min-h-[280px] sm:min-h-[360px] bg-[#1D4B38]">
                <Image
                  src={leadGallery.image_url}
                  alt={leadGallery.title_bn}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 bg-white border-t border-[#E9DFD0]">
                <span className="text-xs font-bold text-[#B65F3D]">
                  {leadGallery.eyebrow_bn}
                </span>
                <p className="text-base font-bold text-[#29251F] mt-0.5 group-hover:text-[#245C45]">
                  {leadGallery.title_bn}
                </p>
              </div>
            </Link>

            {/* Right Structured 3-Frame Grid */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {restGallery.map((item, idx) => (
                <Link
                  key={item.id}
                  href={item.cta_href || "/shop"}
                  className={`group rounded-lg overflow-hidden border border-[#E9DFD0] bg-white flex flex-col ${
                    idx === 0 ? "sm:col-span-2" : ""
                  }`}
                >
                  <div
                    className={`relative bg-[#1D4B38] ${
                      idx === 0 ? "aspect-16/9" : "aspect-4/3"
                    }`}
                  >
                    <Image
                      src={item.image_url}
                      alt={item.title_bn}
                      fill
                      sizes="(max-width: 1024px) 100vw, 25vw"
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 bg-white border-t border-[#E9DFD0]">
                    <span className="text-[11px] font-bold text-[#B65F3D]">
                      {item.eyebrow_bn}
                    </span>
                    <p className="text-sm font-bold text-[#29251F] line-clamp-1 group-hover:text-[#245C45]">
                      {item.title_bn}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. NEWSLETTER — Calm Editorial Invitation Strip */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-[#245C45] text-white p-8 sm:p-12 text-center space-y-5 border border-[#D6A64F]/40">
          <AlpanaSectionDivider tone="gold" />
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            নতুন মৌসুমের পিঠা ও উৎসব প্রি-অর্ডারের খবর সবার আগে পান
          </h2>
          <p className="text-sm sm:text-base text-[#FFF8ED]/85 max-w-xl mx-auto">
            শীতকালীন খেজুর গুড়ের ব্যাচ, নবান্ন উৎসব ও ঈদের স্পেশাল গিফট বক্স চালু হলেই আমরা আপনাকে জানাব।
          </p>
          <div className="pt-1">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
