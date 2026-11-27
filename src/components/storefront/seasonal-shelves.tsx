import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import { ScrollRow } from "@/components/storefront/scroll-row";
import {
  OCCASIONS,
  OCCASION_KEYS,
  SEASONS,
  type OccasionKey,
  type SeasonKey,
} from "@/lib/seasons";
import { toBengaliDigits } from "@/lib/utils";
import type { ProductWithDetails } from "@/types/domain";

type ShelfLayout = "grid" | "row";

/** Grid (full pages) or a horizontally scrolling row (homepage, 20+ items per shelf). */
function ShelfItems({
  items,
  layout,
  label,
  total,
  moreHref,
}: {
  items: ProductWithDetails[];
  layout: ShelfLayout;
  label: string;
  total: number;
  moreHref: string;
}) {
  if (layout === "row") {
    return (
      <ScrollRow label={label}>
        {items.map((p) => (
          <div key={p.id} role="listitem" className="w-64 sm:w-72 shrink-0 snap-start">
            <ProductCard product={p} />
          </div>
        ))}
        {total > items.length && (
          <div role="listitem" className="w-48 shrink-0 snap-start">
            <Link
              href={moreHref}
              className="h-full min-h-64 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#D9CCB8] bg-white text-center p-4 font-bold text-[#245C45] hover:border-[#245C45] hover:bg-[#FFF8ED]"
            >
              <span className="text-3xl">+{toBengaliDigits(total - items.length)}</span>
              <span className="text-sm">আরও পিঠা দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </ScrollRow>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

const STEP_LABEL = ["এখন চলছে", "পরবর্তী ঋতু", "এরপর আসছে", "আসছে", "আসছে", "আসছে"];

/** Six Bengali seasons in rotation order: current → next → … */
export function SeasonShelves({
  order,
  products,
  limitPerSeason,
  showEmpty = false,
  dedupe = false,
  layout = "grid",
  headingLevel = "h3",
}: {
  order: SeasonKey[];
  products: ProductWithDetails[];
  limitPerSeason?: number;
  showEmpty?: boolean;
  /** Show each product only once, under the nearest of its seasons (homepage). */
  dedupe?: boolean;
  layout?: ShelfLayout;
  headingLevel?: "h2" | "h3";
}) {
  const H = headingLevel;
  const placed = new Set<string>();
  return (
    <div className="space-y-12">
      {order.map((key, step) => {
        const season = SEASONS[key];
        const items = products.filter(
          (p) => (p.seasons ?? []).includes(key) && !(dedupe && placed.has(p.id))
        );
        if (items.length === 0 && !showEmpty) return null;
        const shown = limitPerSeason ? items.slice(0, limitPerSeason) : items;
        if (dedupe) shown.forEach((p) => placed.add(p.id));
        const isCurrent = step === 0;
        return (
          <section
            key={key}
            id={`season-${key}`}
            aria-labelledby={`season-${key}-title`}
            className={
              isCurrent
                ? "rounded-xl border-2 border-[#245C45] bg-[#FFF8ED] p-5 sm:p-7"
                : "rounded-xl border border-[#E9DFD0] bg-white p-5 sm:p-7"
            }
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-5 border-b border-[#E9DFD0]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center h-7 w-7 rounded-full text-xs font-bold ${
                      isCurrent ? "bg-[#245C45] text-white" : "bg-[#F5ECDC] text-[#5F584D]"
                    }`}
                    aria-hidden
                  >
                    {toBengaliDigits(step + 1)}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-sm ${
                      isCurrent
                        ? "bg-[#B65F3D] text-white"
                        : "bg-[#F5ECDC] text-[#777064]"
                    }`}
                  >
                    {STEP_LABEL[step]}
                  </span>
                  <span className="text-xs text-[#777064]">
                    {season.months_bn} • {season.range_bn}
                    {items.length > 0 ? ` • ${toBengaliDigits(items.length)} রকম পিঠা` : ""}
                  </span>
                </div>
                <H
                  id={`season-${key}-title`}
                  className={`font-bold text-[#29251F] ${isCurrent ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}
                >
                  {season.name_bn}কালের পিঠা
                </H>
                <p className="text-sm text-[#777064] max-w-2xl">{season.blurb_bn}</p>
              </div>
              {items.length > 0 && (
                <Link
                  href={`/shop?season=${key}`}
                  className="shrink-0 inline-flex items-center gap-1 text-sm font-bold text-[#245C45] hover:underline"
                >
                  {limitPerSeason && items.length > limitPerSeason
                    ? `সব ${toBengaliDigits(items.length)}টি দেখুন`
                    : "শপে দেখুন"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
            {items.length === 0 ? (
              <p className="text-sm text-[#777064] py-4">
                এই ঋতুর পিঠা শীঘ্রই মেনুতে যোগ হবে। আগাম অর্ডারের জন্য আমাদের সাথে{" "}
                <Link href="/contact" className="font-bold text-[#245C45] hover:underline">
                  যোগাযোগ করুন
                </Link>
                ।
              </p>
            ) : (
              <ShelfItems items={shown} layout={layout} label={`${season.name_bn}কালের পিঠা`} total={items.length} moreHref={`/seasons#season-${key}`} />
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Occasions (ঈদ, বিয়ে, বৈশাখ …) one after another in a fixed serial order. */
export function OccasionShelves({
  products,
  limitPerOccasion,
  showEmpty = false,
  only,
  layout = "grid",
  headingLevel = "h3",
}: {
  products: ProductWithDetails[];
  limitPerOccasion?: number;
  showEmpty?: boolean;
  only?: OccasionKey[];
  layout?: ShelfLayout;
  headingLevel?: "h2" | "h3";
}) {
  const H = headingLevel;
  const keys = only ?? [...OCCASION_KEYS];
  let shownIndex = 0;
  return (
    <div className="space-y-10">
      {keys.map((key) => {
        const occ = OCCASIONS[key];
        const items = products.filter((p) => (p.occasions ?? []).includes(key));
        if (items.length === 0 && !showEmpty) return null;
        shownIndex += 1;
        const shown = limitPerOccasion ? items.slice(0, limitPerOccasion) : items;
        return (
          <section
            key={key}
            id={`occasion-${key}`}
            aria-labelledby={`occasion-${key}-title`}
            className="space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#E9DFD0]">
              <div className="flex items-start gap-3">
                <span
                  className="mt-1 inline-flex items-center justify-center h-8 w-8 shrink-0 rounded-md bg-[#B65F3D] text-white text-sm font-bold"
                  aria-hidden
                >
                  {toBengaliDigits(shownIndex)}
                </span>
                <div>
                  <H id={`occasion-${key}-title`} className="text-xl sm:text-2xl font-bold text-[#29251F]">
                    {occ.name_bn}
                  </H>
                  <p className="text-sm text-[#777064]">{occ.blurb_bn}</p>
                </div>
              </div>
              {items.length > 0 && (
                <Link
                  href={`/shop?occasion=${key}`}
                  className="shrink-0 inline-flex items-center gap-1 text-sm font-bold text-[#245C45] hover:underline"
                >
                  {limitPerOccasion && items.length > limitPerOccasion
                    ? `সব ${toBengaliDigits(items.length)}টি দেখুন`
                    : "শপে দেখুন"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
            {items.length === 0 ? (
              <p className="text-sm text-[#777064]">
                এই অনুষ্ঠানের জন্য বিশেষ অর্ডার নেওয়া হয় —{" "}
                <Link href="/contact" className="font-bold text-[#245C45] hover:underline">
                  যোগাযোগ করুন
                </Link>
                ।
              </p>
            ) : (
              <ShelfItems items={shown} layout={layout} label={occ.name_bn} total={items.length} moreHref={`/occasions#occasion-${key}`} />
            )}
          </section>
        );
      })}
    </div>
  );
}
