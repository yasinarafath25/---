import Link from "next/link";
import { MapPin, Phone, Clock, Mail } from "lucide-react";
import {
  BrandEmblem,
  KanthaStitchRule,
} from "@/components/brand/bengali-motifs";
import type { SiteSettings } from "@/types/domain";

export function StorefrontFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-[#1D4B38] text-[#FFF8ED] mt-20">
      {/* Handcrafted Nakshi Kantha Running-Stitch Top Trim */}
      <div className="bg-[#245C45] py-1.5 border-t border-[#D6A64F]/40">
        <KanthaStitchRule variant="dark" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandEmblem variant="cream" className="h-11 w-11 shrink-0" />
              <div>
                <span className="text-xl font-bold text-white block leading-tight">
                  {settings.business_name_bn}
                </span>
                <span className="text-[11px] text-[#D6A64F] font-medium">
                  {settings.business_name_en}
                </span>
              </div>
            </div>
            <p className="text-sm text-[#E9DFD0]/90 leading-relaxed">
              গ্রামবাংলার ঐতিহ্যবাহী পিঠা, নবান্ন ও ঈদের স্পেশাল ডালা এবং প্রিজারভেটিভমুক্ত ঘরে তৈরি কেক—সরাসরি আমাদের পারিবারিক রান্নাঘর থেকে আপনার টেবিলে।
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold">
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-sm border border-white/25 hover:border-[#D6A64F] hover:text-[#D6A64F] transition-colors"
              >
                Facebook
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-sm border border-white/25 hover:border-[#D6A64F] hover:text-[#D6A64F] transition-colors"
              >
                Instagram
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-sm bg-[#D6A64F] text-[#29251F] hover:bg-[#c59640] transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Shop & Seasonal Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6A64F] mb-4">
              পিঠা ও আয়োজন
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF8ED]/90">
              <li>
                <Link href="/shop" className="hover:text-[#D6A64F]">
                  সকল পিঠা ও কেক
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/winter-pitha-festival"
                  className="hover:text-[#D6A64F]"
                >
                  শীতকালীন পিঠা উৎসব
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/eid-special"
                  className="hover:text-[#D6A64F]"
                >
                  ঈদ স্পেশাল গিফট বক্স
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/nabanna-utsab"
                  className="hover:text-[#D6A64F]"
                >
                  নবান্ন ও পহেলা বৈশাখ
                </Link>
              </li>
              <li>
                <Link
                  href="/category/homemade-cakes"
                  className="hover:text-[#D6A64F]"
                >
                  কাস্টমাইজড হোমমেড কেক
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#D6A64F]">
                  অর্ডার ট্র্যাক করুন
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6A64F] mb-4">
              নীতিমালা ও খাদ্য নিরাপত্তা
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF8ED]/90">
              <li>
                <Link
                  href="/policies/delivery-policy"
                  className="hover:text-[#D6A64F]"
                >
                  ডেলিভারি নীতিমালা
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/food-safety"
                  className="hover:text-[#D6A64F]"
                >
                  খাদ্য নিরাপত্তা ও অ্যালার্জেন তথ্য
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/return-refund"
                  className="hover:text-[#D6A64F]"
                >
                  রিটার্ন ও রিফান্ড নীতিমালা
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/privacy-policy"
                  className="hover:text-[#D6A64F]"
                >
                  গোপনীয়তা নীতি (Privacy Policy)
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-[#D6A64F]">
                  শর্তাবলী (Terms & Conditions)
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#D6A64F]">
                  আমাদের ঘরোয়া গল্প
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Payment Methods */}
          <div className="space-y-3 text-sm text-[#FFF8ED]/90">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6A64F] mb-4">
              যোগাযোগ ও ডেলিভারি
            </h3>
            <p className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-[#D6A64F] shrink-0 mt-1" />
              <span>{settings.phone}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#D6A64F] shrink-0 mt-1" />
              <span>{settings.email}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#D6A64F] shrink-0 mt-1" />
              <span>{settings.business_hours_bn}</span>
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#D6A64F] shrink-0 mt-1" />
              <span>{settings.address_bn}</span>
            </p>

            <div className="pt-3 border-t border-white/15">
              <p className="text-xs text-[#D6A64F] font-semibold mb-2">
                সমর্থিত পেমেন্ট মাধ্যম
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-sm border border-white/20">
                  ক্যাশ অন ডেলিভারি
                </span>
                <span className="px-2.5 py-1 rounded-sm border border-white/20">
                  bKash
                </span>
                <span className="px-2.5 py-1 rounded-sm border border-white/20">
                  Nagad
                </span>
                <span className="px-2.5 py-1 rounded-sm border border-white/20">
                  SSLCommerz
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9DFD0]/80">
          <p>
            © {new Date().getFullYear()} {settings.business_name_bn} (
            {settings.business_name_en})। সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p>অর্ডার অনুযায়ী তাজা প্রস্তুত • ফুড-গ্রেড প্যাকেজিং</p>
          <p>
            Web font-{" "}
            <a
              href="https://lipighor.com"
              target="_blank"
              rel="noopener"
              className="underline hover:text-white"
            >
              lipighor.com
            </a>
            {" · "}
            <a href="/about#photo-credits" className="underline hover:text-white">
              ছবির কৃতজ্ঞতা
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
