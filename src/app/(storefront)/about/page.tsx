import { PITHA_PHOTOS } from "@/lib/pitha-photos";
import { EXTRA_PITHAS } from "@/lib/seed-catalog-extra";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { Button } from "@/components/ui/button";
import {
  AlpanaSectionDivider,
  KanthaStitchRule,
  TerracottaCornerMotif,
} from "@/components/brand/bengali-motifs";

const PITHA_NAMES: Record<string, string> = {
  ...Object.fromEntries(EXTRA_PITHAS.map((p) => [p.key, p.name_bn])),
  "mochmoche-teler-o-pakan-pitha": "মচমচে তেলের ও পাকান পিঠা",
  "nabanna-o-boishakhi-utsab-dala": "নবান্ন ও বৈশাখী উৎসব ডালা",
};

export const metadata: Metadata = {
  title: "আমাদের গল্প — ঘরের রান্নাঘর থেকে আপনার টেবিলে",
  description:
    "ঘরোয়া পিঠাঘরের ঐতিহ্যবাহী বাংলা পিঠা ও প্রিজারভেটিভমুক্ত হোমমেড কেক তৈরির গল্প জানুন।",
};

export default async function AboutPage() {
  const settings = (await Repository.getSiteSettings());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B65F3D]">
          আমাদের পরিচয় ও ঐতিহ্য
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#29251F] leading-tight">
          গ্রামবাংলার মাটির চুলার ঘ্রাণ ও মায়ের হাতের অকৃত্রিম ভালোবাসা
        </h1>
        <p className="text-base sm:text-lg text-[#777064] leading-relaxed">
          ব্যস্ত নাগরিক জীবনে অনেকেই মিস করেন কুয়াশাভেজা শীতের সকালে ভাপা পিঠার উষ্ণতা, নতুন ধানের ক্ষীরসা পাটিসাপটা কিংবা নকশি পিঠার কারুকাজ। {settings.business_name_bn}-এর জন্ম হয়েছে সেই শিকড়ের স্বাদটুকু অবিকল ঘরোয়া মান ও পরিচ্ছন্নতায় আপনার কাছে পৌঁছে দেওয়ার তাগিদ থেকে।
        </p>
        <AlpanaSectionDivider className="pt-2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white rounded-lg border border-[#E9DFD0] p-6 sm:p-10">
        <div className="lg:col-span-6 space-y-2">
          <div className="relative aspect-4/3 rounded-md overflow-hidden bg-[#F5ECDC] border border-[#E9DFD0]">
            <Image
              src="/images/story-clay-stove.jpg"
              alt="ঘরোয়া রান্নাঘরে পিঠা প্রস্তুতি"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <p className="text-[11px] text-[#777064]">
            নমুনা ডেমো ছবি — প্রকৃত পারিবারিক রান্নাঘরের ছবি অ্যাডমিন প্যানেল থেকে যুক্ত করা যাবে।
          </p>
        </div>
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-bold tracking-[0.12em] text-[#B65F3D]">
            ঘরোয়া প্রস্তুতি প্রক্রিয়া
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#245C45]">
            কীভাবে আমাদের রান্নাঘরে প্রতিটি পদ প্রস্তুত হয়?
          </h2>
          <p className="text-[#29251F] leading-relaxed">
            আমাদের কোনো বাণিজ্যিক ফ্যাক্টরি বা দীর্ঘমেয়াদী কোল্ড-স্টোরেজ নেই। প্রতিটি অর্ডার পাওয়ার পর পরিবারের সদস্যদের তত্ত্বাবধানে তাজা আতপ চাল ভিজিয়ে ভাঙানো হয়, নারিকেল কোরানো হয় এবং খাঁটি দুধ জাল দিয়ে ক্ষীরসা তৈরি করা হয়।
          </p>
          <p className="text-[#777064] leading-relaxed">
            একইভাবে আমাদের হোমমেড কেকগুলোতে বাজারের কৃত্রিম প্রিজারভেটিভ বা মার্জারিন ব্যবহার না করে খাঁটি বাটার, তাজা ডিম ও মানসম্মত কোকো ব্যবহার করা হয়—যেন পরিবারের শিশু থেকে বয়োজ্যেষ্ঠ সবাই নিশ্চিন্তে উপভোগ করতে পারেন।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-4 border-y border-[#E9DFD0]">
        <div className="space-y-2 md:pr-6 md:border-r border-[#E9DFD0]">
          <span className="text-xs font-bold text-[#B65F3D] tracking-widest">০১</span>
          <h3 className="text-lg font-bold text-[#245C45]">খাঁটি দেশি উপকরণ</h3>
          <p className="text-sm text-[#777064] leading-relaxed">
            যশোর ও ফরিদপুরের মৌসুমী খেজুরের গুড়, দিনাজপুরের সুগন্ধি আতপ চাল এবং খাঁটি তরল দুধ আমাদের মূল শক্তি।
          </p>
        </div>
        <div className="space-y-2 md:pr-6 md:border-r border-[#E9DFD0]">
          <span className="text-xs font-bold text-[#B65F3D] tracking-widest">০২</span>
          <h3 className="text-lg font-bold text-[#245C45]">স্বচ্ছ খাদ্য তথ্য</h3>
          <p className="text-sm text-[#777064] leading-relaxed">
            প্রতিটি পণ্যের পাতায় ব্যবহৃত উপকরণ, অ্যালার্জেন সতর্কতা, সংরক্ষণ পদ্ধতি ও মেয়াদ স্পষ্টভাবে উল্লেখ থাকে।
          </p>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#B65F3D] tracking-widest">০৩</span>
          <h3 className="text-lg font-bold text-[#245C45]">উৎসব ও পারিবারিক বন্ধন</h3>
          <p className="text-sm text-[#777064] leading-relaxed">
            নবান্ন, পহেলা বৈশাখ, ঈদ কিংবা জন্মদিন—আপনার পারিবারিক আয়োজনের আনন্দ দ্বিগুণ করতে আমরা কাস্টম ডালা ও গিফট বক্স প্রস্তুত করি।
          </p>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg bg-[#245C45] text-white">
        <KanthaStitchRule variant="dark" />
        <div className="relative p-8 sm:p-12 text-center space-y-4">
          <TerracottaCornerMotif className="absolute top-3 left-3 h-7 w-7 opacity-60" />
          <TerracottaCornerMotif className="absolute bottom-3 right-3 h-7 w-7 rotate-180 opacity-60" />
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            আজই ঘরের স্বাদ পরখ করে দেখুন
          </h2>
          <p className="text-sm sm:text-base text-[#FFF8ED]/88 max-w-xl mx-auto">
            আমাদের মৌসুমী পিঠা, ঐতিহ্যবাহী নকশি পিঠা কিংবা কাস্টমাইজড কেক অর্ডার করুন অনলাইনে।
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/shop">
              <Button variant="accent">পিঠা ও কেক দেখুন</Button>
            </Link>
            <Link href="/contact">
              <Button
                variant="outline"
                className="bg-transparent text-white border-white/40 hover:bg-white/10"
              >
                যোগাযোগ করুন
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <section id="photo-credits" className="scroll-mt-24 rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#245C45]">ছবির কৃতজ্ঞতা</h2>
        <p className="text-sm text-[#777064] leading-relaxed">
          অনেক পিঠার ছবি উইকিমিডিয়া কমন্সের আলোকচিত্রীদের তোলা, মুক্ত লাইসেন্সে ব্যবহৃত (প্রয়োজনে ক্রপ ও ছোট করা হয়েছে)।
          আমাদের রান্নাঘরের নিজস্ব ছবি এলে সেগুলো বদলে দেওয়া হবে। প্রত্যেক আলোকচিত্রীকে ধন্যবাদ।
        </p>
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-[#B65F3D] hover:underline">
            {Object.keys(PITHA_PHOTOS).length}টি ছবির তালিকা দেখুন
          </summary>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 text-xs text-[#5E574C]">
            {Object.entries(PITHA_PHOTOS).map(([key, c]) => (
              <li key={key}>
                <span className="font-semibold text-[#245C45]">{PITHA_NAMES[key] ?? key}</span>
                {" — "}
                <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#B65F3D]">
                  {c.title}
                </a>
                {", "}
                {c.artist},{" "}
                {c.licenseUrl ? (
                  <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline hover:text-[#B65F3D]">
                    {c.license}
                  </a>
                ) : (
                  c.license
                )}
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
