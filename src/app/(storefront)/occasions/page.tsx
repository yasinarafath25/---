import type { Metadata } from "next";
import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { OccasionShelves } from "@/components/storefront/seasonal-shelves";
import { OCCASIONS, OCCASION_KEYS } from "@/lib/seasons";
import { toBengaliDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "উৎসব ও অনুষ্ঠানের পিঠা — ঈদ, বিয়ে, বৈশাখ, নবান্ন",
  description:
    "ঈদ, বিয়ে ও গায়ে হলুদ, পহেলা বৈশাখ, নবান্ন, পৌষ সংক্রান্তি, জন্মদিন ও পারিবারিক অনুষ্ঠানের জন্য ঘরে তৈরি পিঠা ও কেক।",
};

export default async function OccasionsPage() {
  const products = (await Repository.queryProducts({ pageSize: 500 })).items;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">উৎসব ও অনুষ্ঠান</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#29251F]">উৎসব ও অনুষ্ঠানের পিঠা</h1>
        <p className="text-sm text-[#777064] max-w-2xl">
          প্রতিটি অনুষ্ঠানের পিঠা আলাদা করে সাজানো — একটির পর একটি। বড় অর্ডার বা বিশেষ ডালার জন্য আগাম জানান।
        </p>
      </header>

      <nav aria-label="অনুষ্ঠান" className="flex flex-wrap gap-2">
        {OCCASION_KEYS.map((key, i) => (
          <Link
            key={key}
            href={`#occasion-${key}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold border bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#B65F3D]"
          >
            <span className="text-xs text-[#B65F3D]">{toBengaliDigits(i + 1)}.</span>
            {OCCASIONS[key].name_bn}
          </Link>
        ))}
      </nav>

      <OccasionShelves products={products} showEmpty headingLevel="h2" />
    </div>
  );
}
