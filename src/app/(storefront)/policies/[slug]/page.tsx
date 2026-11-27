import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

const POLICIES: Record<
  string,
  {
    title_bn: string;
    subtitle_bn: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  "privacy-policy": {
    title_bn: "গোপনীয়তা নীতি (Privacy Policy)",
    subtitle_bn: "গ্রাহকের ব্যক্তিগত তথ্য ও গোপনীয়তা সুরক্ষার নীতিমালা",
    sections: [
      {
        heading: "১. আমরা কী তথ্য সংগ্রহ করি",
        body: "অর্ডার প্রক্রিয়াকরণ ও ডেলিভারির জন্য আমরা শুধুমাত্র গ্রাহকের নাম, মোবাইল নম্বর, ইমেইল (ঐচ্ছিক) এবং ডেলিভারি ঠিকানা সংগ্রহ করি।",
      },
      {
        heading: "২. পেমেন্ট তথ্যের নিরাপত্তা",
        body: "আমরা কখনোই আপনার কার্ড নম্বর, পিন (PIN), সিভিভি (CVV) বা ওটিপি সংরক্ষণ করি না। অনলাইন পেমেন্ট সরাসরি অফিসিয়াল গেটওয়ের (bKash, Nagad, SSLCommerz) সুরক্ষিত সার্ভারে সম্পন্ন হয়।",
      },
      {
        heading: "৩. তথ্যের ব্যবহার",
        body: "আপনার তথ্য শুধুমাত্র অর্ডার কনফার্মেশন, ডেলিভারি সমন্বয় ও গ্রাহকসেবার কাজে ব্যবহৃত হয়। কোনো তৃতীয় পক্ষের কাছে ব্যক্তিগত তথ্য বিক্রি করা হয় না।",
      },
    ],
  },
  terms: {
    title_bn: "ব্যবহারের শর্তাবলী (Terms & Conditions)",
    subtitle_bn: "ওয়েবসাইট ব্যবহার ও অর্ডার প্রদানের সাধারণ নিয়মাবলী",
    sections: [
      {
        heading: "১. অর্ডার গ্রহণ ও প্রস্তুতি",
        body: "আমাদের সকল পিঠা ও কেক ঘরোয়াভাবে অর্ডার অনুযায়ী তৈরি হয়। প্রতিটি পণ্যের পাতায় উল্লিখিত প্রস্তুতি সময় (Preparation Time) ও ন্যূনতম অর্ডার পরিমাণ প্রযোজ্য হবে।",
      },
      {
        heading: "২. মূল্য ও প্রাপ্যতা",
        body: "মৌসুমী উপকরণের প্রাপ্যতার ওপর ভিত্তি করে শীতকালীন ও উৎসবের পিঠার প্রাপ্যতা নির্ধারিত হয়। অর্ডার নিশ্চিত হওয়ার পর সেই অর্ডারের মূল্য অপরিবর্তিত থাকে।",
      },
      {
        heading: "৩. কাস্টম ও প্রি-অর্ডার",
        body: "কাস্টমাইজড কেক ও বড় উৎসব ডালার ক্ষেত্রে নির্ধারিত অগ্রিম সময় হাতে রেখে অর্ডার প্রদান করতে হবে।",
      },
    ],
  },
  "return-refund": {
    title_bn: "রিটার্ন ও রিফান্ড নীতিমালা",
    subtitle_bn: "পচনশীল ঘরোয়া খাদ্যপণ্যের মান ও সমাধান নীতিমালা",
    sections: [
      {
        heading: "১. ডেলিভারির সময় যাচাই",
        body: "পচনশীল খাদ্যপণ্য হওয়ায় ডেলিভারি ম্যানের উপস্থিতিতে বক্স ও পণ্যের অবস্থা যাচাই করে নেওয়ার অনুরোধ করা হচ্ছে।",
      },
      {
        heading: "২. ক্ষতিগ্রস্ত বা ভুল পণ্য",
        body: "পরিবহনজনিত কারণে খাবার নষ্ট হলে বা ভুল পণ্য ডেলিভারি হলে ডেলিভারির ২ ঘণ্টার মধ্যে ছবি ও অর্ডার নম্বরসহ আমাদের জানালে দ্রুত রিপ্লেসমেন্ট অথবা পূর্ণ রিফান্ড প্রদান করা হবে।",
      },
      {
        heading: "৩. অর্ডার বাতিলকরণ",
        body: "রান্না শুরু হওয়ার পূর্বে (`PREPARING` স্ট্যাটাসের আগে) অর্ডার বাতিল করা যাবে। কাস্টমাইজড কেকের বেকিং শুরু হয়ে গেলে তা বাতিলযোগ্য নয়।",
      },
    ],
  },
  "delivery-policy": {
    title_bn: "ডেলিভারি নীতিমালা",
    subtitle_bn: "জোনভিত্তিক ডেলিভারি সময়, চার্জ ও কুরিয়ার নিয়মাবলী",
    sections: [
      {
        heading: "১. ঢাকা মেট্রো ও শহরতলী হোম ডেলিভারি",
        body: "ঢাকার ভেতরে নির্ধারিত ডেলিভারি জোনে আমাদের নিজস্ব/ডেডিকেটেড ডেলিভারি ব্যবস্থায় গরম পিঠা, দুধ চিতই ও ক্রিম কেক পৌঁছে দেওয়া হয়।",
      },
      {
        heading: "২. ঢাকার বাইরে কুরিয়ার",
        body: "পচনশীল ভাপা পিঠা, দুধ পিঠা বা ক্রিম কেক ঢাকার বাইরে পাঠানো হয় না। তবে শুকনো ও দীর্ঘস্থায়ী পিঠা (যেমন: নকশি পিঠা ও পাকান পিঠা) এয়ারটাইট প্যাকিংয়ে সারা বাংলাদেশে কুরিয়ার করা হয়।",
      },
      {
        heading: "৩. ডেলিভারি চার্জ ও ফ্রি ডেলিভারি",
        body: "চেকআউট পাতায় আপনার নির্বাচিত এলাকা অনুযায়ী স্বয়ংক্রিয়ভাবে ডেলিভারি চার্জ ও ফ্রি ডেলিভারি সীমা প্রদর্শিত হয়।",
      },
    ],
  },
  "food-safety": {
    title_bn: "খাদ্য নিরাপত্তা ও অ্যালার্জেন তথ্য",
    subtitle_bn: "ঘরোয়া পরিচ্ছন্নতা, উপকরণ স্বচ্ছতা ও অ্যালার্জি সতর্কতা",
    sections: [
      {
        heading: "১. ঘরোয়া হাইজিন ও তাজা উপকরণ",
        body: "প্রতিদিন পরিষ্কার বাসনপত্র, বিশুদ্ধ পানি এবং প্রিজারভেটিভমুক্ত তাজা উপকরণ ব্যবহার করে আমাদের পারিবারিক রান্নাঘরে খাবার প্রস্তুত করা হয়।",
      },
      {
        heading: "২. সাধারণ অ্যালার্জেন সতর্কতা",
        body: "আমাদের বিভিন্ন পদে দুধ ও দুগ্ধজাত ক্ষীরসা/মাখন (Dairy), ডিম (Eggs), গমের আটা/ময়দা (Gluten), নারিকেল (Coconut), তিল (Sesame) এবং বাদাম (Tree Nuts) ব্যবহৃত হয়। প্রতিটি পণ্যের বিস্তারিত পাতায় সুনির্দিষ্ট অ্যালার্জেন তালিকা দেওয়া আছে।",
      },
      {
        heading: "৩. সংরক্ষণ নির্দেশনা",
        body: "রসালো ও দুধের পিঠা (দুধ চিতই, ক্ষীরসা পাটিসাপটা) এবং ক্রিম কেক ডেলিভারি পাওয়ার পর নির্দেশনা অনুযায়ী ফ্রিজে সংরক্ষণ করুন।",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) return { title: "নীতিমালা" };
  return {
    title: doc.title_bn,
    description: doc.subtitle_bn,
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
          নীতিমালা ও নির্দেশিকা
        </p>
        <h1 className="text-3xl font-bold text-[#29251F]">{doc.title_bn}</h1>
        <p className="text-[#777064]">{doc.subtitle_bn}</p>
      </div>

      <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8 space-y-6">
        {doc.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-lg font-bold text-[#245C45]">{sec.heading}</h2>
            <p className="text-[#29251F] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {Object.entries(POLICIES).map(([key, val]) => (
          <Link
            key={key}
            href={`/policies/${key}`}
            className={`px-3.5 py-2 rounded-md border ${
              key === slug
                ? "bg-[#245C45] text-white border-[#245C45]"
                : "bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#245C45]"
            }`}
          >
            {val.title_bn}
          </Link>
        ))}
      </div>
    </div>
  );
}
