import type { Metadata } from "next";
import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { SeasonShelves } from "@/components/storefront/seasonal-shelves";
import { SEASONS, getCurrentSeason, seasonOrder } from "@/lib/seasons";
import { toBengaliDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ছয় ঋতুর পিঠা — ঋতু অনুযায়ী পিঠার পঞ্জিকা",
  description:
    "গ্রীষ্ম, বর্ষা, শরৎ, হেমন্ত, শীত ও বসন্ত — চলতি ঋতুর পিঠা সবার আগে, তারপর পরের ঋতুগুলোর পিঠা একে একে।",
};

export default async function SeasonsPage() {
  const settings = await Repository.getSiteSettings();
  const current = getCurrentSeason(new Date(), settings.season_override);
  const order = seasonOrder(current);
  const products = (await Repository.queryProducts({ pageSize: 500 })).items;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">ষড়ঋতুর পিঠা</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#29251F]">ঋতু অনুযায়ী পিঠার পঞ্জিকা</h1>
        <p className="text-sm text-[#777064] max-w-2xl">
          এখন চলছে <strong className="text-[#245C45]">{SEASONS[current].name_bn}কাল</strong> (
          {SEASONS[current].months_bn})। চলতি ঋতুর পিঠা সবার উপরে, তারপর পরের ঋতুগুলো ধাপে ধাপে।
        </p>
      </header>

      {/* Jump links in rotation order */}
      <nav aria-label="ঋতু" className="flex flex-wrap gap-2">
        {order.map((key, i) => (
          <Link
            key={key}
            href={`#season-${key}`}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold border ${
              i === 0
                ? "bg-[#245C45] text-white border-[#245C45]"
                : "bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#245C45]"
            }`}
          >
            <span className="text-xs opacity-80">{toBengaliDigits(i + 1)}.</span>
            {SEASONS[key].name_bn}
          </Link>
        ))}
      </nav>

      <SeasonShelves order={order} products={products} showEmpty headingLevel="h2" />
    </div>
  );
}
